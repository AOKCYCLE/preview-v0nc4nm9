// Ra in 3D (owner, 2026-11-28: "make him like the picture, in the website's style — more 3D, not cartoon; premium, but funny
// and helpful; fix his shape in every place"). An original character: a plush pharaoh-spirit in cream fur with a lapis-and-gold
// nemes and cobra, a broad collar with the RA cartouche, gold arm cuffs, a white linen kilt with a striped apron, holding a
// glass orb with a golden ankh inside.
//
// One WebGL renderer draws every Ra on the page: each one is posed for its own mood and copied into its own canvas, so ten
// Kas cost one GPU context. Big Kas get real fur (shells); small ones (chat avatars) are framed head-and-shoulders.
// Moods: idle · talk · think · happy · wow · wave · oops · point · celebrate · sleep · giggle · sad (+ walking on the promise rail).
// Idle has its own little life: blinks, breathes, looks at the pointer, now and then tosses the orb, yawns, winks or dances.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js/+esm';

const RES = 512;
const C = {
  fur: new THREE.Color('#E8D9C1'), face: new THREE.Color('#F6EEE3'), gold: '#D9A93F', lapis: '#1D3C93', lapis2: '#2B54B8',
  turq: '#1EB3A6', carn: '#C24E2C', linen: '#F3EFE7', dark: '#2A1C16', blush: '#FF9AA8',
};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;

// ── textures drawn on canvas ────────────────────────────────────────────────────────────────────────────────────────
function tex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const radial = (stops, size = 128) => tex(size, size, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  stops.forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, w, w);
});
// fur fibres: bright dots survive the outer shells, so every hair tapers
const FUR = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 11000; i++) {
    const v = Math.random(); g.fillStyle = `rgb(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0})`;
    g.beginPath(); g.arc(Math.random() * w, Math.random() * h, .7 + Math.random() * .9, 0, 7); g.fill();
  }
}, { srgb: false, repeat: [7, 7] });
// stripes: colour map + a packed map (G = roughness, B = metalness) so the gold bands are real metal
function striped(n, colorA, colorB, ratio = .42) {
  const draw = metal => (g, w, h) => {
    const band = h / n;
    for (let i = 0; i < n; i++) {
      const gold = i % 2 === 1, y = i * band, hh = gold ? band * ratio * 2 : band * (2 - ratio * 2);
      g.fillStyle = metal ? (gold ? 'rgb(0,80,255)' : 'rgb(0,150,0)') : gold ? colorB : colorA;
      g.fillRect(0, y - (gold ? (hh - band) / 2 : 0), w, Math.max(band, hh));
    }
    if (!metal) { g.globalAlpha = .12; for (let y = 0; y < h; y += 3) { g.fillStyle = y % 6 ? '#fff' : '#000'; g.fillRect(0, y, w, 1); } }
  };
  return [tex(16, 512, draw(false)), tex(16, 512, draw(true), { srgb: false })];
}
const [NEMES, NEMES_M] = striped(30, C.lapis, C.gold, .3);
const [APRON, APRON_M] = (() => {
  const d = metal => (g, w, h) => {
    for (let x = 0; x < w; x += 8) { const gold = (x / 8) % 2 === 1; g.fillStyle = metal ? (gold ? 'rgb(0,80,255)' : 'rgb(0,150,0)') : gold ? C.gold : C.lapis; g.fillRect(x, 0, 8, h); }
    g.fillStyle = metal ? 'rgb(0,80,255)' : C.gold; g.fillRect(0, 0, 4, h); g.fillRect(w - 4, 0, 4, h); g.fillRect(0, 0, w, 10);
    if (!metal) { g.fillStyle = C.turq; for (let y = 24; y < h - 20; y += 34) g.fillRect(w / 2 - 6, y, 12, 6); }
  };
  return [tex(64, 256, d(false)), tex(64, 256, d(true), { srgb: false })];
})();
// linen kilt: soft pleats; the hem (top of the canvas = bottom of the kilt) is a gold band with lapis and turquoise glyph blocks
const [KILT, KILT_M] = (() => {
  const d = metal => (g, w, h) => {
    if (metal) { g.fillStyle = 'rgb(0,215,0)'; g.fillRect(0, 0, w, h); }
    else { g.fillStyle = C.linen; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 12) { const gr = g.createLinearGradient(x, 0, x + 12, 0); gr.addColorStop(0, 'rgba(120,100,80,.10)'); gr.addColorStop(.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(120,100,80,.16)'); g.fillStyle = gr; g.fillRect(x, 0, 12, h); } }
    const top = 0, bh = h * .16;
    g.fillStyle = metal ? 'rgb(0,80,255)' : C.gold; g.fillRect(0, top, w, bh); g.fillRect(0, bh + 6, w, 5);
    if (!metal) {
      for (let x = 6; x < w; x += 28) { g.fillStyle = (x / 28 | 0) % 2 ? C.lapis : C.turq; g.fillRect(x, top + bh * .28, 10, bh * .44); g.fillStyle = C.dark; g.fillRect(x + 14, top + bh * .4, 8, bh * .2); }
    }
  };
  return [tex(512, 512, d(false), { repeat: [2, 1] }), tex(512, 512, d(true), { srgb: false, repeat: [2, 1] })];
})();
// broad collar (wesekh): bead rows from the neck (bottom of the canvas) to the edge (top), teardrops on the rim
const [COLLAR, COLLAR_M] = (() => {
  const rows = [[C.gold, 1], [C.turq, 0], [C.gold, 1], [C.carn, 0], [C.gold, 1], [C.lapis, 0], [C.turq, 0], [C.gold, 1]];
  const d = metal => (g, w, h) => {
    const rh = h / rows.length;
    rows.forEach(([col, isGold], i) => {
      const y = h - (i + 1) * rh;
      g.fillStyle = metal ? (isGold ? 'rgb(0,70,255)' : 'rgb(0,90,0)') : col; g.fillRect(0, y, w, rh);
      if (!metal && !isGold) { g.fillStyle = 'rgba(255,255,255,.18)'; for (let x = 0; x < w; x += 16) { g.beginPath(); g.ellipse(x + 8, y + rh / 2, 5, rh * .32, 0, 0, 7); g.fill(); } }
      if (!metal && isGold) { g.fillStyle = 'rgba(80,50,10,.35)'; g.fillRect(0, y, w, 1.5); }
    });
  };
  return [tex(1024, 256, d(false)), tex(1024, 256, d(true), { srgb: false })];
})();
const [CUFF, CUFF_M] = (() => {
  const d = metal => (g, w, h) => {
    g.fillStyle = metal ? 'rgb(0,70,255)' : C.gold; g.fillRect(0, 0, w, h);
    g.fillStyle = metal ? 'rgb(0,90,0)' : C.turq; for (let x = 4; x < w; x += 22) g.fillRect(x, h * .28, 13, h * .44);
    if (!metal) { g.fillStyle = C.lapis; for (let x = 15; x < w; x += 22) g.fillRect(x, h * .38, 4, h * .24); }
  };
  return [tex(256, 32, d(false), { repeat: [1, 1] }), tex(256, 32, d(true), { srgb: false })];
})();
// the cartouche (owner, 2026-11-28: his name is Ra): lapis enamel inside a gold rim, the sun disk of Ra (☉, a ring with a
// dot) over R A, all in gold. Colour map + packed map (G = roughness, B = metalness): the gold is metal, the lapis is
// glossy enamel, so the glyph stays readable instead of washing out in one big reflection.
const [CARTOUCHE, CARTOUCHE_M] = (() => {
  const d = metal => (g, w, h) => {
    const gold = metal ? 'rgb(0,60,255)' : '#E7B54C', lapis = metal ? 'rgb(0,175,0)' : '#0F245F';
    g.fillStyle = lapis; g.fillRect(0, 0, w, h);
    g.strokeStyle = gold; g.lineWidth = 16; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 96); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.roundRect(32, 32, w - 64, h - 64, 78); g.stroke();
    g.fillStyle = gold;
    for (let i = 0; i < 12; i++) {   // short rays around the disk
      const a = i / 12 * Math.PI * 2; g.save(); g.translate(w / 2, 118); g.rotate(a); g.fillRect(-3, -70, 6, 12); g.restore();
    }
    g.beginPath(); g.arc(w / 2, 118, 50, 0, 7); g.fill();
    g.fillStyle = lapis; g.beginPath(); g.arc(w / 2, 118, 34, 0, 7); g.fill();
    g.fillStyle = gold; g.beginPath(); g.arc(w / 2, 118, 13, 0, 7); g.fill();
    g.font = '800 76px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RA', w / 2, 236);
  };
  return [tex(256, 320, d(false)), tex(256, 320, d(true), { srgb: false })];
})();
const BLUSH = radial([[0, 'rgba(255,140,160,.75)'], [.55, 'rgba(255,140,160,.25)'], [1, 'rgba(255,140,160,0)']]);
const GLOW = radial([[0, 'rgba(255,236,190,1)'], [.25, 'rgba(255,210,130,.55)'], [.6, 'rgba(255,190,90,.12)'], [1, 'rgba(255,190,90,0)']]);
const LIME_GLOW = radial([[0, 'rgba(183,243,74,.55)'], [.5, 'rgba(183,243,74,.14)'], [1, 'rgba(183,243,74,0)']]);
const SHADOW = radial([[0, 'rgba(0,0,0,.62)'], [.55, 'rgba(0,0,0,.26)'], [1, 'rgba(0,0,0,0)']]);
const STAR = tex(64, 64, (g, w) => {
  g.translate(w / 2, w / 2); const r = g.createRadialGradient(0, 0, 0, 0, 0, w / 2); r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(1, 'rgba(255,200,90,0)');
  g.fillStyle = r; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? 7 : 31; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill();
});
const ZED = tex(64, 64, (g, w) => { g.fillStyle = '#F2F0EA'; g.font = '700 46px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', w / 2, w / 2 + 2); });
const DROP = tex(48, 64, (g) => { const r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, '#E8F6FF'); r.addColorStop(1, '#8FD0FF'); g.fillStyle = r; g.beginPath(); g.moveTo(24, 4); g.bezierCurveTo(40, 30, 44, 42, 24, 60); g.bezierCurveTo(4, 42, 8, 30, 24, 4); g.fill(); });

