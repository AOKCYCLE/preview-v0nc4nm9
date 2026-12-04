// ─────────────────────────────────────────────────────────────────────────────
// Procedural 3D gaming PC — built entirely in code (no third-party models/photos).
// 1 world unit = 100 mm. Case: x = length (front at +x), y = height, z = width (glass side at +z).
// Used by: the home hero + scroll story, the configurator preview, product renders, turntable video.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import { RoundedBoxGeometry } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/geometries/RoundedBoxGeometry.js/+esm';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js/+esm';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/EffectComposer.js/+esm';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/RenderPass.js/+esm';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/UnrealBloomPass.js/+esm';
import { OutputPass } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/postprocessing/OutputPass.js/+esm';
import { BRAND } from './config.js?v=e3ae331418';

// Light colours inside the 3D machines. Deeper than the UI accents (art.js) on purpose: emissive light washes colour
// toward white, so a mid crimson glows pink and a mid emerald glows mint. These stay crimson, emerald and teal when lit.
export const ACCENTS = { gold: '#C8A96E', lapis: '#4A66A6', emerald: '#1D6E50', teal: '#3A8682', crimson: '#8E2632', ivory: '#EDE5D3', amethyst: '#7C62C6' };
export const FINISHES = {
  obsidian:  { body: '#0b0b0d', frame: '#151518', fan: '#101012', trim: '#b9bcc4', sleeve: '#1c1c1f' },
  alabaster: { body: '#e6e2da', frame: '#cfcac1', fan: '#efece6', trim: '#c9ccd3', sleeve: '#f4f4f6' },
  sand:      { body: '#1a1511', frame: '#a27e45', fan: '#16120e', trim: '#e7c67f', sleeve: '#e7c67f' },
};
// Scroll story beats (fractions of the pinned stage). Shared with home.js so text and 3D stay in sync.
export const BEATS = [
  { id: 'hero',   from: 0,    to: .065 },
  { id: 'temple', from: .1,   to: .25 },
  { id: 'open',   from: .28,  to: .42 },
  { id: 'gpu',    from: .45,  to: .59 },
  { id: 'core',   from: .61,  to: .74 },
  { id: 'air',    from: .76,  to: .87 },
  { id: 'final',  from: .91,  to: 1.01 },
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const io = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out = t => 1 - Math.pow(1 - t, 3);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const accentHex = a => ACCENTS[a] || a || ACCENTS.gold;

// ── Canvas textures ──────────────────────────────────────────────────────────
const TEX = new Map();
function canvasTex(key, w, h, draw, { repeat, srgb = true } = {}) {
  if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  TEX.set(key, t); return t;
}
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function drawGlyph(g, type, cx, cy, s, color, lw = 2) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.strokeStyle = color; g.lineWidth = lw / s; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  const L = (x1, y1, x2, y2) => { g.moveTo(x1, y1); g.lineTo(x2, y2); };
  switch (type) {
    case 'eye': g.moveTo(-.72, 0); g.quadraticCurveTo(0, -.56, .72, 0); g.quadraticCurveTo(0, .46, -.72, 0);
      g.moveTo(.16, 0); g.arc(0, 0, .16, 0, Math.PI * 2); L(-.1, .32, -.16, .82); g.moveTo(.2, .3); g.quadraticCurveTo(.46, .78, .74, .6);
      g.moveTo(-.76, -.36); g.quadraticCurveTo(0, -.78, .76, -.42); break;
    case 'djed': L(-.18, .9, -.18, -.2); L(.18, .9, .18, -.2); for (let i = 0; i < 4; i++) L(-.46, -.2 - i * .18, .46, -.2 - i * .18); L(-.34, .9, .34, .9); break;
    case 'moon': g.moveTo(.3, -.3); g.arc(0, -.3, .3, 0, Math.PI * 2); g.moveTo(-.58, -.2); g.quadraticCurveTo(0, .62, .58, -.2); L(0, .2, 0, .9); L(-.26, .9, .26, .9); break;
    case 'was': g.moveTo(0, .9); g.lineTo(0, -.52); g.lineTo(.34, -.74); g.lineTo(.16, -.9); g.moveTo(-.18, .9); g.lineTo(0, .7); g.lineTo(.18, .9); break;
    case 'feather': L(0, .9, 0, -.6); g.moveTo(0, -.6); g.quadraticCurveTo(.34, -.8, .1, -.92); g.moveTo(0, -.5); g.quadraticCurveTo(.36, -.1, 0, .5); g.moveTo(0, -.5); g.quadraticCurveTo(-.36, -.1, 0, .5); break;
    case 'seshat': L(0, .9, 0, -.12); for (const [x, y] of [[0, -.72], [.24, -.6], [.29, -.35], [.13, -.15], [-.13, -.15], [-.29, -.35], [-.24, -.6]]) L(0, -.42, x, y); g.moveTo(-.42, -.86); g.quadraticCurveTo(0, -.62, .42, -.86); break;
    default: g.ellipse(0, -.42, .22, .3, 0, 0, Math.PI * 2); L(0, -.12, 0, .9); L(-.44, .02, .44, .02);
  }
  g.stroke(); g.restore();
}

const pcbTex = () => canvasTex('pcb', 1024, 1280, (g, w, h) => {
  g.fillStyle = '#0e0e12'; g.fillRect(0, 0, w, h);
  const r = rng(11); g.lineWidth = 2.2;
  for (let i = 0; i < 150; i++) {
    let x = r() * w, y = r() * h; g.strokeStyle = `rgba(200,169,110,${.04 + r() * .12})`;   // v3: champagne traces, no neon
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { if (r() > .5) x += (r() - .5) * 280; else y += (r() - .5) * 280; g.lineTo(x, y); }
    g.stroke(); g.fillStyle = 'rgba(228,211,168,.32)'; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 3;
  for (let i = 0; i < 18; i++) g.strokeRect(r() * w, r() * h, 40 + r() * 160, 30 + r() * 90);
  g.font = '600 38px "Cormorant Garamond", Georgia, serif'; g.fillStyle = 'rgba(200,169,110,.5)'; g.fillText(BRAND.name, 70, h - 80);
});
const backTex = () => canvasTex('back', 1024, 448, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, '#2d2d35'); grd.addColorStop(1, '#141419');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; const s = 56;
  for (let y = -s; y < h + s; y += s) for (let x = -s; x < w + s; x += s) { g.beginPath(); g.moveTo(x, y + s); g.lineTo(x + s / 2, y); g.lineTo(x + s, y + s); g.stroke(); }
  g.strokeStyle = 'rgba(200,169,110,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, h - 50); g.lineTo(w - 40, h - 50); g.stroke();
});
const radTex = () => canvasTex('rad', 512, 128, (g, w, h) => { g.fillStyle = '#0e0e12'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2a32'; for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 3, h); }, { repeat: [6, 1] });
const grilleTex = () => canvasTex('grille', 512, 512, (g, w, h) => {
  g.fillStyle = '#1b1b21'; g.fillRect(0, 0, w, h); g.fillStyle = '#050507';
  for (let y = 0, row = 0; y < h + 20; y += 17, row++) for (let x = (row % 2) * 10; x < w + 20; x += 20) { g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill(); }
}, { repeat: [2, 2] });
const glyphTex = type => canvasTex(`glyph-${type}`, 256, 256, (g, w) => { g.fillStyle = '#0b0b0e'; g.fillRect(0, 0, w, w); drawGlyph(g, type, w / 2, w / 2, w * .36, '#ffffff', 11); });
const brandTex = () => canvasTex('brand', 1024, 256, (g, w, h) => {
  g.fillStyle = '#000000'; g.fillRect(0, 0, w, h); g.font = '600 112px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = '30px'; g.fillStyle = '#ffffff'; g.fillText(BRAND.name, w / 2, h / 2 + 6);
});
const haloTex = () => canvasTex('halo', 1024, 1024, (g, w, h) => {
  g.translate(w / 2, h / 2); g.strokeStyle = '#fff';
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 472, 0, 7); g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 430, 0, 7); g.stroke();
  for (let i = 0; i < 180; i++) { const a = i / 180 * Math.PI * 2, r1 = i % 5 ? 446 : 436; g.globalAlpha = i % 5 ? .45 : 1; g.beginPath(); g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a) * 462, Math.sin(a) * 462); g.stroke(); }
  g.globalAlpha = 1; const types = ['ankh', 'eye', 'djed', 'moon', 'was', 'feather'];
  for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * Math.PI * 2); drawGlyph(g, types[i % 6], 0, -392, 19, 'rgba(255,255,255,.9)', 2.4); g.restore(); }
  g.globalAlpha = .35; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 356, 0, 7); g.stroke();
});
const radialTex = (key, inner, outer) => canvasTex(key, 256, 256, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, inner); r.addColorStop(1, outer);
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});

