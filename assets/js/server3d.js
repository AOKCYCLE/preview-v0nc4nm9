// ─────────────────────────────────────────────────────────────────────────────
// Open-chassis 3D server for the server configurator (server.js) — built in code like pc3d.js, no third-party models.
// Owner, 2026-11-30: "take the same way to the server … make it like an open chassis": the lid is off, so the buyer sees
// every part they choose sitting in its place — the front drive bays (filled ones lit), the fan wall, one or two
// processors with their heatsinks (or cold plates on the liquid-cooled chassis), every memory module in its slot, the
// GPUs standing on their trays (or the HGX baseboard), the redundant power supplies and the network card.
// 1 world unit ≈ 100 mm before the model is scaled to the stage. x = width, y = height, z = depth (front at +z).
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import { RoundedBoxGeometry } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/geometries/RoundedBoxGeometry.js/+esm';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js/+esm';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/EffectComposer.js/+esm';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/RenderPass.js/+esm';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/UnrealBloomPass.js/+esm';
import { OutputPass } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/OutputPass.js/+esm';
import { makeMats, makeFan } from './pc3d.js?v=568f46d1bb';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const LIME = '#B7F34A';

// ── cached geometry and textures ─────────────────────────────────────────────
const GEO = new Map();
const cg = (k, f) => { let g = GEO.get(k); if (!g) { g = f(); GEO.set(k, g); } return g; };
const r3 = v => +(+v).toFixed(3);
const BOX = (w, h, d) => cg(`b${r3(w)},${r3(h)},${r3(d)}`, () => new THREE.BoxGeometry(r3(w), r3(h), r3(d)));
const RBOX = (w, h, d, r = .03) => cg(`r${r3(w)},${r3(h)},${r3(d)},${r}`, () => new RoundedBoxGeometry(r3(w), r3(h), r3(d), 2, Math.min(r, w / 2 - .002, h / 2 - .002, d / 2 - .002)));
const PLANE = (w, h) => cg(`p${r3(w)},${r3(h)}`, () => new THREE.PlaneGeometry(r3(w), r3(h)));
function M(geo, mat, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); return o; }

const TEX = new Map();
function canvasTex(key, w, h, draw, repeat) {
  if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  TEX.set(key, t); return t;
}
// heatsink fins seen from above: thin bright lines running front to back
const finTex = () => canvasTex('srv-fin', 256, 256, (g, w, h) => { g.fillStyle = '#2b2e35'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = '#9aa0aa'; g.fillRect(x, 0, 3, h); g.fillStyle = '#5d626b'; g.fillRect(x + 3, 0, 1, h); } });
// the intake end of a passive data-centre GPU and the rear vents
const ventTex = () => canvasTex('srv-vent', 256, 256, (g, w, h) => { g.fillStyle = '#16181c'; g.fillRect(0, 0, w, h); g.fillStyle = '#050607';
  for (let y = 6, r = 0; y < h; y += 14, r++) for (let x = (r % 2) * 8 + 6; x < w; x += 16) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }, [2, 2]);