// ── materials ──────────────────────────────────────────────────────────────────────────────────────────────────────
const M = {
  fur: new THREE.MeshPhysicalMaterial({ color: C.fur, roughness: .92, sheen: 1, sheenColor: new THREE.Color('#FFF6E6'), sheenRoughness: .55 }),
  face: new THREE.MeshPhysicalMaterial({ color: C.face, roughness: .85, sheen: .8, sheenColor: new THREE.Color('#FFFFFF'), sheenRoughness: .5 }),
  gold: new THREE.MeshStandardMaterial({ color: C.gold, metalness: 1, roughness: .26, envMapIntensity: 1.25 }),
  nemes: new THREE.MeshStandardMaterial({ map: NEMES, roughnessMap: NEMES_M, metalnessMap: NEMES_M, roughness: 1, metalness: 1, side: THREE.DoubleSide }),
  apron: new THREE.MeshStandardMaterial({ map: APRON, roughnessMap: APRON_M, metalnessMap: APRON_M, roughness: 1, metalness: 1, side: THREE.DoubleSide }),
  kilt: new THREE.MeshPhysicalMaterial({ map: KILT, roughnessMap: KILT_M, metalnessMap: KILT_M, roughness: 1, metalness: 1, sheen: .5, sheenColor: new THREE.Color('#fff'), side: THREE.DoubleSide }),
  collar: new THREE.MeshStandardMaterial({ map: COLLAR, roughnessMap: COLLAR_M, metalnessMap: COLLAR_M, roughness: 1, metalness: 1, side: THREE.DoubleSide }),
  cuff: new THREE.MeshStandardMaterial({ map: CUFF, roughnessMap: CUFF_M, metalnessMap: CUFF_M, roughness: 1, metalness: 1 }),
  cartouche: new THREE.MeshStandardMaterial({ map: CARTOUCHE, roughnessMap: CARTOUCHE_M, metalnessMap: CARTOUCHE_M, roughness: 1, metalness: 1 }),
  eye: new THREE.MeshPhysicalMaterial({ color: '#0E0B0A', roughness: .08, clearcoat: 1, clearcoatRoughness: .05 }),
  mouth: new THREE.MeshStandardMaterial({ color: C.dark, roughness: .6 }),
  tongue: new THREE.MeshStandardMaterial({ color: '#E07A86', roughness: .5 }),
  // the orb (owner: "the life key in the circle is not clear"): thin, clear glass that barely bends the light, a faint
  // sheen instead of a rainbow, and a deep lapis core behind the ankh so the gold reads at any size
  orb: new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: .02, transmission: 1, thickness: .06, ior: 1.12, iridescence: .22, iridescenceIOR: 1.4,
    iridescenceThicknessRange: [200, 420], envMapIntensity: 1.4, specularIntensity: 1 }),
  orbLite: new THREE.MeshPhysicalMaterial({ color: '#EAF2FF', roughness: .05, metalness: 0, transparent: true, opacity: .16, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false }),
  core: new THREE.MeshBasicMaterial({ map: radial([[0, '#5B6FA8'], [.18, '#33509A'], [.55, '#1B3580'], [.85, '#10235E'], [1, '#0B1A49']], 256) }),
  ankh: new THREE.MeshStandardMaterial({ color: '#F2C25A', emissive: '#C07A10', emissiveIntensity: .42, metalness: .85, roughness: .22, envMapIntensity: 1.3 }),
  gem: new THREE.MeshPhysicalMaterial({ color: C.carn, roughness: .15, clearcoat: 1 }),
};
const sprite = (map, color = '#fff', add = false) => new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
const plane = (map, w, h, opts = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, ...opts }));