// ── Materials ────────────────────────────────────────────────────────────────
export function makeMats(finish = 'obsidian', accent = 'gold', glyph = 'ankh') {
  const f = FINISHES[finish] || FINISHES.obsidian;
  const a = new THREE.Color(accentHex(accent));
  const S = o => new THREE.MeshStandardMaterial(o);
  const gt = glyphTex(glyph), bt = brandTex();
  const m = {
    accent: a,
    body: S({ color: f.body, metalness: .55, roughness: .4 }),
    frame: S({ color: f.frame, metalness: .9, roughness: .26 }),
    fan: S({ color: f.fan, metalness: .25, roughness: .5 }),
    trim: S({ color: f.trim, metalness: 1, roughness: .22 }),
    sleeve: S({ color: f.sleeve, metalness: .3, roughness: .5 }),
    gun: S({ color: 0x1c1c22, metalness: .88, roughness: .3 }),
    fin: S({ color: 0x3a3b42, metalness: .9, roughness: .32 }),
    dark: S({ color: 0x0b0b0e, metalness: .3, roughness: .6 }),
    rubber: S({ color: 0x09090b, metalness: .1, roughness: .8 }),
    chrome: S({ color: 0xc8cbd2, metalness: 1, roughness: .16 }),
    substrate: S({ color: 0x15161a, metalness: .3, roughness: .5 }),   // v3: graphite boards, not green
    glow: S({ color: 0x000000, emissive: a.clone(), emissiveIntensity: 1.6 }),       // = the live stage and films (was 2.6)
    glowSoft: S({ color: 0x000000, emissive: a.clone(), emissiveIntensity: .9 }),
    blade: S({ color: 0xf2f2f2, emissive: a.clone(), emissiveIntensity: .55, transparent: true, opacity: .55, roughness: .35, side: THREE.DoubleSide, depthWrite: false }),
    // smoked blades for a black fan (configurator): the house blades are white, which made a black build look white
    bladeDark: S({ color: 0x17181c, emissive: a.clone(), emissiveIntensity: .22, transparent: true, opacity: .88, roughness: .5, metalness: .2, side: THREE.DoubleSide, depthWrite: false }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x8e97a8, metalness: 0, roughness: .04, transparent: true, opacity: .07, clearcoat: .6, clearcoatRoughness: .08, envMapIntensity: .9, side: THREE.FrontSide, depthWrite: false }),
    pcb: S({ map: pcbTex(), metalness: .35, roughness: .6 }),
    back: S({ map: backTex(), metalness: .85, roughness: .34 }),
    rad: S({ map: radTex(), metalness: .7, roughness: .45 }),
    grille: S({ map: grilleTex(), metalness: .8, roughness: .4 }),
    glyph: S({ color: 0xffffff, map: gt, emissive: a.clone(), emissiveMap: gt, emissiveIntensity: 2.2, metalness: .5, roughness: .3 }),
    brand: S({ color: 0xffffff, map: bt, emissive: new THREE.Color(f.trim), emissiveMap: bt, emissiveIntensity: .7, metalness: .8, roughness: .3 }),
    // a part in white (configurator, owner 2026-11-30: "if the GPU is white the 3D goes white"), and the sleeved cables
    whiteShell: S({ color: 0xe7e4de, metalness: .3, roughness: .36 }),
    whiteFan: S({ color: 0xf0eee9, metalness: .15, roughness: .45 }),
    sleeveWhite: S({ color: 0xf2f2f4, metalness: .2, roughness: .55 }),
    sleeveBlack: S({ color: 0x141417, metalness: .3, roughness: .5 }),
    sleeveAccent: S({ color: a.clone(), emissive: a.clone(), emissiveIntensity: .35, metalness: .3, roughness: .45 }),
  };
  m.glassSide = m.glass.clone();
  m.accentMats = [m.glow, m.glowSoft, m.blade, m.bladeDark, m.glyph, m.sleeveAccent];
  m.setAccent = c => { m.accent.copy(c); m.accentMats.forEach(x => x.emissive.copy(c)); m.sleeveAccent.color.copy(c); };
  m.dispose = () => Object.values(m).forEach(x => x && x.isMaterial && x.dispose());
  return m;
}