// a printed label: white text on a dark plate (GPU and CPU names, capacities)
const labelTex = (text, { w = 512, h = 128, size = 58, bg = '#0b0c0f', fg = '#F2F0EA' } = {}) => canvasTex(`lbl|${text}|${bg}|${fg}|${size}`, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.font = `700 ${size}px Inter, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = '4px'; g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 3);
});

// ── the server, part by part ─────────────────────────────────────────────────
// spec: { u, bays, drives, sockets, slots, dimms, gpu: { kind: 'pcie'|'consumer'|'hgx', units, label }, gpus, psus, nic: 'onboard'|'100'|'400',
//         liquid, cpuLabel, driveLabel }
export function buildServer(s, m) {
  const extra = [], own = [];
  const S = o => { const x = new THREE.MeshStandardMaterial(o); extra.push(x); return x; };
  const W = 4.4, H = Math.max(.89, (s.u || 4) * .445), D = (s.u || 4) >= 4 ? 7.6 : 7.0, hx = W / 2, hz = D / 2, t = .05;
  const root = new THREE.Group(), parts = {};
  const part = (name, ...objs) => { const p = new THREE.Group(); p.name = name; objs.forEach(o => p.add(o)); root.add(p); parts[name] = p; return p; };
  const led = S({ color: 0x000000, emissive: new THREE.Color(LIME), emissiveIntensity: 2.4 });
  const act = S({ color: 0x000000, emissive: new THREE.Color(LIME), emissiveIntensity: 2.4 });      // drive activity: flickers
  const steel = S({ color: 0x24272d, metalness: .82, roughness: .34 });
  const fin = S({ color: 0xb9bdc5, map: finTex(), metalness: .8, roughness: .4 });
  const vent = S({ map: ventTex(), metalness: .7, roughness: .45 });
  const lbl = (text, o) => S({ map: labelTex(text, o), emissive: 0xffffff, emissiveMap: labelTex(text, o), emissiveIntensity: .32, metalness: .4, roughness: .45 });

  // chassis: floor pan, side walls, rear wall, front ears and handles; the lid is off (open chassis), a thin rim stays
  const ch = new THREE.Group();
  ch.add(M(BOX(W, t, D), m.body, 0, t / 2, 0));
  for (const sx of [-1, 1]) {
    ch.add(M(BOX(t, H, D), m.body, sx * (hx - t / 2), H / 2, 0));
    ch.add(M(BOX(.09, .05, D), m.frame, sx * (hx - .045), H - .025, 0));                       // top rim
    ch.add(M(RBOX(.24, H, .12, .02), m.frame, sx * (hx + .07), H / 2, hz - .06));             // rack ear
    ch.add(M(RBOX(.06, Math.min(H * .62, 1.3), .1, .03), m.trim, sx * (hx + .14), H / 2, hz + .03));   // handle
  }
  ch.add(M(BOX(W, H, t), m.body, 0, H / 2, -hz + t / 2));
  const rv = M(PLANE(W - .5, H * .64), vent, 0, H * .52, -hz - .002); rv.rotation.y = Math.PI; ch.add(rv);
  ch.add(M(BOX(W, .05, .09), m.frame, 0, H - .025, hz - .045));
  ch.add(M(BOX(W, .05, .09), m.frame, 0, H - .025, -hz + .045));
  ch.add(M(BOX(W - .3, .022, .02), m.glow, 0, H - .07, hz + .004));                            // front light line
  const plate = M(PLANE(1.1, .26), lbl('GILTRO', { size: 64 }), -hx + .85, Math.min(H - .25, .98), hz + .004); ch.add(plate);
  for (let i = 0; i < 3; i++) ch.add(M(BOX(.05, .05, .02), i ? m.glowSoft : led, hx - .5 - i * .12, Math.min(H - .25, .98), hz + .006));   // status lights

  // front drive bays: one row along the bottom of the front; the filled bays carry a drive with a lit activity light
  const bays = Math.max(1, s.bays || 8), bw = (W - .34) / bays, bh = Math.min(.78, H - .14), bz = hz - .47, drives = [];
  for (let i = 0; i < bays; i++) {
    const x = -hx + .17 + bw * (i + .5);
    if (i < (s.drives || 0)) {
      const d = new THREE.Group(); d.position.set(x, bh / 2 + .06, bz);
      d.add(M(RBOX(bw * .86, bh * .94, .92, .015), steel));
      d.add(M(BOX(bw * .7, bh * .8, .012), m.grille, 0, 0, .466));
      d.add(M(BOX(Math.min(.05, bw * .2), .05, .02), i % 3 ? led : act, -bw * .25, bh * .38, .47));
      d.add(M(BOX(bw * .5, .03, .03), m.trim, 0, -bh * .38, .47));
      drives.push(d);
    } else ch.add(M(RBOX(bw * .86, bh * .94, .1, .012), m.dark, x, bh / 2 + .06, hz - .06));
  }
  if (drives.length) { part('drives', ...drives); }
  ch.add(M(BOX(W - .2, .04, 1.0), m.dark, 0, bh + .1, bz));                                    // the cage's roof
  part('chassis', ch);

  // the fan wall behind the drives
  const rows = clamp(Math.floor(H / 1.4), 1, 3), fs = Math.min(.86, (H - .14) / rows * .9), cols = Math.max(3, Math.floor((W - .2) / (fs * 1.07))), fans = [];
  const fz = hz - 1.32;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const f = makeFan(m, +fs.toFixed(3), .3, { mat: m.fan, blade: m.bladeDark }); f.position.set((c - (cols - 1) / 2) * fs * 1.07, .08 + fs * 1.02 * (r + .5), fz); fans.push(f);
  }
  fans.push(M(BOX(W - .12, .05, .36), m.dark, 0, .08 + fs * 1.02 * rows + .03, fz));
  part('fans', ...fans);

  // motherboard: its sockets (a second socket left empty shows its cover), each fitted processor with its heatsink (or
  // cold plate) and its memory slots on both sides
  const bz0 = fz - .4, bz1 = -1.0, bzc = (bz0 + bz1) / 2 + .12;
  const board = new THREE.Group();
  board.add(M(BOX(W - .2, .03, bz0 - bz1), m.pcb, 0, .07, (bz0 + bz1) / 2));
  const nb = clamp(s.boardSockets || s.sockets || 1, 1, 2), n = clamp(s.sockets || 1, 1, nb), per = Math.max(2, Math.round(s.slotsPer || 8)), half = Math.ceil(per / 2);
  const hsW = .9, pitch = clamp(((W - .2) / nb - hsW - .2) / 2 / half, .052, .09);
  const sx = nb === 1 ? [0] : [-W / 4, W / 4];
  const cpus = [], mem = [];
  const hsH = s.liquid ? .14 : Math.min(H - .3, (s.u || 4) <= 2 ? .6 : 1.0);
  sx.slice(n).forEach(x0 => {   // an empty socket: its frame and protective cover
    board.add(M(BOX(1.0, .03, 1.1), m.substrate, x0, .095, bzc), M(RBOX(.8, .05, .9, .02), m.dark, x0, .13, bzc), M(BOX(.8, .012, .012), m.trim, x0, .16, bzc + .44));
    for (let j = 0; j < half; j++) for (const side of [-1, 1]) board.add(M(BOX(Math.min(.045, pitch * .8), .05, 1.38), m.dark, x0 + side * (hsW / 2 + .1 + j * pitch), .11, bzc));
  });
  for (const x0 of sx.slice(0, n)) {
    board.add(M(BOX(1.0, .03, 1.1), m.substrate, x0, .095, bzc));
    const c = new THREE.Group(); c.position.set(x0, .1, bzc);
    c.add(M(RBOX(hsW, .08, 1.0, .02), m.chrome, 0, .04, 0));
    if (s.liquid) {
      c.add(M(RBOX(.78, hsH, .78, .04), m.gun, 0, .08 + hsH / 2, 0));
      const tl = M(PLANE(.6, .15), lbl(s.cpuLabel || 'CPU', { size: 50 }), 0, .085 + hsH, 0); tl.rotation.x = -Math.PI / 2; c.add(tl);
    } else {
      c.add(M(BOX(hsW * .96, hsH, .96), fin, 0, .08 + hsH / 2, 0));
      for (const z of [-.49, .49]) c.add(M(BOX(hsW * .96, hsH, .012), m.trim, 0, .08 + hsH / 2, z));
      const tl = M(PLANE(.62, .155), lbl(s.cpuLabel || 'CPU', { size: 50 }), 0, .085 + hsH, 0); tl.rotation.x = -Math.PI / 2; c.add(tl);
    }
    cpus.push(c);
    // memory: slots fill from the socket outwards, alternating sides, the same number on every processor
    const mine = Math.round((s.dimms || 0) / n), order = [];
    for (let j = 0; j < half; j++) order.push([-1, j], [1, j]);
    order.forEach(([side, j], k) => {
      const x = x0 + side * (hsW / 2 + .1 + j * pitch);
      if (j * 2 + (side > 0 ? 1 : 0) >= per) return;
      board.add(M(BOX(Math.min(.045, pitch * .8), .05, 1.38), m.dark, x, .11, bzc));
      if (k < mine) { const d = new THREE.Group(); d.position.set(x, .3, bzc); d.add(M(BOX(Math.min(.036, pitch * .62), .34, 1.32), m.pcb)); d.add(M(BOX(Math.min(.04, pitch * .7), .014, 1.3), m.trim, 0, .17, 0)); mem.push(d); }
    });
  }
  // boot drives (2 × M.2, RAID 1) and the BMC at the front of the board
  const boot = [];
  for (const k of [0, 1]) { const b = M(BOX(.8, .03, .22), m.gun, hx - .75, .1 + k * .001, bz0 - .25 - k * .32); boot.push(b); }
  boot.push(M(BOX(.06, .035, .06), m.glowSoft, hx - .3, .12, bz0 - .25));
  board.add(...boot);
  part('board', board);
  part('cpu', ...cpus);
  if (mem.length) part('mem', ...mem);
  // liquid loop: two tubes from each cold plate to the rear
  if (s.liquid) {
    const tubeMat = S({ color: 0x1d2a3a, metalness: .3, roughness: .35, emissive: new THREE.Color('#2a6cff'), emissiveIntensity: .12 });
    const tubes = new THREE.Group();
    for (const x0 of sx) for (const d of [-.18, .18]) {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(x0 + d, .1 + hsH + .05, bzc), new THREE.Vector3(x0 + d, .9, bzc - .8), new THREE.Vector3(x0 * .6 + d, .95, -hz + 1.2), new THREE.Vector3(x0 * .4 + d, .5, -hz + .2)]);
      const g = new THREE.TubeGeometry(curve, 40, .05, 10); own.push(g); tubes.add(new THREE.Mesh(g, tubeMat));
    }
    root.add(tubes);
  }

  // network: an OCP 3.0 card at the front left of the board, its two cages lit (100 / 400 Gb/s)
  if (s.nic && s.nic !== 'onboard') {
    const nic = new THREE.Group(); nic.position.set(-hx + .75, .12, bz0 - .35);
    nic.add(M(BOX(.95, .03, .55), m.pcb));
    nic.add(M(RBOX(.6, .07, .42, .02), steel, .05, .05, 0));
    const nl = M(PLANE(.42, .11), lbl(s.nic === '400' ? '400G' : '100G', { size: 70 }), .05, .087, 0); nl.rotation.x = -Math.PI / 2; nic.add(nl);
    for (const z of [-.13, .13]) { nic.add(M(BOX(.2, .12, .16), m.chrome, -.52, .06, z)); nic.add(M(BOX(.03, .03, .03), led, -.63, .1, z)); }
    part('nic', nic);
  }

  // GPUs: passive data-centre cards standing in a row on their tray (two rows in the tallest chassis), lying flat in a
  // 2U chassis; the HGX baseboard with its eight modules; the power supplies on the floor at the rear
  const gz0 = bz1 - .08, gz1 = -hz + .12, gzc = (gz0 + gz1) / 2, gl = Math.min(2.67, gz0 - gz1 - .05);
  const psuN = clamp(s.psus || 2, 1, 8), vertical = H >= 1.6;
  const psus = [];
  const psuW = .5, psuH = .38, psuL = 1.3;
  const gpus = [];
  const g = s.gpu || {}, count = g.kind === 'hgx' ? 8 : clamp(s.gpus || 0, 0, 16);
  if (vertical) {
    const pitchP = Math.min(.58, (W - .3) / psuN);
    for (let i = 0; i < psuN; i++) psus.push(psuBox((i - (psuN - 1) / 2) * pitchP, psuH / 2 + .06, -hz + psuL / 2 + .02));
  } else {
    for (let i = 0; i < psuN; i++) psus.push(psuBox(hx - .35 - i * .55, psuH / 2 + .06, -hz + psuL / 2 + .02));
  }
  function psuBox(x, y, z) {
    const p = new THREE.Group(); p.position.set(x, y, z);
    p.add(M(RBOX(psuW * .94, psuH, psuL, .02), steel));
    const v = M(PLANE(psuW * .8, psuH * .7), vent, 0, 0, -psuL / 2 - .002); v.rotation.y = Math.PI; p.add(v);
    p.add(M(BOX(.04, .04, .02), led, psuW * .3, psuH * .3, -psuL / 2 - .01));
    p.add(M(BOX(.06, psuH * .6, .05), m.trim, -psuW * .32, 0, -psuL / 2 - .03));
    return p;
  }
  part('psu', ...psus);

  const trayY = psuH + .2;
  if (g.kind === 'hgx') {
    const hb = new THREE.Group(); hb.position.set(0, trayY, gzc);
    const hh = Math.min(H - trayY - .2, 1.5);
    hb.add(M(BOX(W - .4, .06, gl + .1), m.substrate));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const x = (c - 1.5) * .98, z = (r - .5) * 1.32;
      hb.add(M(RBOX(.86, hh, 1.1, .03), fin, x, .03 + hh / 2, z));
      hb.add(M(BOX(.86, .02, 1.1), steel, x, .04 + hh, z));
    }
    for (let i = 0; i < 4; i++) hb.add(M(BOX(.3, .05, .3), m.gun, (i - 1.5) * .98, .06, 0), M(BOX(.06, .02, .06), led, (i - 1.5) * .98, .1, 0));
    const hl = M(PLANE(1.6, .4), lbl(g.label || 'HGX', { size: 56 }), 0, .04, gl / 2 + .06); hl.rotation.x = -.35; hb.add(hl);
    gpus.push(hb);
  } else if (count) {
    const thick = g.units === 1 ? .2 : .4, pitchG = thick + .06;
    if (vertical) {
      const cardH = Math.min(1.1, H - trayY - .25), maxRow = Math.max(1, Math.floor((W - .3) / pitchG)), rowsN = Math.max(1, Math.min(Math.ceil(count / maxRow), Math.floor((H - trayY) / (cardH + .2)) || 1));
      const perRow = Math.ceil(count / rowsN);
      for (let r = 0; r < rowsN; r++) {
        const y = trayY + r * (cardH + .22);
        gpus.push(M(BOX(W - .3, .04, gl + .1), m.substrate, 0, y - .02, gzc));
        const inRow = Math.min(perRow, count - r * perRow);
        for (let i = 0; i < inRow; i++) { const c = card(gl, thick, cardH, g); c.position.set((i - (inRow - 1) / 2) * pitchG, y + cardH / 2 + .02, gzc); gpus.push(c); }
      }
    } else {
      // 2U: cards lie flat, side by side, two layers for single-slot cards
      const cardH = 1.1, perLayer = 2, layers = Math.ceil(count / perLayer);
      for (let i = 0; i < count; i++) {
        const l = Math.floor(i / perLayer), k = i % perLayer, c = card(gl, thick, cardH, g);
        c.rotation.z = Math.PI / 2; c.position.set(-hx + .25 + cardH / 2 + k * (cardH + .08), .12 + thick / 2 + l * (thick + .05), gzc); gpus.push(c);
      }
    }
  }
  function card(len, thick, h, gp) {
    const c = new THREE.Group();
    c.add(M(RBOX(thick, h, len, .03), gp.kind === 'consumer' ? m.gun : steel));
    const intake = M(PLANE(thick * .82, h * .82), vent, 0, 0, len / 2 + .002); c.add(intake);
    c.add(M(BOX(thick + .01, .018, len * .9), m.glowSoft, 0, h / 2 - .02, 0));
    const side = M(PLANE(len * .56, h * .22), lbl(gp.label || 'GPU', { size: 54 }), thick / 2 + .003, h * .12, -.1); side.rotation.y = Math.PI / 2; c.add(side);
    c.add(M(BOX(thick + .02, h + .1, .03), m.chrome, 0, -.03, -len / 2 - .02));                // the PCIe bracket at the rear
    if (gp.kind === 'consumer') for (const z of [-.6, .55]) { const f = makeFan(m, Math.min(.8, h * .7), .06, { frame: false, mat: m.fan, blade: m.bladeDark }); f.rotation.y = -Math.PI / 2; f.position.set(-thick / 2 - .01, 0, z); c.add(f); }
    return c;
  }
  if (gpus.length) part('gpu', ...gpus);

  // two warm lights inside so the open chassis reads from above
  const lights = [new THREE.PointLight(m.accent, 4, 9, 2), new THREE.PointLight(0xdfe8ff, 2.2, 9, 2)];
  lights[0].position.set(0, H + .8, bzc); lights[1].position.set(0, H + .6, gzc); root.add(...lights);

  const rotors = []; root.traverse(x => x.userData.rotor && rotors.push(x.userData.rotor));
  // every part pivots on its own centre, so install / focus moves feel physical
  root.updateMatrixWorld(true);
  for (const p of Object.values(parts)) {
    const c = new THREE.Box3().setFromObject(p).getCenter(new THREE.Vector3());
    p.children.forEach(ch2 => ch2.position.sub(c)); p.position.copy(c); p.userData.home = c.clone();
  }
  return { group: root, parts, rotors, lights, act, led, dims: { W, H, D },
    dispose() { own.forEach(x => x.dispose()); extra.forEach(x => x.dispose()); } };
}

// ── Stage: renderer, light, floor, motion ────────────────────────────────────
export async function createServerStage(canvas, o = {}) {
  const coarse = matchMedia('(pointer: coarse)').matches, low = (navigator.hardwareConcurrency || 8) <= 4;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.preserve });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const bg = new THREE.Color(0x060608), scene = new THREE.Scene(); scene.background = bg; scene.fog = new THREE.Fog(bg, 30, 70);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .45; pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 200);
  const key = new THREE.DirectionalLight(0xfff0dc, 2.3); key.position.set(-6, 12, 9); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fb0ff, 1.2); rim.position.set(8, 6, -9); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x0b0b0e, .45));

  const floorY = -2.2;
  const ground = new THREE.Group(); scene.add(ground);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: 0x060608, metalness: .35, roughness: .62, envMapIntensity: .3 }));
  floor.rotation.x = -Math.PI / 2; ground.add(floor);
  const radial = (inner, outer) => canvasTex(`srv-rad-${inner}`, 256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const pool = new THREE.Mesh(PLANE(13, 9), new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), color: new THREE.Color(LIME), transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = .01; ground.add(pool);
  const shadow = new THREE.Mesh(PLANE(9, 7), new THREE.MeshBasicMaterial({ map: radial('rgba(0,0,0,.95)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .015; ground.add(shadow);
  ground.position.y = floorY;

  const mats = makeMats('obsidian', o.accent || 'ivory', 'was');
  mats.brand.visible = true;
  const root = new THREE.Group(), holder = new THREE.Group(); root.add(holder); scene.add(root);
  let sv = null, spec = { ...(o.spec || {}) }, size = 1;
  function rebuild() {
    if (sv) { holder.remove(sv.group); sv.dispose(); }
    sv = buildServer(spec, mats); holder.add(sv.group);
    const { W, H, D } = sv.dims, R = .5 * Math.hypot(W, H, D);
    size = 4.2 / R;
    holder.scale.setScalar(size); holder.position.set(0, -H / 2 * size, 0);
    ground.position.y = -H / 2 * size - .02;
    st.offs = {};
  }

  let composer = null;
  if (o.bloom ?? !low) {
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(2, 2), .3, .4, .88)); composer.addPass(new OutputPass());
  }
  let aspect = 1;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    let dpr = Math.min(devicePixelRatio || 1, low ? 1.25 : 1.75); if (w * h * dpr * dpr > 3.4e6) dpr = Math.sqrt(3.4e6 / (w * h));
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(dpr); composer.setSize(w, h); }
    aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas);

  const st = { yaw: o.yaw ?? -.62, tyaw: o.yaw ?? -.62, pitch: 0, idle: 0, focus: null, offs: {}, ins: [] };
  rebuild(); resize();
  // where each part sits out while it is being configured, and where it comes in from when it is chosen
  const FOCUS = { chassis: { chassis: [0, 0, 0] }, cpu: { cpu: [0, .9, 0] }, mem: { mem: [0, .75, 0] }, gpu: { gpu: [0, 1.25, 0] },
    storage: { drives: [0, 0, 1.15] }, nic: { nic: [0, .8, 0] }, support: {}, os: {} };
  const INSERT = { drives: [0, 0, 3], fans: [0, 3, 0], cpu: [0, 3.2, 0], mem: [0, 2.6, 0], gpu: [0, 3.6, 0], psu: [0, 0, -3], nic: [0, 2.4, 0], board: [0, -1.2, 0], chassis: [0, -1.5, 0] };
  const INSTALL = { chassis: ['chassis', 'fans', 'board', 'psu'], cpu: ['cpu'], mem: ['mem'], gpu: ['gpu'], storage: ['drives'], nic: ['nic'], support: [], os: [] };
  const off = (name, x, y, z) => { const p = sv.parts[name]; if (p) p.position.set(p.userData.home.x + x, p.userData.home.y + y, p.userData.home.z + z); };

  function update(dt, time) {
    st.idle += dt; if (st.idle > 3 && !reduce) st.tyaw += dt * .14;
    st.yaw = lerp(st.yaw, st.tyaw, 1 - Math.exp(-dt * 6));
    root.rotation.y = st.yaw;
    const { H, D } = sv.dims, el = clamp(.55 + H / D * .72, .58, 1.0) + st.pitch;   // taller chassis: look further down into it
    const dist = 4.2 / Math.sin(THREE.MathUtils.degToRad(15)) * .98 / Math.min(1, aspect * 1.05);
    camera.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist); camera.lookAt(0, -.15, 0);
    const want = FOCUS[st.focus] || {}, ins = {};
    st.ins = st.ins.filter(x => (x.t += dt) < x.d + x.delay);
    for (const x of st.ins) { const e = 1 - Math.pow(1 - clamp((x.t - x.delay) / x.d), 4), k = x.t < x.delay ? 1 : 1 - e; for (const n of x.parts) { const v = INSERT[n]; if (v) ins[n] = v.map(a => a * k); } }
    for (const name of Object.keys(sv.parts)) {
      const tg = want[name] || [0, 0, 0], c = st.offs[name] || (st.offs[name] = [0, 0, 0]), a = ins[name] || [0, 0, 0];
      for (let i = 0; i < 3; i++) c[i] = lerp(c[i], tg[i], 1 - Math.exp(-dt * 5));
      off(name, c[0] + a[0], c[1] + a[1], c[2] + a[2]);
    }
    for (const r of sv.rotors) r.rotation.z += dt * 9;
    sv.act.emissiveIntensity = (Math.sin(time * 23) + Math.sin(time * 37)) > .6 ? 3 : .4;   // drive activity
    mats.glow.emissiveIntensity = 1.3 + Math.sin(time * 1.1) * .12;
  }
  const draw = () => (composer ? composer.render() : renderer.render(scene, camera));
  const clock = new THREE.Clock(); let raf = 0, running = false;
  function frame() { raf = requestAnimationFrame(frame); const dt = Math.min(clock.getDelta(), .05); update(dt, clock.elapsedTime); draw(); }

  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: st.tyaw, pitch: st.pitch }; canvas.setPointerCapture(e.pointerId); st.idle = 0; });
  canvas.addEventListener('pointermove', e => { if (!drag) return; st.tyaw = drag.yaw + (e.clientX - drag.x) * .008; st.pitch = clamp(drag.pitch + (e.clientY - drag.y) * .003, -.35, .5); st.idle = 0; });
  const end = () => { drag = null; }; canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  const api = {
    setSpec(next) { const changed = JSON.stringify(next) !== JSON.stringify(spec); spec = { ...next }; if (changed) rebuild(); return changed; },
    focus(name) { st.focus = name; st.idle = 0; },
    install(sections, { gap = .3 } = {}) { [].concat(sections).forEach((s, i) => { const p = INSTALL[s]; if (p?.length) st.ins.push({ parts: p, t: 0, d: .95, delay: i * gap }); }); st.idle = 0; },
    pause() { running = false; cancelAnimationFrame(raf); },
    resume() { if (running) return; running = true; clock.getDelta(); frame(); },
    snapshot(q = .9) { draw(); return { url: canvas.toDataURL('image/jpeg', q), w: canvas.width, h: canvas.height }; },
    dispose() { api.pause(); ro.disconnect(); sv?.dispose(); mats.dispose(); renderer.dispose(); },
  };
  update(0, 0); draw(); api.resume();
  return api;
}