// fur shells: the same surface pushed out along its normals, fibres thinning towards the tips; the face is left clear
function shellMat(i, n, len, faceCut) {
  const m = new THREE.MeshStandardMaterial({ color: C.fur.clone().multiplyScalar(.74 + .3 * i / n), roughness: 1, alphaMap: FUR, alphaTest: .1 + .78 * i / n });
  m.onBeforeCompile = sh => {
    sh.uniforms.uOff = { value: len * i / n };
    sh.vertexShader = 'uniform float uOff;\nvarying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(objectNormal) * uOff;\nvObj = position;');
    if (faceCut) sh.fragmentShader = 'varying vec3 vObj;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>',
      'if (vObj.z > 0.24 && length((vObj.xy - vec2(0.0, -0.05)) * vec2(1.0, 1.12)) < 0.42) discard;\n#include <alphatest_fragment>');
  };
  m.customProgramCacheKey = () => `ka-fur-${i}-${faceCut ? 1 : 0}`;
  return m;
}
const SHELLS = 11, SHELL_MATS = [false, true].map(cut => Array.from({ length: SHELLS }, (_, i) => shellMat(i + 1, SHELLS, .055, cut)));
const shells = [];
function furry(mesh, faceCut = false) {
  mesh.material = M.fur;
  for (const m of SHELL_MATS[faceCut ? 1 : 0]) { const s = new THREE.Mesh(mesh.geometry, m); mesh.add(s); shells.push(s); }
  return mesh;
}
const lathe = (pts, seg = 64, phiStart = 0, phiLen = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, phiStart, phiLen);
const tube = (pts, r = .009) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 24, r, 8);