// ── Geometry helpers (cached) ────────────────────────────────────────────────
const GEO = new Map();
const cg = (k, f) => { let g = GEO.get(k); if (!g) { g = f(); GEO.set(k, g); } return g; };
const BOX = (w, h, d) => cg(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const RBOX = (w, h, d, r = .04) => cg(`r${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - .002, h / 2 - .002, d / 2 - .002)));
const CYLZ = (r1, r2, h, s = 40) => cg(`cz${r1},${r2},${h}`, () => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2));
const TOR = (r, t) => cg(`t${r},${t}`, () => new THREE.TorusGeometry(r, t, 10, 84));
const PLANE = (w, h) => cg(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h));
const CIRC = r => cg(`ci${r}`, () => new THREE.CircleGeometry(r, 48));
function M(geo, mat, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); return o; }
// a part's shell and fan hubs in its own colour: 'white' or the default dark gunmetal
const shellOf = (m, tone) => (tone === 'white' ? m.whiteShell : m.gun);
const fanOf = (m, tone) => (tone === 'white' ? m.whiteFan : m.fan);
// fan blades: smoked on a black part of the exact build, the house white otherwise (tone is only set for the configurator)
const bladeOf = (m, tone) => (tone === 'black' ? m.bladeDark : m.blade);
function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}

// ── Part builders ────────────────────────────────────────────────────────────
export function makeFan(m, size = 1.2, depth = .25, { frame = true, mat, blade: bladeMat } = {}) {
  const g = new THREE.Group(), s = size / 2, fm = mat || m.fan, bm = bladeMat || m.blade;
  if (frame) g.add(new THREE.Mesh(cg(`ff${size},${depth}`, () => {
    const sh = roundedRect(size, size, size * .1); const hole = new THREE.Path(); hole.absarc(0, 0, s * .93, 0, Math.PI * 2, true); sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 40 }); geo.translate(0, 0, -depth / 2); return geo;
  }), fm));
  const ring = TOR(+(s * .93).toFixed(4), +(size * .016).toFixed(4));
  g.add(M(ring, m.glow, 0, 0, depth / 2));
  if (frame) g.add(M(ring, m.glowSoft, 0, 0, -depth / 2));
  const rotor = new THREE.Group();
  rotor.add(M(CYLZ(s * .27, s * .27, depth * .8, 32), fm));
  rotor.add(M(CIRC(+(s * .2).toFixed(4)), m.trim, 0, 0, depth * .41));
  const blade = cg(`bl${size}`, () => {
    const b = new THREE.Shape(), ri = s * .26, ro = s * .9;
    b.moveTo(ri, -s * .05); b.quadraticCurveTo(s * .6, -s * .2, ro, -s * .12); b.quadraticCurveTo(ro * 1.03, s * .06, ro * .93, s * .2);
    b.quadraticCurveTo(s * .55, s * .16, ri, s * .1); b.closePath(); return new THREE.ShapeGeometry(b, 12);
  });
  for (let i = 0; i < 9; i++) { const p = new THREE.Group(); p.rotation.z = i / 9 * Math.PI * 2; const b = new THREE.Mesh(blade, bm); b.rotation.x = .55; p.add(b); rotor.add(p); }
  g.add(rotor); g.userData.rotor = rotor;
  return g;
}

export function makeGPU(m, len = 3.1, slots = 3, tone) {
  const g = new THREE.Group(), t = Math.max(.4, slots * .2), h = 1.3;
  g.add(M(RBOX(len, t, h, .06), shellOf(m, tone), len / 2, 0, 0));
  const bp = M(PLANE(len - .08, h - .08), tone === 'white' ? m.whiteShell : m.back, len / 2, t / 2 + .004, 0); bp.rotation.x = -Math.PI / 2; g.add(bp);
  g.add(M(BOX(len * .58, .04, .02), m.glow, len * .56, t * .2, h / 2 + .006));
  g.add(M(BOX(len * .92, .014, .014), m.trim, len / 2, -t * .28, h / 2 + .004));
  const sp = (len - .2) / 3, fs = Math.min(h * .8, sp * .96);
  for (let i = 0; i < 3; i++) { const f = makeFan(m, +fs.toFixed(3), .1, { frame: false, mat: fanOf(m, tone), blade: bladeOf(m, tone) }); f.rotation.x = Math.PI / 2; f.position.set(.1 + sp * (i + .5), -t / 2 - .01, 0); g.add(f); }
  g.add(M(BOX(.025, t + .14, h + .02), m.chrome, -.02, .02, 0));
  g.add(M(BOX(.3, .08, .14), m.dark, len * .62, t / 2 + .04, h * .3));
  return g;
}

// 8 sticks (workstation boards: four slots each side of the socket) · 4 · 2
export const RAM_X8 = [-1.74, -1.61, -1.48, -1.35, -.07, .07, .21, .35];
export function makeRAM(m, n = 4, tone) {
  const g = new THREE.Group(), xs = n >= 8 ? RAM_X8 : n >= 4 ? [-.07, .07, .21, .35] : [.07, .35];
  for (const x of xs) {
    g.add(M(RBOX(.075, 1.25, .44, .02), shellOf(m, tone), x, 0, .22));
    g.add(M(BOX(.08, 1.17, .06), m.glow, x, 0, .47));
    g.add(M(BOX(.004, 1.0, .05), m.trim, x + .039, 0, .3));
  }
  return g;
}

function makePump(m, tone) {
  const g = new THREE.Group();
  g.add(M(CYLZ(.42, .45, .34, 48), shellOf(m, tone), 0, 0, .17));
  g.add(M(TOR(.405, .02), m.glow, 0, 0, .345));
  g.add(M(CIRC(.37), m.glyph, 0, 0, .343));
  g.add(M(TOR(.452, .012), m.trim, 0, 0, .06));
  return g;
}

function makeRadiator(m, size = 360, tone) {
  const g = new THREE.Group(), n = size <= 280 ? 2 : 3, fs = size === 420 ? 1.3 : size === 280 ? 1.4 : 1.2, len = n * fs + .5;
  g.add(M(RBOX(+(len - .4).toFixed(3), .28, fs + .06, .02), tone === 'white' ? m.whiteShell : m.rad));
  for (const sx of [-1, 1]) g.add(M(RBOX(.2, .34, fs + .1, .03), shellOf(m, tone), sx * (len / 2 - .1), 0, 0));
  for (let i = 0; i < n; i++) { const f = makeFan(m, fs, .25, { mat: tone ? fanOf(m, tone) : undefined, blade: bladeOf(m, tone) }); f.rotation.x = Math.PI / 2; f.position.set((i - (n - 1) / 2) * fs, .275, 0); g.add(f); }
  return g;
}

export function makeAir(m, height = 1.68, tone) {
  const g = new THREE.Group(), n = 26, top = height - .1;
  g.add(M(RBOX(.5, .5, .12, .02), shellOf(m, tone), 0, 0, .06));
  for (const k of [-.2, -.07, .07, .2]) g.add(M(CYLZ(.025, .025, top, 12), m.trim, k, -.25, top / 2));
  for (let i = 0; i < n; i++) g.add(M(BOX(.62, 1.1, .012), i % 6 === 0 ? m.trim : m.fin, 0, 0, .35 + (top - .35) * i / (n - 1)));
  g.add(M(RBOX(.66, 1.14, .06, .02), shellOf(m, tone), 0, 0, top + .03));
  g.add(M(PLANE(.42, .42), m.glyph, 0, 0, top + .062));
  const f = makeFan(m, 1.1, .25, { mat: tone ? fanOf(m, tone) : undefined, blade: bladeOf(m, tone) }); f.rotation.y = Math.PI / 2; f.position.set(.45, 0, Math.max(.56, .35 + (top - .35) / 2)); g.add(f);
  return g;
}

// wide: a workstation board with four memory slots on each side of the socket (the I/O cover gets slimmer to make room)
export function makeMobo(m, { wide = false } = {}) {
  const g = new THREE.Group();
  g.add(M(BOX(2.6, 3.3, .04), m.pcb, -.75, .2, -1.1));
  if (wide) { g.add(M(RBOX(.14, 1.25, .42, .03), m.gun, -1.95, 1.12, -.87)); for (const x of RAM_X8.slice(0, 4)) g.add(M(BOX(.05, 1.32, .06), m.dark, x, 1.02, -1.05)); }
  else { g.add(M(RBOX(.34, 1.25, .42, .05), m.gun, -1.82, 1.12, -.87)); g.add(M(BOX(.02, 1.0, .03), m.glowSoft, -1.64, 1.12, -.66)); }
  g.add(M(RBOX(1.05, .26, .24, .04), m.gun, -.9, 1.62, -.96));
  g.add(M(BOX(.95, .015, .015), m.trim, -.9, 1.62, -.837));
  g.add(M(BOX(.62, .62, .05), m.dark, -.85, 1.05, -1.06));
  for (const x of [-.07, .07, .21, .35]) g.add(M(BOX(.05, 1.32, .06), m.dark, x, 1.02, -1.05));
  for (const [y, w] of [[.5, 1.1], [-.62, 1.25], [-1.22, 1.25]]) { g.add(M(RBOX(w, .2, .05, .02), m.gun, -1.0, y, -1.055)); g.add(M(BOX(+(w * .9).toFixed(3), .01, .01), m.trim, -1.0, y + .06, -1.028)); }
  g.add(M(BOX(1.6, .07, .08), m.dark, -1.1, .22, -1.05)); g.add(M(BOX(1.6, .07, .08), m.dark, -1.1, -.95, -1.05));
  g.add(M(RBOX(.7, .62, .07, .03), m.gun, .05, -.92, -1.05)); g.add(M(PLANE(.46, .46), m.glyph, .05, -.92, -1.013));
  g.add(M(BOX(.12, .62, .16), m.dark, .48, .62, -1.0));
  return g;
}

function makeCase(m) {
  const g = new THREE.Group(), W = 4.6, H = 5, D = 2.4, hx = 2.27, hy = 2.47, hz = 1.17, t = .07;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(BOX(t, H, t), m.frame, sx * hx, 0, sz * hz));
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) g.add(M(BOX(W, t, t), m.frame, 0, sy * hy, sz * hz));
    for (const sx of [-1, 1]) g.add(M(BOX(t, t, D), m.frame, sx * hx, sy * hy, 0));
  }
  g.add(M(BOX(W - .1, .05, D - .1), m.body, 0, hy, 0));
  const vent = M(PLANE(3.6, 1.8), m.grille, 0, hy + .03, 0); vent.rotation.x = -Math.PI / 2; g.add(vent);
  g.add(M(BOX(W - .1, .05, D - .1), m.body, 0, -hy, 0));
  g.add(M(BOX(W - .1, H - .1, .04), m.body, 0, 0, -hz));
  // Back side panel: engraved pyramid lattice + gold rule, so the rear view isn't a blank slab.
  const backFace = M(PLANE(W - .3, H - .3), m.back, 0, 0, -hz - .022); backFace.rotation.y = Math.PI; g.add(backFace);
  const sig = M(PLANE(1.9, .475), m.brand, 0, -1.6, -hz - .024); sig.rotation.y = Math.PI; g.add(sig);
  g.add(M(BOX(.04, H - .1, D - .1), m.body, -hx, 0, 0));
  for (let i = 0; i < 7; i++) g.add(M(BOX(.02, .1, .9), m.gun, -hx + .04, .15 - i * .22, -.45));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(M(cg('foot', () => new THREE.CylinderGeometry(.16, .2, .14, 28)), m.trim, sx * 1.95, -hy - .1, sz * .85));
  g.add(M(BOX(.03, H - .3, .03), m.glow, hx - .07, 0, hz - .07));
  return g;
}

function makeGlass(m, mat, w, h, axis) {
  const g = new THREE.Group();
  if (axis === 'z') {
    g.add(M(BOX(w, h, .02), mat));
    for (const sy of [-1, 1]) g.add(M(BOX(w, .08, .024), m.dark, 0, sy * (h / 2 - .04), 0));
    for (const sx of [-1, 1]) g.add(M(BOX(.08, h, .024), m.dark, sx * (w / 2 - .04), 0, 0));
  } else {
    g.add(M(BOX(.02, h, w), mat));
    for (const sy of [-1, 1]) g.add(M(BOX(.024, .08, w), m.dark, 0, sy * (h / 2 - .04), 0));
    for (const sz of [-1, 1]) g.add(M(BOX(.024, h, .08), m.dark, 0, 0, sz * (w / 2 - .04)));
  }
  return g;
}

function makeShroud(m) {
  const g = new THREE.Group();
  g.add(M(RBOX(4.05, .9, 2.25, .03), m.body, -.2, -2.0, -.04));
  g.add(M(PLANE(1.9, .475), m.brand, -.9, -2.0, 1.087));
  g.add(M(BOX(4.0, .014, .014), m.trim, -.2, -1.555, 1.08));
  return g;
}

function makeCables(m, own, gpuLen, mat) {
  const g = new THREE.Group(), base = clamp(-2.1 + gpuLen + .14, 1.16, 1.58);
  for (let i = 0; i < 8; i++) {
    const x0 = base + i * .045, ye = .36 + i * .075;
    const c = new THREE.CatmullRomCurve3([V(x0, -1.6, -.85), V(x0, -.2, -.85), V(x0 - .05, ye - .05, -.86), V(.85, ye, -.92), V(.56, ye, -1.0)]);
    const geo = new THREE.TubeGeometry(c, 48, .022, 8); own.push(geo); g.add(new THREE.Mesh(geo, mat || m.sleeve));
  }
  g.add(M(BOX(.42, .05, .08), m.dark, base + .16, -.9, -.85));
  return g;
}

function makeTubes(m, own, tone) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([V(-.55, 1.05 + s * .12, -.78), V(-.15, 1.28 + s * .1, -.55), V(.95, 1.6, -.32 + s * .15), V(1.55, 1.82, -.3 + s * .2)]);
    const geo = new THREE.TubeGeometry(c, 40, .045, 10); own.push(geo); g.add(new THREE.Mesh(geo, tone === 'white' ? m.sleeveWhite : m.rubber));
  }
  return g;
}

function makeCPU(m) {
  const g = new THREE.Group();
  g.add(M(RBOX(.9, .07, .9, .01), m.substrate));
  g.add(M(RBOX(.66, .08, .66, .025), m.chrome, 0, .07, 0));
  const tri = M(cg('tri', () => new THREE.CircleGeometry(.05, 3)), m.trim, -.4, .037, .4); tri.rotation.x = -Math.PI / 2; g.add(tri);
  return g;
}
function makePSU(m) {
  const g = new THREE.Group();
  g.add(M(RBOX(1.5, .86, 1.6, .05), m.gun));
  const f = makeFan(m, 1.1, .06, { frame: false }); f.rotation.x = -Math.PI / 2; f.position.y = .44; g.add(f);
  g.add(M(PLANE(.9, .225), m.brand, 0, 0, .801));
  g.add(M(BOX(1.4, .014, .014), m.trim, 0, .3, .8));
  for (let i = 0; i < 6; i++) g.add(M(BOX(.04, .16, .12), m.dark, .76, -.2 + (i % 3) * .2, -.4 + Math.floor(i / 3) * .4));
  return g;
}
function makeSSD(m) {
  const g = new THREE.Group();
  g.add(M(BOX(2.2, .04, .62), m.pcb));
  g.add(M(RBOX(2.0, .14, .58, .03), m.gun, -.05, .09, 0));
  for (let i = 0; i < 5; i++) g.add(M(BOX(.012, .012, .5), m.trim, -.7 + i * .25, .165, 0));
  const pl = M(PLANE(.5, .5), m.glyph, .6, .162, 0); pl.rotation.x = -Math.PI / 2; g.add(pl);
  return g;
}
function makeServer(m, u = 2) {
  const g = new THREE.Group(), h = u * .44;
  g.add(M(RBOX(4.4, h, 3.2, .03), m.gun));
  const face = M(PLANE(3.9, h - .12), m.grille, 0, 0, 1.601); g.add(face);
  for (const sx of [-1, 1]) g.add(M(RBOX(.28, h, .12, .02), m.frame, sx * 2.2, 0, 1.62));
  g.add(M(BOX(3.6, .025, .02), m.glow, 0, -h / 2 + .09, 1.61));
  for (let i = 0; i < u * 4; i++) g.add(M(BOX(.04, .04, .02), i % 3 ? m.glowSoft : m.glow, -1.7 + i * (3.4 / (u * 4)), h / 2 - .1, 1.61));
  return g;
}

// ── The exact build (configurator) ───────────────────────────────────────────
// The power supply shows through a window in the shroud with its own wattage on the label (no house logo on a maker's
// part), the M.2 drive sits on the motherboard under the graphics card, and thin light trims finish the case.
const labelTex = text => canvasTex(`lbl-${text}`, 512, 128, (g, w, h) => {
  g.fillStyle = '#0b0b0e'; g.fillRect(0, 0, w, h); g.font = '700 62px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = '6px'; g.fillStyle = '#ffffff'; g.fillText(text, w / 2, h / 2 + 4);
});
function makeOpenShroud(m) {
  const g = new THREE.Group();
  g.add(M(RBOX(4.05, .06, 2.25, .02), m.body, -.2, -1.585, -.04));          // top plate
  g.add(M(RBOX(2.05, .84, .05, .02), m.body, .82, -2.01, 1.06));            // cover over the front half; the PSU shows behind
  g.add(M(PLANE(1.5, .375), m.brand, .82, -2.0, 1.087));
  g.add(M(BOX(4.0, .014, .014), m.trim, -.2, -1.555, 1.08));
  g.add(M(BOX(1.9, .02, .02), m.glow, -1.22, -1.62, 1.07));                   // light strip over the PSU window
  return g;
}
function makePSUInside(m, tone, labelMat) {
  const g = new THREE.Group();
  g.add(M(RBOX(1.6, .8, 1.5, .05), shellOf(m, tone)));
  g.add(M(PLANE(1.2, .3), labelMat, .05, .06, .751));                         // wattage on the side facing the glass
  g.add(M(BOX(1.4, .016, .016), m.trim, 0, -.24, .752));
  g.add(M(BOX(1.4, .02, .02), m.glowSoft, 0, .36, .752));
  const grille = M(PLANE(.7, 1.3), m.grille, -.801, 0, 0); grille.rotation.y = -Math.PI / 2; g.add(grille);   // exhaust at the back
  for (let i = 0; i < 5; i++) g.add(M(BOX(.05, .14, .1), m.dark, .8, -.2 + (i % 3) * .2, -.45 + Math.floor(i / 3) * .3));   // modular sockets
  return g;
}
// The drive the buyer chose, with its capacity on the label: an M.2 NVMe stick with its heatsink on the motherboard,
// or a 2.5" SATA SSD on the shroud. Its own light (lightMat) pulses while the storage section is being configured,
// so the drive itself answers, not the graphics card above it (owner, 2026-11-30).
function makeM2(m, labelMat, lightMat) {
  const g = new THREE.Group();
  g.add(M(BOX(.96, .27, .02), m.pcb));
  g.add(M(RBOX(.86, .24, .07, .015), m.gun, 0, 0, .045));
  for (let i = 0; i < 3; i++) g.add(M(BOX(.3, .008, .008), m.trim, .26, -.07 + i * .07, .083));
  const lb = M(PLANE(.44, .11), labelMat, -.16, 0, .082); g.add(lb);
  g.add(M(BOX(.04, .22, .02), lightMat, -.45, 0, .08));
  g.add(M(BOX(.86, .012, .012), lightMat, 0, -.125, .08));
  return g;
}
function makeSATA(m, labelMat, lightMat) {
  const g = new THREE.Group();
  g.add(M(RBOX(1.0, .07, .7, .02), m.gun));
  const lb = M(PLANE(.6, .15), labelMat, 0, .037, .05); lb.rotation.x = -Math.PI / 2; g.add(lb);
  g.add(M(BOX(1.0, .012, .012), lightMat, 0, .03, .35));
  g.add(M(BOX(.12, .05, .2), m.dark, -.53, 0, -.15));   // SATA data + power plugs
  return g;
}
export const CASE_SCALE = { small: .74, compact: .87, mid: 1, large: 1.06 };   // ITX · micro / mini tower · mid tower · full tower

// ── Whole PC ─────────────────────────────────────────────────────────────────
export function buildPC(o = {}) {
  const opt = { finish: 'obsidian', accent: 'gold', glyph: 'ankh', gpuLength: 3.1, gpuSlots: 3, cooler: 'aio', radiator: 360, coolerHeight: 1.68, ramSticks: 4, glass: true, empty: false, ...o };
  const m = opt.mats || makeMats(opt.finish, opt.accent, opt.glyph);
  const own = [], root = new THREE.Group(), parts = {};
  const part = (name, ...objs) => { const p = new THREE.Group(); p.name = name; objs.forEach(x => p.add(x)); root.add(p); parts[name] = p; return p; };

  // exact: the configurator's build, part for part (owner, 2026-11-30: "every part colour … the PSU and all the items in
  // the 3D model"); otherwise the house look used on the home page, product cards and films stays as it was
  const ex = !!opt.exact, tone = k => (ex ? opt[k] : undefined), extra = [];
  let storageLight = null;
  const cableMat = !ex ? undefined : opt.cables === 'white' ? m.sleeveWhite : opt.cables === 'black' ? m.sleeveBlack : opt.cables === 'accent' ? m.sleeveAccent : undefined;
  const frame = makeCase(m);
  if (ex) frame.add(M(BOX(4.3, .03, .03), m.glow, 0, 2.4, 1.1));              // a light trim under the top, glass side
  part('frame', frame);
  part('shroud', ex ? makeOpenShroud(m) : makeShroud(m));
  if (ex) {
    const lt = labelTex(opt.psuWatt ? `${opt.psuWatt} W` : 'PSU');
    const lm = new THREE.MeshStandardMaterial({ map: lt, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: .45, metalness: .6, roughness: .35 });
    extra.push(lm);
    const psu = makePSUInside(m, tone('psuTone'), lm); psu.position.set(-1.25, -2.02, .12); part('psu', psu);
  }
  // the case's own fans in the case's colour (exact build): smoked blades in a black case, white in a white one
  const caseTone = ex ? (opt.finish === 'alabaster' ? 'white' : 'black') : undefined;
  const caseFan = { mat: ex ? fanOf(m, caseTone) : undefined, blade: bladeOf(m, caseTone) };
  const nGpu = ex ? clamp(Math.round(opt.gpuCount || 1), 1, 4) : 1;
  if (!opt.empty) {
    part('mobo', makeMobo(m, { wide: opt.ramSticks >= 8 }));
    part('cables', makeCables(m, own, opt.gpuLength, cableMat));
    if (ex) {
      const lt = labelTex(opt.storageLabel || 'SSD'), lm = new THREE.MeshStandardMaterial({ map: lt, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: .35, metalness: .5, roughness: .4 });
      const light = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: m.accent.clone(), emissiveIntensity: .9 });
      extra.push(lm, light); m.accentMats.push(light); storageLight = light;
      if (opt.storageKind === 'sata') { const d = makeSATA(m, lm, light); d.position.set(1.0, -1.52, .3); part('storage', d); }
      else { const d = makeM2(m, lm, light); if (nGpu > 1) d.position.set(-.15, .45, -1.05); else d.position.set(-1.05, -.92, -1.05); part('storage', d); }
    }
    const ram = makeRAM(m, opt.ramSticks, tone('ramTone')); ram.position.set(0, 1.02, -1.08); part('ram', ram);
    // one graphics card, or two to four on a workstation board, one slot pitch apart (thinner cards when there are three or four)
    const pitch = nGpu > 1 ? Math.min(.66, 1.35 / (nGpu - 1)) : 0, y0 = nGpu >= 3 ? 0 : -.12, slots = nGpu >= 3 ? Math.min(opt.gpuSlots, 1.9) : opt.gpuSlots;
    const gpus = Array.from({ length: nGpu }, (_, i) => { const c = makeGPU(m, opt.gpuLength, slots, tone('gpuTone')); c.position.set(-2.1, y0 - i * pitch, -.43); return c; });
    part('gpu', ...gpus);
    const cooler = [], top = [];
    if (opt.cooler === 'air') {
      const a = makeAir(m, opt.coolerHeight, tone('coolTone')); a.position.set(-.85, 1.05, -1.08); cooler.push(a);
      for (const x of [-1.25, .05]) { const f = makeFan(m, 1.2, .25, caseFan); f.rotation.x = Math.PI / 2; f.position.set(x, 2.24, 0); top.push(f); }
    } else {
      const p = makePump(m, tone('coolTone')); p.position.set(-.85, 1.05, -1.08); cooler.push(p, makeTubes(m, own, tone('coolTone')));
      const r = makeRadiator(m, opt.radiator, tone('coolTone')); r.position.set(-.1, 1.95, 0); top.push(r);
    }
    part('cooler', ...cooler); part('top', ...top);
  }
  const front = [];
  for (const y of [1.5, .25, -1.0]) { const f = makeFan(m, 1.2, .25, caseFan); f.rotation.y = Math.PI / 2; f.position.set(2.06, y, 0); front.push(f); }
  part('front', ...front);
  const rear = makeFan(m, 1.2, .25, caseFan); rear.rotation.y = -Math.PI / 2; rear.position.set(-2.11, 1.05, -.2); part('rear', rear);
  if (opt.glass) {
    const gs = makeGlass(m, m.glassSide, 4.46, 4.86, 'z'); gs.position.set(0, 0, 1.19); part('glassSide', gs);
    const gf = makeGlass(m, m.glass, 2.26, 4.86, 'x'); gf.position.set(2.29, 0, 0); part('glassFront', gf);
  }
  const lights = [new THREE.PointLight(m.accent, 7, 6.5, 2), new THREE.PointLight(m.accent, 5, 5.5, 2)];
  lights[0].position.set(.3, .7, .25); lights[1].position.set(1.45, -.4, .1); root.add(...lights);

  // Re-pivot every part around its own centre so explode/rotate moves feel physical.
  root.updateMatrixWorld(true);
  for (const p of Object.values(parts)) {
    const c = new THREE.Box3().setFromObject(p).getCenter(new THREE.Vector3());
    p.children.forEach(ch => { ch.position.sub(c); ch.userData.home = ch.position.clone(); });
    p.position.copy(c); p.userData.home = c.clone();
  }
  const anchors = {};
  const anchor = (name, pn, w) => { const p = parts[pn]; if (!p) return; const a = new THREE.Object3D(); a.position.copy(w).sub(p.userData.home); p.add(a); anchors[name] = a; };
  anchor('gpu', 'gpu', V(-2.1 + opt.gpuLength * .78, -.05, .24));
  anchor('cpu', 'cooler', V(-.85, 1.05, -.7));
  anchor('ram', 'ram', V(.14, 1.66, -.6));
  anchor('fan', 'front', V(2.2, 1.5, .55));
  anchor('glass', 'glassSide', V(1.3, 1.9, 1.2));
  anchor('psu', 'shroud', V(-.9, -2.0, 1.1));

  const rotors = []; root.traverse(x => x.userData.rotor && rotors.push(x.userData.rotor));
  // the case's real size class (owner, 2026-11-30: "a short case should be short, a bigger case big"), feet on the floor
  const sc = ex ? CASE_SCALE[opt.size] || 1 : 1;
  if (sc !== 1) { root.scale.setScalar(sc); root.position.y = -2.64 * (1 - sc); }
  return { group: root, parts, anchors, rotors, mats: m, lights, opt, scale: sc, storageLight,
    dispose() { own.forEach(g => g.dispose()); extra.forEach(x => x.dispose()); if (!o.mats) m.dispose(); } };
}

// Standalone objects for product renders.
export function buildObject(spec) {
  const m = makeMats(spec.finish || 'obsidian', spec.accent || 'gold', spec.glyph || 'ankh');
  // Third-party products never carry the house logo or glyph.
  if (spec.unbranded) { m.brand.visible = false; m.glyph.visible = false; }
  const g = new THREE.Group(); let pose = { yaw: -.55, pitch: .22 }, obj, pc, own = [];
  switch (spec.kind) {
    case 'pc': case 'case':
      pc = buildPC({ ...spec, mats: m, empty: spec.kind === 'case' }); obj = pc.group; own = pc;
      pose = { yaw: { side: 0, front: -1.2, back: .62 }[spec.angle] ?? -.62, pitch: .16 }; break;
    case 'gpu': obj = makeGPU(m, spec.length || 3.1, spec.slots || 3); obj.rotation.set(-1.0, 0, 0); pose = { yaw: -.35, pitch: .25 }; break;
    case 'ram': obj = makeRAM(m, 2); obj.rotation.set(-Math.PI / 2, 0, Math.PI / 2); pose = { yaw: 2.75, pitch: .2 }; break;
    case 'cpu': obj = makeCPU(m); pose = { yaw: -.6, pitch: .7 }; break;
    case 'mobo': obj = makeMobo(m); obj.add(M(BOX(.62, .62, .06), m.chrome, -.85, 1.05, -1.05)); pose = { yaw: -.3, pitch: .1 }; break;
    case 'ssd': obj = makeSSD(m); pose = { yaw: -.5, pitch: .65 }; break;
    case 'psu': obj = makePSU(m); pose = { yaw: -.6, pitch: .35 }; break;
    case 'server': obj = makeServer(m, spec.u || 2); pose = { yaw: -.5, pitch: .3 }; break;
    case 'air': obj = makeAir(m, spec.height || 1.68); obj.rotation.x = -Math.PI / 2; pose = { yaw: -.7, pitch: .2 }; break;
    case 'fan': obj = new THREE.Group(); for (let i = 0; i < 3; i++) { const f = makeFan(m, 1.2, .25); f.position.x = (i - 1) * 1.3; obj.add(f); } pose = { yaw: -.4, pitch: .2 }; break;
    case 'aio': default: {
      obj = new THREE.Group(); const r = makeRadiator(m, spec.rad || 360); r.rotation.x = Math.PI / 2; r.rotation.z = 0; obj.add(r);
      const p = makePump(m); p.position.set(.3, -1.1, .6); obj.add(p); pose = { yaw: -.35, pitch: .2 }; break; }
  }
  // Camera overrides (gallery angles on product pages)
  if (spec.yaw != null) pose = { ...pose, yaw: spec.yaw };
  if (spec.pitch != null) pose = { ...pose, pitch: spec.pitch };
  g.add(obj);
  const lights = pc?.lights || [];
  return { object: g, mats: m, pose, rotors: [], lights, dispose() { own?.dispose?.(); m.dispose(); } };
}

// ── Stage: renderer + scene + camera + motion ────────────────────────────────
export async function createStage(canvas, o = {}) {
  const mode = o.mode || 'hero';
  try { await Promise.race([document.fonts.load('600 40px "Cormorant Garamond"'), new Promise(r => setTimeout(r, 1500))]); } catch {}
  const coarse = matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 8;
  const low = o.low ?? (cores <= 4);
  const clear = !!o.transparent;   // hero banners: no floor or backdrop of its own, the page's set shows through
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: clear, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.preserve });
  if (clear) renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const bg = new THREE.Color(o.bg ?? 0x060608);
  const scene = new THREE.Scene(); if (!clear) { scene.background = bg; scene.fog = new THREE.Fog(bg, ...(o.fog || [24, 52])); }
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .35; pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 120);

  const key = new THREE.DirectionalLight(0xfff0dc, 2.4); key.position.set(-6, 10, 9); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fb0ff, 1.3); rim.position.set(8, 5, -9); scene.add(rim);

  // Ground: glossy floor + accent light pool + contact shadow (follows the PC).
  const ground = new THREE.Group(); scene.add(ground);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(44, 64), new THREE.MeshStandardMaterial({ color: 0x060608, metalness: .35, roughness: .62, envMapIntensity: .3 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.72; ground.add(floor); floor.visible = !clear;
  const poolMat = new THREE.MeshBasicMaterial({ map: radialTex('pool', 'rgba(255,255,255,1)', 'rgba(255,255,255,0)'), color: new THREE.Color(accentHex(o.accent)), transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false });
  const pool = new THREE.Mesh(PLANE(10, 7), poolMat); pool.rotation.x = -Math.PI / 2; pool.position.y = -2.71; ground.add(pool);
  const shadow = new THREE.Mesh(PLANE(6.4, 3.6), new THREE.MeshBasicMaterial({ map: radialTex('shadow', 'rgba(0,0,0,.95)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.705; ground.add(shadow);

  // Sun-disk halo of glyphs behind the PC + drifting gold dust.
  const halo = new THREE.Mesh(PLANE(15, 15), new THREE.MeshBasicMaterial({ map: haloTex(), color: o.halo ?? 0xc8a96e, transparent: true, opacity: mode === 'config' ? .08 : .2, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.position.set(0, .9, -7.5); ground.add(halo); halo.visible = !clear;
  const N = coarse ? 120 : 280, dpos = new Float32Array(N * 3), r = rng(3);
  for (let i = 0; i < N; i++) dpos.set([(r() - .5) * 22, -3 + r() * 11, -8 + r() * 13], i * 3);
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ size: .06, map: radialTex('dot', 'rgba(255,255,255,1)', 'rgba(255,255,255,0)'), color: 0xff9ccc, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false }));
  dust.visible = false; scene.add(dust);   // v3: no particles — restraint is part of the look

  const root = new THREE.Group(); scene.add(root);
  let pc = null;
  const cfg = { finish: o.finish || 'obsidian', accent: o.accent || 'gold', glyph: o.glyph || 'ankh', ...(o.config || {}) };
  const curAccent = new THREE.Color(accentHex(cfg.accent)), tgtAccent = curAccent.clone();
  function rebuild() {
    if (pc) { root.remove(pc.group); pc.dispose(); }
    pc = buildPC({ ...cfg, accent: '#' + curAccent.getHexString() });
    root.add(pc.group);
    if (mode === 'config' && pc.parts.glassSide) pc.parts.glassSide.visible = false;
  }
  rebuild();

  let composer = null;
  if (!clear && (o.bloom ?? !low)) {
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: o.samples ?? 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(2, 2), .38, .45, .9));
    composer.addPass(new OutputPass());
  }

  let aspect = 1;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    let dpr = Math.min(devicePixelRatio || 1, o.maxDpr ?? (low ? 1.25 : 1.75));
    if (!o.maxDpr && w * h * dpr * dpr > 3.4e6) dpr = Math.sqrt(3.4e6 / (w * h));
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(w, h); }
    aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

  const st = { p: o.progress || 0, tp: o.progress || 0, px: 0, py: 0, tpx: 0, tpy: 0, yaw: o.yaw ?? -.62, tyaw: o.yaw ?? -.62, pitch: 0, idle: 0, fan: 5, focus: null, offs: {}, ins: [], wake: o.wake ?? 1, twake: o.wake ?? 1 };
  const rtl = !!o.rtl, side = rtl ? -1 : 1;
  const TAN = 2 * Math.tan(THREE.MathUtils.degToRad(15));
  const fit = (hgt, wid) => Math.max(hgt / TAN, wid / (TAN * aspect));

  const off = (name, x = 0, y = 0, z = 0, rx = 0, ry = 0) => {
    const p = pc.parts[name]; if (!p) return;
    p.position.set(p.userData.home.x + x, p.userData.home.y + y, p.userData.home.z + z); p.rotation.set(rx, ry, 0);
  };

  function applyHero(p, time) {
    const narrow = aspect < .9;
    const b = io(seg(p, .04, .24)), end = io(seg(p, .87, 1)), push = io(seg(p, .26, .62));
    // Story text always sits on the start side; the PC stays on the end side and only centres for the finale.
    root.position.set(narrow ? 0 : side * lerp(lerp(2.5, 2.35, b), 0, end), Math.sin(time * .9) * .04 + (narrow ? 0 : .15 * end), -6.8 * end);
    root.rotation.y = lerp(-.62 * side, 0, b) + .55 * side * end + st.px * .16 * (1 - .5 * b) + Math.sin(time * .25) * .025;
    root.rotation.x = st.py * .05;
    ground.position.x = root.position.x;
    const z = fit(narrow ? 6.2 : 7.4, narrow ? 5.6 : 6.6) * lerp(narrow ? 1.42 : 1.1, narrow ? 1.12 : 1.06, b) * lerp(1, .94, push);
    camera.position.set(0, lerp(.6, 1.0, b) + 2.6 * end, z);
    camera.lookAt(0, narrow ? lerp(2.6, -.9, b) - .6 * end : lerp(.05, .3, b) - .85 * end, -2.6 * end);
    ground.position.z = root.position.z;

    const g = seg(p, .27, .42), gOut = out(seg(g, 0, .45)), gUp = io(seg(g, .35, 1));
    off('glassSide', 0, gUp * 6.5, gOut * 1.6);
    pc.mats.glassSide.opacity = .07 * (1 - gUp);
    const d = io(seg(p, .44, .6));
    off('gpu', d * .3, -d * .2, d * 2.7, d * .42);
    const e = io(seg(p, .6, .75));
    off('cooler', 0, e * .2, e * 1.9);
    off('ram', e * .35, e * .3, e * 1.35);
    off('top', 0, e * 1.3, e * .35);
    const f = seg(p, .74, .88);
    pc.parts.front?.children.forEach((fan, i) => { if (!fan.userData.home) return; const k = io(seg(f, i * .15, .7 + i * .15)); fan.position.set(fan.userData.home.x + k * 1.1, fan.userData.home.y, fan.userData.home.z + k * .5); });
    off('shroud', 0, -end * .75, end * .3);
    off('rear', -end * 1.0, 0, 0);
    off('cables', 0, 0, end * .4);
    st.fan = 5 + f * 9;
  }

  // storage: the drive itself comes out to the glass and its light pulses; the graphics card stays in its slot
  const FOCUS = {
    gpu: { gpu: [0, -.1, 1.7] }, storage: { storage: [0, .15, 1.45] }, mobo: { gpu: [0, 0, 1.3], cooler: [0, 0, 1.2], ram: [0, 0, 1] },
    cpu: { cooler: [0, .1, 1.4] }, cooling: { cooler: [0, .1, 1.4], top: [0, 1.0, 0] }, ram: { ram: [0, .2, 1.2] },
    psu: { shroud: [0, -.3, .5], psu: [0, 0, .9] }, case: {}, os: {},
  };
  function applyConfig(dt, time) {
    st.idle += dt;
    if (st.idle > 3) st.tyaw += dt * .18;
    st.yaw = lerp(st.yaw, st.tyaw, 1 - Math.exp(-dt * 6));
    root.rotation.y = st.yaw; root.rotation.x = st.pitch; root.position.y = Math.sin(time * .9) * .03;
    camera.position.set(0, 1.1, fit(7.6, 7.2) * 1.02); camera.lookAt(0, -.15, 0);
    const want = FOCUS[st.focus] || {};
    // "Install" motion: a newly chosen part starts outside and travels into its slot (long ease-out, no bounce).
    const ins = {};
    st.ins = st.ins.filter(x => (x.t += dt) < x.d + x.delay);
    for (const x of st.ins) {
      const e = 1 - Math.pow(1 - clamp((x.t - x.delay) / x.d), 4), k = x.t < x.delay ? 1 : 1 - e;
      for (const n of x.parts) { const v = INSERT[n]; if (v) ins[n] = v.map(a => a * k); }
      if (x.glow) pc.mats.glow.emissiveIntensity *= 1 + 1.6 * Math.sin(Math.PI * clamp(x.t / x.d));
    }
    for (const name of ['gpu', 'cooler', 'ram', 'top', 'shroud', 'mobo', 'cables', 'front', 'rear', 'psu', 'storage']) {
      const t = want[name] || [0, 0, 0], c = st.offs[name] || (st.offs[name] = [0, 0, 0]), a = ins[name] || [0, 0, 0];
      for (let i = 0; i < 3; i++) c[i] = lerp(c[i], t[i], 1 - Math.exp(-dt * 5));
      off(name, c[0] + a[0], c[1] + a[1], c[2] + a[2]);
    }
    if (pc.storageLight) pc.storageLight.emissiveIntensity = st.focus === 'storage' || ins.storage ? 1.5 + Math.sin(time * 5) * 1.1 : .9;
  }
  // where each part enters from when it is installed (matches how a builder fits it)
  const INSERT = { gpu: [0, -.3, 3.6], cooler: [0, 2.8, .3], ram: [0, 2.2, 0], top: [0, 2.6, 0], mobo: [0, 0, -2.8], shroud: [0, -.4, 2.6], cables: [0, 0, 1.4], front: [2.2, 0, 0], rear: [-2.2, 0, 0],
    psu: [-2.6, 0, 0], storage: [0, 0, 2.4] };
  const INSTALL = { gpu: ['gpu'], cpu: ['cooler'], cooling: ['cooler', 'top'], ram: ['ram'], mobo: ['mobo', 'cooler', 'ram'], storage: ['storage'], psu: ['psu', 'cables'], case: ['front', 'rear', 'top'] };

  // Hero "wake-up": the machine starts dark and its lights come up slowly once the page is revealed (api.wake()).
  // Through the story, each part being presented lifts the light a little: a quiet ritual, not a light show.
  const bell = (p, a, b) => Math.sin(Math.PI * seg(p, a, b));
  function wakeHero(dt) {
    st.wake = lerp(st.wake, st.twake, 1 - Math.exp(-dt * 1.3));
    const w = io(clamp(st.wake)), p = st.p;
    const present = Math.max(bell(p, .45, .59), bell(p, .61, .74), bell(p, .76, .87));
    key.intensity = lerp(.7, 2.4, w); rim.intensity = lerp(.3, 1.3, w);
    pc.lights.forEach((l, i) => (l.intensity = [7, 5][i] * w * (1 + .3 * present)));
    pc.mats.glow.emissiveIntensity *= (.05 + .95 * w) * (1 + .18 * present);
    poolMat.opacity = .55 * w; halo.material.opacity = .2 * (.12 + .88 * w);
  }

  const clock = new THREE.Clock();
  let raf = 0, running = false, fixedTime = null;
  function update(dt, time) {
    const k = 1 - Math.exp(-dt * 5);
    st.p = lerp(st.p, st.tp, Math.min(1, k * 1.4)); st.px = lerp(st.px, st.tpx, k); st.py = lerp(st.py, st.tpy, k);
    curAccent.lerp(tgtAccent, 1 - Math.exp(-dt * 4)); pc.mats.setAccent(curAccent); pc.lights.forEach(l => l.color.copy(curAccent)); poolMat.color.copy(curAccent);
    pc.mats.glow.emissiveIntensity = 1.5 + Math.sin(time * 1.1) * .12;
    if (mode === 'hero') wakeHero(dt);
    for (const r of pc.rotors) r.rotation.z += dt * st.fan;
    halo.rotation.z = time * .02;
    if (dust.visible) { const a = dgeo.attributes.position; for (let i = 0; i < N; i++) { let y = a.array[i * 3 + 1] + dt * .12; if (y > 8) y = -3; a.array[i * 3 + 1] = y; } a.needsUpdate = true; }
    if (mode === 'hero') applyHero(st.p, time); else if (mode === 'config') applyConfig(dt, time);
  }
  const draw = () => (composer ? composer.render() : renderer.render(scene, camera));
  function frame() { raf = requestAnimationFrame(frame); const dt = Math.min(clock.getDelta(), .05); update(dt, clock.elapsedTime); draw(); }

  // Drag-to-rotate for the configurator.
  if (mode === 'config') {
    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: st.tyaw, pitch: st.pitch }; canvas.setPointerCapture(e.pointerId); st.idle = 0; });
    canvas.addEventListener('pointermove', e => { if (!drag) return; st.tyaw = drag.yaw + (e.clientX - drag.x) * .008; st.pitch = clamp(drag.pitch + (e.clientY - drag.y) * .003, -.25, .35); st.idle = 0; });
    const end = () => { drag = null; }; canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  }

  const v = new THREE.Vector3();
  const api = {
    renderer, scene, camera,
    setProgress(p) { st.tp = clamp(p); },
    jump(p) { st.p = st.tp = clamp(p); update(.016, clock.elapsedTime); draw(); },
    setPointer(x, y) { st.tpx = x; st.tpy = y; },
    wake() { st.twake = 1; },
    setAccent(a) { tgtAccent.set(accentHex(a)); },
    setConfig(c) {
      const keys = ['finish', 'glyph', 'gpuLength', 'gpuSlots', 'cooler', 'radiator', 'coolerHeight', 'ramSticks',
        'exact', 'size', 'gpuTone', 'ramTone', 'coolTone', 'psuTone', 'psuWatt', 'cables', 'gpuCount', 'storageKind', 'storageLabel'];
      const changed = keys.some(k => k in c && c[k] !== cfg[k]);
      Object.assign(cfg, c);
      if (c.accent) tgtAccent.set(accentHex(c.accent));
      if (changed) { st.offs = {}; rebuild(); }
    },
    // play the install motion for a builder step (or a list of steps, staggered — used for the guided reveal)
    install(steps, { gap = .38, glow = false } = {}) {
      [].concat(steps).forEach((s, i) => { const parts = INSTALL[s]; if (parts) st.ins.push({ parts, t: 0, d: .95, delay: i * gap, glow }); });
      st.idle = 0;
    },
    focus(name) { st.focus = name; st.idle = 0; if (name && FOCUS[name] && Object.keys(FOCUS[name]).length) st.tyaw = Math.round(st.tyaw / (Math.PI * 2)) * Math.PI * 2 - .35; },
    project(name) {
      const a = pc.anchors[name]; if (!a) return null;
      a.getWorldPosition(v); v.project(camera);
      return { x: (v.x * .5 + .5) * canvas.clientWidth, y: (-v.y * .5 + .5) * canvas.clientHeight, behind: v.z > 1 };
    },
    pause() { running = false; cancelAnimationFrame(raf); },
    resume() { if (running || fixedTime !== null) return; running = true; clock.getDelta(); frame(); },
    // Deterministic frame for video rendering (turntable.html → render.mjs pipeline).
    // Everything is periodic in `total`, so frame 0 and frame N match → a seamless loop.
    renderAt(t, total = 14) {
      fixedTime = t; api.pause(); st.p = st.tp = 0; st.px = st.py = 0;
      const TAU = Math.PI * 2, k = (t / total) % 1;
      // Eased spin: slowest while the glass side faces camera, fastest past the solid back. θ' > 0 always (a < 1),
      // so the motion never reverses and the loop stays seamless.
      const a = .72;
      root.rotation.set(0, -.62 + k * TAU - a * Math.sin(k * TAU), 0); root.position.set(0, 0, 0); ground.position.set(0, 0, 0);
      camera.position.set(0, .9 + Math.sin(k * TAU) * .3, fit(7.6, 6.8) * 1.05); camera.lookAt(0, -.1, 0);
      const step = TAU / 9, turns = Math.round(3 * total / step);   // ~3 rad/s: readable spin, no strobing at 25 fps
      for (const r of pc.rotors) r.rotation.z = k * turns * step;
      halo.rotation.z = k * TAU / 4;                                  // glyph ring repeats every 90°
      pc.mats.glow.emissiveIntensity = 1.6 + Math.sin(k * TAU * 2) * .1; draw();
    },
    // Deterministic "assembly" film (turntable.html?film=build): the empty chassis is lit, then the real build order —
    // motherboard, CPU cooler, memory stick by stick, graphics card, radiator, cables, fans — each part travels into
    // its slot and settles, the glass panel closes and the system powers on. The camera drifts slowly the whole time.
    assemblyAt(t, total = 10) {
      fixedTime = t; api.pause(); st.p = st.tp = 0;
      const k = clamp(t / total), soft = x => 1 - Math.pow(1 - clamp(x), 4);        // long ease-out, no bounce
      const step = (a, b) => soft((t - a) / (b - a)), inv = x => 1 - x;
      root.rotation.set(0, lerp(-1.05, -.38, io(k)), 0); root.position.set(0, 0, 0); ground.position.set(0, 0, 0);
      camera.position.set(0, lerp(1.5, .8, io(k)), fit(6.9, 6.9) * lerp(1.18, 1.14, io(k))); camera.lookAt(0, lerp(-.25, -.3, k), 0);
      // part, start s, end s, offset it travels in from (x, y, z)
      const PLAN = [['mobo', .5, 1.6, [0, 0, -2.6]], ['cooler', 1.4, 2.5, [0, 2.6, .4]], ['gpu', 3.2, 4.5, [0, -.3, 3.4]],
        ['top', 4.3, 5.3, [0, 2.4, 0]], ['cables', 5.0, 5.9, [0, 0, 1.2]], ['rear', 5.2, 6.0, [-2.2, 0, 0]], ['glassSide', 6.4, 7.5, [0, 0, 3.0]]];
      for (const [name, a, b, [x, y, z]] of PLAN) { const e = inv(step(a, b)); off(name, x * e, y * e, z * e); if (pc.parts[name]) pc.parts[name].visible = t > a - .01; }
      // memory: stick by stick, pressed down into the slots (each stick = 3 meshes)
      const ram = pc.parts.ram?.children[0];
      if (ram) {
        ram.children.forEach((s, i) => { s.userData.h ??= s.position.clone(); const n = Math.floor(i / 3), e = inv(step(2.3 + n * .22, 3.1 + n * .22)); s.position.copy(s.userData.h); s.position.y += 1.9 * e; });
        pc.parts.ram.visible = t > 2.29;
      }
      // front fans slide in one after another
      pc.parts.front?.children.forEach((fan, i) => { if (!fan.userData.home) return; const e = inv(step(5.4 + i * .25, 6.3 + i * .25)); fan.position.set(fan.userData.home.x + 1.8 * e, fan.userData.home.y, fan.userData.home.z); fan.visible = t > 5.39 + i * .25; });
      pc.mats.glassSide.opacity = .07 * step(6.4, 7.5);
      // power on: lights, glow and fans spin up together
      const on = step(7.6, 8.6);
      // soft workshop light while building, handing over to the system's own RGB at power-on
      scene.environmentIntensity = lerp(1.0, .35, on); key.intensity = lerp(3.6, 2.4, on); rim.intensity = lerp(2.2, 1.3, on);
      pc.mats.glow.emissiveIntensity = lerp(.06, 1.6, on);
      pc.lights.forEach((l, i) => (l.intensity = [7, 5][i] * on));
      poolMat.opacity = lerp(.12, .55, on); halo.material.opacity = lerp(.03, .2, on);
      const spin = Math.max(0, t - 7.6); for (const r of pc.rotors) r.rotation.z = spin * spin * 1.6 + spin * 4;
      halo.rotation.z = t * .02; draw();
    },
    // a JPEG of the build as it stands now (the configurator's PDF quotation): drawn and read in the same task
    snapshot(q = .9) { draw(); return { url: canvas.toDataURL('image/jpeg', q), w: canvas.width, h: canvas.height }; },
    dispose() { api.pause(); ro.disconnect(); pc.dispose(); renderer.dispose(); },
    get progress() { return st.p; },
  };
  update(0, 0); draw();
  if (mode !== 'static') api.resume();
  return api;
}