// ── the model ──────────────────────────────────────────────────────────────────────────────────────────────────────
function build() {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head);
  const P = {};
  // feet and body
  for (const s of [-1, 1]) { const f = furry(new THREE.Mesh(new THREE.SphereGeometry(.2, 32, 20))); f.scale.set(1.05, .6, 1.25); f.position.set(s * .27, .1, .5); body.add(f); P['foot' + s] = f; }
  P.torso = furry(new THREE.Mesh(lathe([[0, .12], [.44, .13], [.6, .24], [.65, .44], [.63, .68], [.57, .9], [.45, 1.08], [.3, 1.2], [0, 1.26]])));
  body.add(P.torso);
  // kilt, belt, apron, tassel
  const kilt = new THREE.Mesh(lathe([[.648, .68], [.665, .52], [.7, .34], [.745, .17], [.705, .145]]), M.kilt); body.add(kilt);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(.66, .655, .075, 64, 1, true), M.gold); belt.position.y = .69; body.add(belt);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(.25, .5, 1, 6), M.apron); apron.position.set(0, .44, .735); apron.rotation.x = -.13; body.add(apron);
  const tassel = new THREE.Group(); tassel.position.set(0, .17, .77);
  tassel.add(new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .05, 16), M.gold));
  const fr = new THREE.Mesh(new THREE.ConeGeometry(.055, .1, 16, 1, true), M.gold); fr.position.y = -.07; fr.rotation.x = Math.PI; tassel.add(fr); body.add(tassel);
  // broad collar and the RA cartouche
  // the collar drapes over the shoulders and follows the body instead of standing out like a shelf
  const collar = new THREE.Mesh(lathe([[.31, 1.23], [.47, 1.15], [.59, 1.05], [.655, .965], [.64, .942]], 72), M.collar); body.add(collar);
  const cart = new THREE.Group(); cart.position.set(0, .93, .69); cart.rotation.x = -.22; body.add(cart);
  const cs = new THREE.Shape(); cs.moveTo(-.065, -.1); cs.lineTo(.065, -.1); cs.quadraticCurveTo(.09, -.1, .09, -.07); cs.lineTo(.09, .07); cs.quadraticCurveTo(.09, .1, .065, .1); cs.lineTo(-.065, .1); cs.quadraticCurveTo(-.09, .1, -.09, .07); cs.lineTo(-.09, -.07); cs.quadraticCurveTo(-.09, -.1, -.065, -.1);
  const cg = new THREE.ExtrudeGeometry(cs, { depth: .022, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 3, curveSegments: 10 });
  cart.add(new THREE.Mesh(cg, M.gold));
  const face = plane(CARTOUCHE, .16, .2, {}); face.material = M.cartouche; face.material.transparent = false; face.position.z = .032; cart.add(face);
  // arms: pivots at the shoulders, aimed at a hand target each frame
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(s * .48, .98, .22); body.add(pivot);
    const arm = furry(new THREE.Mesh(new THREE.CapsuleGeometry(.12, .34, 8, 24))); arm.position.y = -.23; pivot.add(arm);
    const hand = furry(new THREE.Mesh(new THREE.SphereGeometry(.135, 28, 20))); hand.position.y = -.5; hand.scale.set(1, .9, 1); pivot.add(hand);
    for (const [y, r] of [[-.09, .128], [-.4, .124]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .07, 40, 1, true), M.cuff); c.position.y = y; pivot.add(c); }
    P['arm' + s] = pivot;
  }
  // the orb: clear glass, a lapis backdrop just behind the ankh (it also hides the apron, which passes through the orb),
  // the golden ankh — the key of life — and a warm light inside
  const orb = new THREE.Group(); orb.position.set(0, .6, .74); body.add(orb);
  P.orbGlass = new THREE.Mesh(new THREE.SphereGeometry(.2, 48, 32), M.orb); orb.add(P.orbGlass);
  const core = new THREE.Mesh(new THREE.CircleGeometry(.192, 64), M.core); core.position.z = .005; orb.add(core);
  // the ankh in its classic proportions: a teardrop loop, a crossbar with flared ends, a shaft that widens at the foot
  const ak = new THREE.Shape();
  ak.moveTo(-.025, -.15); ak.lineTo(.025, -.15); ak.lineTo(.017, -.016); ak.lineTo(.085, -.022); ak.lineTo(.085, .034); ak.lineTo(.017, .026);
  ak.bezierCurveTo(.068, .06, .07, .172, 0, .172); ak.bezierCurveTo(-.07, .172, -.068, .06, -.017, .026);
  ak.lineTo(-.085, .034); ak.lineTo(-.085, -.022); ak.lineTo(-.017, -.016); ak.closePath();
  const hole = new THREE.Path(); hole.moveTo(0, .046); hole.bezierCurveTo(.042, .07, .044, .148, 0, .148); hole.bezierCurveTo(-.044, .148, -.042, .07, 0, .046); ak.holes.push(hole);
  const ankh = new THREE.Mesh(new THREE.ExtrudeGeometry(ak, { depth: .026, bevelEnabled: true, bevelSize: .005, bevelThickness: .006, bevelSegments: 3, curveSegments: 24 }), M.ankh);
  ankh.geometry.center(); ankh.scale.setScalar(.92); ankh.position.z = .065; orb.add(ankh); P.ankh = ankh;
  P.orbGlow = sprite(GLOW, '#FFE2A8'); P.orbGlow.scale.setScalar(.62); orb.add(P.orbGlow);
  P.orbLight = new THREE.PointLight('#FFD58A', .9, 1.6, 2); orb.add(P.orbLight);
  P.orb = orb;
  // head: fur, the face, eyes, blush, mouth
  head.position.set(0, 1.6, 0);
  const skull = furry(new THREE.Mesh(new THREE.SphereGeometry(.6, 56, 40)), true); skull.scale.set(1.05, .93, .96); head.add(skull);
  const facePlate = new THREE.Mesh(new THREE.SphereGeometry(.5, 48, 32), M.face); facePlate.scale.set(.76, .64, .34); facePlate.position.set(0, -.04, .405); head.add(facePlate);
  P.eyes = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(.054, 28, 20), M.eye); e.position.set(s * .158, .02, .565); e.scale.set(1, 1.08, .62); head.add(e); return e; });
  P.happyEyes = [-1, 1].map(s => { const e = new THREE.Mesh(tube([[-.05, -.012, 0], [0, .03, .012], [.05, -.012, 0]], .012), M.eye); e.position.set(s * .158, .015, .575); head.add(e); return e; });
  P.sleepEyes = [-1, 1].map(s => { const e = new THREE.Mesh(tube([[-.05, .01, 0], [0, -.022, .012], [.05, .01, 0]], .01), M.eye); e.position.set(s * .158, .01, .575); head.add(e); return e; });
  P.wink = new THREE.Mesh(tube([[-.05, .0, 0], [0, -.018, .012], [.05, .0, 0]], .011), M.eye); P.wink.position.set(.158, .015, .575); head.add(P.wink);
  P.blush = [-1, 1].map(s => { const b = plane(BLUSH, .17, .11); b.position.set(s * .27, -.11, .535); b.rotation.y = s * .42; head.add(b); return b; });
  P.smile = new THREE.Mesh(tube([[-.065, .016, 0], [0, -.018, .014], [.065, .016, 0]], .0095), M.mouth); P.smile.position.set(0, -.13, .575); head.add(P.smile);
  const om = new THREE.Group(); om.position.set(0, -.135, .578); head.add(om);
  const mShape = new THREE.Shape(); mShape.moveTo(-.07, .02); mShape.quadraticCurveTo(0, .03, .07, .02); mShape.quadraticCurveTo(.06, -.07, 0, -.075); mShape.quadraticCurveTo(-.06, -.07, -.07, .02);
  om.add(new THREE.Mesh(new THREE.ShapeGeometry(mShape, 16), M.mouth));
  const tongue = new THREE.Mesh(new THREE.CircleGeometry(.035, 20), M.tongue); tongue.scale.set(1, .6, 1); tongue.position.set(0, -.045, .002); om.add(tongue);
  P.openMouth = om;
  P.oMouth = new THREE.Mesh(new THREE.TorusGeometry(.03, .012, 10, 28), M.mouth); P.oMouth.position.set(0, -.14, .578); P.oMouth.scale.set(1, 1.25, 1); head.add(P.oMouth);
  P.wobble = new THREE.Mesh(tube([[-.06, 0, 0], [-.03, .012, .008], [0, -.006, .012], [.03, .012, .008], [.06, 0, 0]], .009), M.mouth); P.wobble.position.set(0, -.13, .575); head.add(P.wobble);
  // sad: a small frown and big glossy puppy eyes (the empty cart: "Ra is a little sad")
  P.frown = new THREE.Mesh(tube([[-.05, -.014, 0], [0, .012, .013], [.05, -.014, 0]], .0095), M.mouth); P.frown.position.set(0, -.145, .575); head.add(P.frown);
  P.shine = [-1, 1].map(s => { const g = new THREE.Mesh(new THREE.SphereGeometry(.016, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' })); g.position.set(s * .158 + .02, .05, .6); head.add(g); return g; });
  // nemes: striped crown, flaring side panels open at the face, gold brow band, lappets and the cobra
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.665, 56, 24, 0, Math.PI * 2, 0, 1.08), M.nemes); dome.position.y = .02; dome.scale.set(1.06, .98, 1.02); head.add(dome);
  const flaps = new THREE.Mesh(lathe([[.6, .34], [.7, .22], [.78, .02], [.83, -.2], [.86, -.38], [.83, -.44]], 64, .95, Math.PI * 2 - 1.9), M.nemes); head.add(flaps);
  const brow = new THREE.Mesh(new THREE.TorusGeometry(.613, .032, 12, 72), M.gold); brow.rotation.x = Math.PI / 2; brow.position.y = .335; brow.scale.set(1.05, 1.0, 1); head.add(brow);
  for (const s of [-1, 1]) {
    const lap = new THREE.Mesh(new THREE.BoxGeometry(.2, .5, .045, 1, 8, 1), M.nemes); lap.position.set(s * .5, -.62, .3); lap.rotation.set(-.12, s * -.35, s * .08); head.add(lap);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(.21, .04, .05), M.gold); tip.position.set(s * .5, -.88, .33); tip.rotation.copy(lap.rotation); head.add(tip);
  }
  const cobra = new THREE.Group(); cobra.position.set(0, .37, .655); head.add(cobra);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(.07, 24, 16), M.gold); hood.scale.set(.85, 1.25, .35); hood.position.y = .06; cobra.add(hood);
  const chead = new THREE.Mesh(new THREE.SphereGeometry(.033, 16, 12), M.gold); chead.scale.set(1, .8, 1.3); chead.position.set(0, .15, .03); cobra.add(chead);
  const gem = new THREE.Mesh(new THREE.SphereGeometry(.018, 12, 10), M.gem); gem.position.set(0, .06, .026); cobra.add(gem);
  const coil = new THREE.Mesh(tube([[0, -.03, -.02], [.04, .0, .0], [-.02, .02, .02], [0, .06, .01]], .014), M.gold); cobra.add(coil);
  // occasion outfits (events.js picks today's; outfit() below shows one): a Santa hat on the crown, a scarf in a country's
  // flag colours around the neck, a gold crescent and star by the head for Eid
  const red = new THREE.MeshStandardMaterial({ color: '#C8102E', roughness: .8 }), fur = new THREE.MeshStandardMaterial({ color: '#F7F4EE', roughness: 1 });
  P.santa = new THREE.Group(); P.santa.visible = false; head.add(P.santa);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(.53, .09, 18, 72), fur); brim.rotation.x = Math.PI / 2; brim.position.y = .47; brim.scale.set(1.04, 1.02, 1); P.santa.add(brim);
  // short and flopped to one side like a real Santa hat, so the tip and pompom stay inside every frame
  const hatPivot = new THREE.Group(); hatPivot.position.y = .47; hatPivot.rotation.set(-.12, 0, -.95); P.santa.add(hatPivot);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.5, .6, 48, 1, true), red); cone.position.y = .3; hatPivot.add(cone);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(.11, 24, 16), fur); pom.position.y = .62; hatPivot.add(pom);
  P.scarfTex = new THREE.CanvasTexture(document.createElement('canvas')); P.scarfTex.colorSpace = THREE.SRGBColorSpace;
  const scarfMat = new THREE.MeshStandardMaterial({ map: P.scarfTex, roughness: .9 });
  P.scarf = new THREE.Group(); P.scarf.visible = false; body.add(P.scarf);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.4, .095, 20, 72), scarfMat); ring.rotation.x = Math.PI / 2; ring.position.y = 1.2; P.scarf.add(ring);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(.17, .5, .05, 1, 6, 1), scarfMat); tail.position.set(-.24, .98, .5); tail.rotation.set(-.32, .25, .12); P.scarf.add(tail);
  P.crescent = new THREE.Group(); P.crescent.visible = false; P.crescent.position.set(.62, .92, .12); head.add(P.crescent);
  const moon = new THREE.Shape(); moon.absarc(0, 0, .2, 0, Math.PI * 2, false);
  const bite = new THREE.Path(); bite.absarc(.085, .05, .17, 0, Math.PI * 2, true); moon.holes.push(bite);
  const goldBright = new THREE.MeshStandardMaterial({ color: '#E9C46A', metalness: .85, roughness: .25, emissive: '#6b4a10', emissiveIntensity: .35 });
  const crescent = new THREE.Mesh(new THREE.ExtrudeGeometry(moon, { depth: .04, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 2, curveSegments: 32 }), goldBright);
  crescent.rotation.z = -.5; P.crescent.add(crescent);
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .035 : .08, a = i / 10 * Math.PI * 2 + Math.PI / 2; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const starM = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: .02, bevelEnabled: false }), goldBright); starM.position.set(.17, .14, 0); P.crescent.add(starM);
  // effects: sparkles, thought dots, Zzz, a sweat drop, the ground shadow and a soft lime halo (the site's accent)
  P.sparks = Array.from({ length: 7 }, () => { const s = sprite(STAR, '#FFE7B0'); s.scale.setScalar(.2); root.add(s); return s; });
  P.dots = [0, 1, 2].map(i => { const d = new THREE.Mesh(new THREE.SphereGeometry(.035 + i * .012, 12, 10), new THREE.MeshBasicMaterial({ color: '#F2F0EA', transparent: true })); d.position.set(.62 + i * .13, 2.12 + i * .13, .2); root.add(d); return d; });
  P.zz = [0, 1, 2].map(() => { const z = sprite(ZED, '#F2F0EA', false); z.scale.setScalar(.2); root.add(z); return z; });
  P.drop = sprite(DROP, '#fff', false); P.drop.scale.set(.09, .12, 1); root.add(P.drop);
  P.shadow = plane(SHADOW, 1.9, .9); P.shadow.rotation.x = -Math.PI / 2; P.shadow.position.y = .005; root.add(P.shadow);
  P.halo = sprite(LIME_GLOW, '#fff'); P.halo.scale.setScalar(3.1); P.halo.position.set(0, 1.25, -.9); root.add(P.halo);
  Object.assign(P, { root, body, head, skull, facePlate, kilt, apron, tassel });
  return P;
}

// ── poses ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const HOLD = { l: V(-.25, .6, .66), r: V(.25, .6, .66) };   // cradles the orb from the sides, clear of the ankh
const DOWN = new THREE.Vector3(0, -1, 0);
const tmp = new THREE.Vector3(), q = new THREE.Quaternion();
const ease = (a, b, k) => a + (b - a) * k;
function aim(pivot, target, len = .5) { tmp.copy(target).sub(pivot.position); const d = tmp.length(); tmp.normalize(); q.setFromUnitVectors(DOWN, tmp); pivot.quaternion.copy(q); pivot.scale.y = Math.min(1.15, Math.max(.8, d / len)); }
const FUN = ['toss', 'look', 'wink', 'yawn', 'dance', 'hop', 'spin'];

class Ra {
  constructor(el) {
    this.el = el; this.canvas = document.createElement('canvas'); this.canvas.className = 'ka-3d'; this.ctx = this.canvas.getContext('2d');
    el.append(this.canvas); el.classList.add('ka-live');
    this.t0 = performance.now() / 1000; this.mood = ''; this.since = 0; this.blinkAt = 2 + Math.random() * 3; this.funAt = 8 + Math.random() * 8; this.fun = ''; this.funT = 0;
    this.s = { hl: HOLD.l.clone(), hr: HOLD.r.clone(), lookX: 0, lookY: 0, tilt: 0, lean: 0, jump: 0, squash: 1, spin: 0, orbY: 0, turn: 0, ankh: 0 };
    this.visible = true; this.dirty = true;
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '80px' }); this.io.observe(el);
    el.addEventListener('pointerenter', () => { if ((this.mood || 'idle') === 'idle') this.play('wave', 1400); });
    el.addEventListener('click', () => this.play('giggle', 1100));
  }
  play(mood, hold) { this.el.dataset.mood = mood; if (hold) { clearTimeout(this.tm); this.tm = setTimeout(() => { if (this.el.dataset.mood === mood) this.el.dataset.mood = 'idle'; }, hold); } }
  get px() { const r = this.el.getBoundingClientRect(); return { w: r.width, h: r.height, r }; }
  // every frame: read the mood and the page around this Ra, ease towards the pose, then apply it to the shared model
  pose(P, now) {
    const t = now / 1000 - this.t0, mood = this.el.dataset.mood || 'idle';
    if (mood !== this.mood) { this.mood = mood; this.since = t; }
    const m = t - this.since, s = this.s, k = Math.min(1, reduce ? 1 : .16);
    const walking = !!this.el.closest('.walking'), dir = +(getComputedStyle(this.el.closest('.kp-ka') || this.el).getPropertyValue('--dir') || 1) || 1;
    // the little life of an idle Ra
    let fun = '';
    if (mood === 'idle' && !walking && !reduce) {
      if (!this.fun && t > this.funAt) { this.fun = FUN[Math.random() * FUN.length | 0]; this.funT = t; }
      if (this.fun) { fun = this.fun; if (t - this.funT > 2.6) { this.fun = ''; this.funAt = t + 9 + Math.random() * 9; } }
    } else this.fun = '';
    const f = t - this.funT;
    // hands
    let hl = HOLD.l, hr = HOLD.r;
    if (mood === 'wave' || mood === 'point') hr = mood === 'wave' ? V(.62 + Math.sin(t * 13) * .1, 1.55, .25) : V(1.0, 1.02, .38);
    if (mood === 'happy' || mood === 'celebrate') { hl = V(-.66, 1.45, .35); hr = V(.66, 1.45, .35); }
    if (mood === 'oops') { hl = V(-.72, .82, .45); hr = V(.72, .82, .45); }
    if (mood === 'sad') { hl = V(-.2, .5, .7); hr = V(.2, .5, .7); }   // the orb held low, close to the chest
    if (mood === 'think') hr = V(.16, 1.28, .62);
    if (fun === 'yawn' && f < 1.8) { hl = V(-.5, 1.7, .1); hr = V(.5, 1.7, .1); }
    if (fun === 'dance') { const d = Math.sin(f * 7); hl = V(-.55, .9 + d * .2, .45); hr = V(.55, .9 - d * .2, .45); }
    if (walking) { const sw = Math.sin(t * 17.5) * .18; hl = V(-.62, .62, .25 + sw); hr = V(.62, .62, .25 - sw); }
    s.hl.lerp(hl, k * 1.3); s.hr.lerp(hr, k * 1.3);
    // look: towards the pointer, or where the mood says
    let lx = Ra.ptr ? Ra.ptr.x : 0, ly = Ra.ptr ? Ra.ptr.y : 0;
    if (Ra.ptr) { const { r } = this.px; const dx = Ra.ptr.cx - (r.left + r.width / 2), dy = Ra.ptr.cy - (r.top + r.height * .35), d = Math.hypot(dx, dy) || 1; lx = Math.max(-1, Math.min(1, dx / 420)); ly = Math.max(-1, Math.min(1, dy / 420)); void d; }
    if (mood === 'think') { lx = .5; ly = -.6; }
    if (mood === 'sleep') { lx = 0; ly = .5; }
    if (mood === 'sad') { lx = Math.sin(t * .7) * .08; ly = -.3; }   // looks up at the customer, pleading
    if (fun === 'look') { lx = Math.sin(f * 2.6) * .9; ly = -.1; }
    if (fun === 'toss') { ly = -Math.max(0, Math.sin(Math.min(1, f / 1.2) * Math.PI)) * .9; lx = 0; }
    if (walking) { lx = dir * .7; ly = 0; }
    s.lookX = ease(s.lookX, lx, k); s.lookY = ease(s.lookY, ly, k);
    // body motion
    const breathe = reduce ? 0 : Math.sin(t * 1.75);
    let jump = 0, squash = 1 + breathe * .012, tilt = 0, lean = 0, spin = 0;
    if (mood === 'happy') { const p = Math.min(1, m / .7); jump = Math.sin(p * Math.PI) * .22; squash = 1 + (p < .15 ? -.08 : p > .9 ? -.05 : .04); }
    if (mood === 'celebrate') { const p = Math.min(1, m / 1.1); jump = Math.sin(p * Math.PI) * .3; spin = p * Math.PI * 2; squash = p < .1 || p > .92 ? .9 : 1.05; }
    if (mood === 'giggle') { squash = 1 + Math.sin(m * 26) * .05 * Math.max(0, 1 - m); tilt = Math.sin(m * 18) * .08 * Math.max(0, 1 - m); }
    if (mood === 'wow') { lean = -.12; jump = m < .35 ? Math.sin(m / .35 * Math.PI) * .1 : 0; }
    if (mood === 'oops') tilt = -.16;
    if (mood === 'sad') { tilt = .17 + Math.sin(t * 1.3) * .02; lean = .05; squash = 1 - Math.max(0, Math.sin(t * 1.6)) * .035; }   // a slow little sigh
    if (mood === 'think') tilt = .12;
    if (mood === 'sleep') { tilt = .18 + Math.sin(t * 1.1) * .03; squash = 1 + Math.sin(t * 1.1) * .03; }
    if (mood === 'talk') tilt = Math.sin(t * 5) * .04;
    if (fun === 'hop') { const p = Math.min(1, f / .6); jump = Math.sin(p * Math.PI) * .18; }
    if (fun === 'spin') spin = Math.min(1, f / 1.4) * Math.PI * 2;
    if (fun === 'dance') { tilt = Math.sin(f * 7) * .12; jump = Math.abs(Math.sin(f * 7)) * .05; }
    if (fun === 'wink') tilt = .1;
    if (walking) { jump = Math.abs(Math.sin(t * 17.5)) * .06; tilt = Math.sin(t * 17.5) * .05; }
    s.jump = ease(s.jump, jump, reduce ? 1 : .35); s.squash = ease(s.squash, squash, .3); s.tilt = ease(s.tilt, tilt, k); s.lean = ease(s.lean, lean, k);
    s.spin = spin ? spin : ease(s.spin % (Math.PI * 2), 0, .2);
    s.turn = ease(s.turn, walking ? dir * .55 : 0, k);
    // apply
    P.root.position.y = s.jump; P.root.rotation.y = s.spin + s.turn;
    P.body.scale.set(1 / Math.sqrt(s.squash), s.squash, 1 / Math.sqrt(s.squash)); P.body.rotation.x = s.lean;
    P.head.rotation.set(s.lookY * .22 + (mood === 'sleep' ? .25 : 0), s.lookX * .42, -s.tilt * 1.2);
    aim(P.arm1, s.hr); aim(P['arm-1'], s.hl);
    // orb: floats on its own when a hand is busy, flies when tossed, spins and glows
    const tossY = fun === 'toss' ? Math.max(0, Math.sin(Math.min(1, f / 1.2) * Math.PI)) * .95 : 0;
    const free = mood === 'wave' || mood === 'point' || mood === 'happy' || mood === 'celebrate' || mood === 'oops' || mood === 'think' || walking || fun === 'yawn' || fun === 'dance';
    s.orbY = ease(s.orbY, tossY + (free ? .1 + Math.sin(t * 2.2) * .04 : 0), .25);
    P.orb.position.set(0, .6 + s.orbY, .74 + (free ? .08 : 0));
    // the ankh always faces the customer with a gentle sway (a spinning ankh is a thin line half the time); while Ra
    // thinks it sways faster, like a glint
    s.ankh = ease(s.ankh, reduce ? 0 : mood === 'think' ? Math.sin(t * 4) * .5 : Math.sin(t * .9) * .3, .2);
    P.ankh.rotation.y = s.ankh;
    const glow = mood === 'think' ? 1 + Math.sin(t * 6) * .35 : mood === 'wow' || mood === 'celebrate' ? 1.4 : .85 + Math.sin(t * 2) * .12;
    P.orbGlow.material.opacity = Math.min(1, glow * .8); P.orbGlow.scale.setScalar(.55 * glow); P.orbLight.intensity = .3 * glow;
    // face
    const blinkCycle = (t > this.blinkAt) ? (t - this.blinkAt) : -1;
    if (blinkCycle > .14) this.blinkAt = t + 2.2 + Math.random() * 3.5;
    const blink = blinkCycle >= 0 && blinkCycle < .14 ? .12 : 1;
    const happyEyes = mood === 'happy' || mood === 'wave' || mood === 'giggle' || mood === 'celebrate' || fun === 'dance';
    const sleepy = mood === 'sleep' || (fun === 'yawn' && f < 1.8);
    const sad = mood === 'sad';
    for (const e of P.eyes) { e.visible = !happyEyes && !sleepy; e.scale.y = 1.08 * (mood === 'wow' ? 1.3 : mood === 'oops' ? .7 : sad ? 1.28 : blink); e.scale.x = mood === 'wow' ? 1.25 : sad ? 1.2 : 1; e.position.x = Math.sign(e.position.x) * .158 + s.lookX * .018; e.position.y = .02 - s.lookY * .014; }
    P.eyes[1].visible = P.eyes[1].visible && !(fun === 'wink' && f > .3 && f < 1.4);
    P.wink.visible = fun === 'wink' && f > .3 && f < 1.4;
    P.happyEyes.forEach(e => { e.visible = happyEyes; }); P.sleepEyes.forEach(e => { e.visible = sleepy; });
    const talking = mood === 'talk', open = talking ? Math.max(.25, Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3))) : 0;
    P.smile.visible = !talking && !['wow', 'oops', 'happy', 'celebrate', 'giggle', 'sad'].includes(mood) && fun !== 'yawn';
    P.frown.visible = sad; P.shine.forEach(g => { g.visible = sad; });
    P.openMouth.visible = talking || mood === 'happy' || mood === 'celebrate' || mood === 'giggle';
    P.openMouth.scale.set(1, talking ? open : 1, 1);
    P.oMouth.visible = mood === 'wow' || (fun === 'yawn' && f < 1.8); P.oMouth.scale.setScalar(fun === 'yawn' ? 1.5 : 1);
    P.wobble.visible = mood === 'oops';
    P.blush.forEach(b => { b.material.opacity = happyEyes || mood === 'giggle' || sad ? 1 : .55; });
    // effects
    const sparkOn = mood === 'happy' || mood === 'celebrate' || mood === 'wow' || fun === 'spin';
    P.sparks.forEach((sp, i) => {
      const a = i / P.sparks.length * Math.PI * 2 + t * .8, life = (m * 1.3 + i * .17) % 1;
      sp.visible = sparkOn && m < 2.4; sp.position.set(Math.cos(a) * (.75 + life * .25), 1.2 + Math.sin(a) * .7 + life * .2, .5);
      sp.material.opacity = Math.sin(life * Math.PI); sp.scale.setScalar(.12 + Math.sin(life * Math.PI) * .14);
    });
    P.dots.forEach((d, i) => { d.visible = mood === 'think'; d.material.opacity = .35 + .65 * Math.max(0, Math.sin(t * 4 - i * .8)); });
    P.zz.forEach((z, i) => { const life = (t * .35 + i / 3) % 1; z.visible = mood === 'sleep'; z.position.set(.45 + life * .5, 2.0 + life * .55, .3); z.material.opacity = Math.sin(life * Math.PI); z.scale.setScalar(.12 + life * .14); });
    P.drop.visible = mood === 'oops' || sad;
    if (sad) { const k = (m % 3.2) / 3.2; P.drop.position.set(.17, 1.56 - k * .22, .66); P.drop.scale.set(.05, .065, 1); P.drop.material.opacity = Math.sin(Math.min(1, k * 1.4) * Math.PI); }   // one small tear
    else { P.drop.position.set(.5, 1.95 - (m % 1.2) * .15, .45); P.drop.scale.set(.09, .12, 1); P.drop.material.opacity = 1; }
    P.shadow.scale.setScalar(1 - s.jump * .9); P.shadow.material.opacity = .9 - s.jump * 1.2;
  }
}

// ── the shared renderer ────────────────────────────────────────────────────────────────────────────────────────────
let renderer, scene, cam, P;
const all = new Set();
const FULL = { pos: V(0, 1.3, 8.2), at: V(0, 1.12, 0), fov: 20 };
const BUST = { pos: V(0, 1.7, 4.8), at: V(0, 1.55, 0), fov: 19 };
// Ra dresses for the occasion (events.js): ev.ra = santa | flag | crescent; the scarf is painted in the flag's stripes
function outfit(ev) {
  if (!P) return;
  const look = ev?.ra || '';
  P.santa.visible = look === 'santa'; P.crescent.visible = look === 'crescent'; P.scarf.visible = look === 'flag' && !!ev.palette;
  if (P.scarf.visible) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'), f = ev.palette;
    const x0 = f.hoist ? c.width * .22 : 0;
    f.stripes.forEach((col, i) => { g.fillStyle = col; g.fillRect(x0, i * c.height / f.stripes.length, c.width - x0, Math.ceil(c.height / f.stripes.length)); });
    if (f.hoist) { g.fillStyle = f.hoist; g.fillRect(0, 0, x0, c.height); }
    P.scarfTex.image = c; P.scarfTex.needsUpdate = true;
  }
}
function init() {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: false });
  renderer.setPixelRatio(1); renderer.setSize(RES, RES, false); renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  renderer.setScissorTest(true);
  const key = new THREE.DirectionalLight('#FFF1DC', 2.4); key.position.set(2.6, 4.2, 5); scene.add(key);
  scene.add(new THREE.HemisphereLight('#FFF7EA', '#3A2E22', .55));
  const rim = new THREE.DirectionalLight('#E6F7C2', 1.6); rim.position.set(-3.5, 3.2, -4); scene.add(rim);
  const rim2 = new THREE.DirectionalLight('#FFE3B0', 1.1); rim2.position.set(3.5, 2.5, -3.5); scene.add(rim2);
  P = build(); scene.add(P.root);
  outfit(window.SEKHEM_EVENT); addEventListener('sekhem:event', e => outfit(e.detail));   // today's occasion, if any
  cam = new THREE.PerspectiveCamera(20, 1, .1, 50);
}
// a small Ra can ask to be shown head to toe (data-ka-full, e.g. the category header) instead of head-and-shoulders
function frameFor(k, w) { const big = w >= 96, full = big || k.el.dataset.kaFull != null; const f = full ? FULL : BUST; cam.fov = f.fov; cam.position.copy(f.pos); cam.lookAt(f.at); cam.updateProjectionMatrix(); return big; }

let last = 0, raf = 0;
function loop(now) {
  raf = requestAnimationFrame(loop);
  if (document.hidden || now - last < (small ? 40 : 33)) return;
  last = now;
  const dpr = Math.min(2, devicePixelRatio || 1);
  for (const k of all) {
    if (!k.el.isConnected) { all.delete(k); k.io.disconnect(); continue; }
    if (!k.visible) continue;
    const { w } = k.px; if (!w) continue;
    const px = Math.min(RES, Math.round(w * dpr));
    if (k.canvas.width !== px) { k.canvas.width = k.canvas.height = px; }
    const big = frameFor(k, w);
    shells.forEach(s => { s.visible = big && !small; });
    P.orbGlass.material = big ? M.orb : M.orbLite;
    P.halo.visible = big;
    k.pose(P, now);
    renderer.setViewport(0, 0, px, px); renderer.setScissor(0, 0, px, px);
    renderer.render(scene, cam);
    k.ctx.clearRect(0, 0, px, px);
    k.ctx.drawImage(renderer.domElement, 0, RES - px, px, px, 0, 0, px, px);
    if (!k.shown) { k.shown = true; k.el.classList.add('ka-ready'); }
  }
}

export function attach(el) {
  if (!renderer) { init(); addEventListener('pointermove', e => { Ra.ptr = { cx: e.clientX, cy: e.clientY }; }, { passive: true }); }
  const k = new Ra(el); all.add(k);
  if (!raf) raf = requestAnimationFrame(loop);
  return k;
}
export const supported = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };
