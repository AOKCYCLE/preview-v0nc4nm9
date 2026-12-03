// The phone configurator's live 3D phone (three.js), built from the studio that renders the shop's phone photos
// (tools/media/phones/render/studio.html): the same body, camera plate, lenses and GILTRO engraving, made for every
// model (iPhone 18 Pro / Pro Max camera plate, the Duo's camera bar, the S26 Ultra's lens rings, the Fold's camera
// island and hinge) and for every choice — a GILTRO design's real back, or a back style (classic inset, crown, chevron,
// columns, full engraving) in engraved metal, a panel of metal, carbon, forged carbon, suede or leather, an emblem in
// relief or on a coin or shield medallion, a nameplate and the customer's own engraving. Every texture except the
// designs and the tiger is drawn here. renderStill() makes the curated builds' studio photos (dark studio, light band,
// mirror floor), with the same phone.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const WM = 'M122 36A28 28 0 0 0 94 8H36A28 28 0 0 0 8 36V64A28 28 0 0 0 36 92H94A28 28 0 0 0 122 64V54H74M168 0V100M220 0V92H320'
  + 'M328 8H438M383 8V100M470 100V8H548A26 26 0 0 1 548 60H470M534 60H548A26 26 0 0 1 574 86V100'
  + 'M689 8H702A28 28 0 0 1 730 36V64A28 28 0 0 1 702 92H644A28 28 0 0 1 616 64V36A28 28 0 0 1 644 8H657M673 -2V44';
const cache = new Map();
const memo = (k, f) => (cache.has(k) ? cache.get(k) : (cache.set(k, f()), cache.get(k)));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c, srgb = true, rep = false) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const rr = (w, h, r, x0 = 0, y0 = 0) => { const s = new THREE.Shape(), x = x0 - w / 2, y = y0 - h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const planarUV = (geo, w, h) => { const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + w / 2) / w; uv[i * 2 + 1] = (p.getY(i) + h / 2) / h; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo; };
const rnd = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const fr = v => v - Math.floor(v);

// textures from files: loaded once; stills wait for them (ready())
const loader = new THREE.TextureLoader(), pending = new Set();
const loaded = url => memo('img:' + url, () => { let done; const p = new Promise(r => (done = r)); pending.add(p);
  const t = loader.load(url, () => { pending.delete(p); done(); }, undefined, () => { pending.delete(p); done(); }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
const ready = () => Promise.all([...pending]);

// a height map (grey canvas) → a normal map
function normalOf(hc, strength = 2) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data, out = canvas(w, h), ctx = out.getContext('2d');
  const img = ctx.createImageData(w, h), d = img.data, H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x - 1, y) - H(x + 1, y)) * strength, dy = (H(x, y - 1) - H(x, y + 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (dx / l * .5 + .5) * 255; d[i + 1] = (-dy / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); return out;
}
// a soft copy of a canvas's alpha as a grey height (box blur, three passes ≈ gaussian; the same in every browser)
function softHeight(src, size, radii) {
  const c = canvas(size, size), x = c.getContext('2d'); x.drawImage(src, 0, 0, size, size);
  const a = x.getImageData(0, 0, size, size).data, n = size * size, base = new Float32Array(n), acc = new Float32Array(n);
  for (let i = 0; i < n; i++) base[i] = a[i * 4 + 3] / 255;
  const blur = (f, r) => { const t = new Float32Array(n), o = new Float32Array(n);
    for (let pass = 0; pass < 3; pass++) { const s = pass ? o : f;
      for (let y = 0; y < size; y++) { let sum = 0; for (let k = -r; k <= r; k++) sum += s[y * size + Math.min(size - 1, Math.max(0, k))];
        for (let xx = 0; xx < size; xx++) { t[y * size + xx] = sum / (2 * r + 1); sum += s[y * size + Math.min(size - 1, xx + r + 1)] - s[y * size + Math.max(0, xx - r)]; } }
      for (let xx = 0; xx < size; xx++) { let sum = 0; for (let k = -r; k <= r; k++) sum += t[Math.min(size - 1, Math.max(0, k)) * size + xx];
        for (let y = 0; y < size; y++) { o[y * size + xx] = sum / (2 * r + 1); sum += t[Math.min(size - 1, y + r + 1) * size + xx] - t[Math.max(0, y - r) * size + xx]; } } }
    return o; };
  for (const [r, wgt] of radii) { const b = blur(base, r); for (let i = 0; i < n; i++) acc[i] += b[i] * wgt; }
  const img = x.createImageData(size, size), d = img.data;
  for (let i = 0; i < n; i++) { const v = Math.min(255, acc[i] * 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  x.putImageData(img, 0, 0); return c;
}

// ── engraved patterns (height maps): k = pixels per millimetre ─────────────────────────────────────────────────────
function patternCanvas(id, w, h, k) {
  return memo(`pat:${id}:${w}:${h}:${k.toFixed(2)}`, () => {
    const c = canvas(w, h), x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); x.lineCap = 'round'; x.lineJoin = 'round';
    const field = f => { const img = x.getImageData(0, 0, w, h), d = img.data;
      for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) { const v = Math.max(0, Math.min(1, f(px / k, py / k))) * 255, i = (py * w + px) * 4; d[i] = d[i + 1] = d[i + 2] = v; }
      x.putImageData(img, 0, 0); };
    const old = k / 7.3;   // the first patterns were drawn for a 512-pixel panel (≈ 7.3 px/mm)
    if (id === 'knurl') { const p = 1.6; field((X, Y) => { const u = (X + Y) / p / 1.4142, v = (X - Y) / p / 1.4142; return 1 - 2 * Math.max(Math.abs(fr(u) - .5), Math.abs(fr(v) - .5)); }); }
    else if (id === 'clous') { const p = 1.3; field((X, Y) => 1 - 2 * Math.max(Math.abs(fr(X / p) - .5), Math.abs(fr(Y / p) - .5))); }
    else if (id === 'hex') { const a = 1.5;
      field((X, Y) => { const q = (Math.sqrt(3) / 3 * X - Y / 3) / a, r = (2 / 3 * Y) / a; let rx = Math.round(q), rz = Math.round(r), ry = Math.round(-q - r);
        const dx = Math.abs(rx - q), dy = Math.abs(ry + q + r), dz = Math.abs(rz - r); if (dx > dy && dx > dz) rx = -ry - rz; else if (dz > dy) rz = -rx - ry;
        const cx = a * Math.sqrt(3) * (rx + rz / 2), cy = a * 1.5 * rz, px = Math.abs(X - cx), py = Math.abs(Y - cy);
        const d = Math.max(px, px * .5 + py * .866) / (a * .866); return d > .86 ? .12 : .82 - .22 * d * d; }); }
    else if (id === 'ribs') { const p = 2.4; field(X => { const t = Math.abs(fr(X / p) - .5) * 2; return t > .84 ? .15 + (1 - t) * 2 : .78 + .08 * Math.cos(t * 2.2); }); }
    else if (id === 'guilloche') { const p = .85, q = 7; field((X, Y) => .5 + .5 * Math.sin(2 * Math.PI * (Y / p + .9 * Math.sin(2 * Math.PI * X / q) + .25 * Math.sin(2 * Math.PI * X / (q * .37))))); }
    else if (id === 'deco') { const a = 8, s = a * .5, R = a * .62, ring = R / 5.2;
      field((X, Y) => { const j0 = Math.floor(Y / s);
        for (let j = j0 + 2; j >= j0 - 1; j--) { const off = (j & 1) ? a / 2 : 0, i0 = Math.round((X - off) / a);
          for (const i of [i0, i0 - 1, i0 + 1]) { const cx = i * a + off, cy = j * s, d = Math.hypot(X - cx, Y - cy); if (d < R && Y <= cy + .02) {
            return d > R - ring * .35 ? .1 : .55 + .35 * Math.cos(2 * Math.PI * d / ring); } } }
        return .5; }); }
    else if (id === 'greek') { const p = 6.4, u = p / 5; x.strokeStyle = '#d6d6d6'; x.lineWidth = u * .62 * k; x.lineCap = 'square'; x.lineJoin = 'miter';
      for (let gy = -1; gy < h / k / p + 1; gy++) for (let gx = -1; gx < w / k / p + 1; gx++) { const ox = gx * p + (gy & 1) * p / 2, oy = gy * p, P = (a, b) => [(ox + a * u) * k, (oy + b * u) * k];
        x.beginPath(); [[0, 4], [0, 0], [4, 0], [4, 3], [1.5, 3], [1.5, 1.5], [2.6, 1.5]].forEach(([a, b], i) => { const [px, py] = P(a, b); i ? x.lineTo(px, py) : x.moveTo(px, py); });
        const [l0, l1] = P(0, 4), [r0, r1] = P(5, 4); x.moveTo(l0, l1); x.lineTo(r0, r1); x.stroke(); } }
    else if (id === 'leaves') { const R = rnd(4242), L = 15 * k, Wd = 4.6 * k;
      const leaf = (cx, cy, ang, len, wid) => { x.save(); x.translate(cx, cy); x.rotate(ang);
        const g = x.createLinearGradient(0, -wid, 0, wid); g.addColorStop(0, '#5a5a5a'); g.addColorStop(.45, '#e4e4e4'); g.addColorStop(.55, '#d0d0d0'); g.addColorStop(1, '#585858');
        x.fillStyle = g; x.beginPath(); x.moveTo(-len / 2, 0); x.quadraticCurveTo(0, -wid * 1.3, len / 2, 0); x.quadraticCurveTo(0, wid * 1.3, -len / 2, 0); x.fill();
        x.strokeStyle = '#3a3a3a'; x.lineWidth = .32 * k; x.stroke(); x.lineWidth = .28 * k; x.beginPath(); x.moveTo(-len / 2, 0); x.lineTo(len / 2.2, 0); x.stroke();
        x.lineWidth = .18 * k; for (let t = -.36; t < .38; t += .09) { const bx = t * len; x.beginPath(); x.moveTo(bx, 0); x.lineTo(bx + len * .08, -wid * .72 * (1 - Math.abs(t) * 1.4)); x.moveTo(bx, 0); x.lineTo(bx + len * .08, wid * .72 * (1 - Math.abs(t) * 1.4)); x.stroke(); }
        x.restore(); };
      for (let gy = -1; gy < h / (L * .42) + 1; gy++) for (let gx = -1; gx < w / (Wd * 2.6) + 1; gx++) {
        const cx = gx * Wd * 2.6 + (gy & 1) * Wd * 1.3 + (R() - .5) * Wd, cy = gy * L * .42 + (R() - .5) * L * .15, side = (gx + gy) & 1 ? 1 : -1;
        leaf(cx, cy, -Math.PI / 2 + side * (.5 + R() * .25), L * (.8 + R() * .35), Wd * (.85 + R() * .3)); } }
    else if (id !== 'plain') { x.save(); x.scale(old, old); const W = w / old, H = h / old;
      if (id === 'rays') { x.strokeStyle = '#b8b8b8'; x.lineWidth = 3; for (let a = 0; a < 180; a++) { const t = a / 180 * Math.PI * 2; x.beginPath(); x.moveTo(W / 2, H * .18); x.lineTo(W / 2 + Math.cos(t) * 3000, H * .18 + Math.sin(t) * 3000); x.stroke(); } }
      if (id === 'waves') { x.strokeStyle = '#b4b4b4'; x.lineWidth = 4; for (let y0 = -20; y0 < H + 40; y0 += 16) { x.beginPath(); for (let px = 0; px <= W; px += 6) x.lineTo(px, y0 + Math.sin(px / 46 + y0 / 90) * 14); x.stroke(); } }
      if (id === 'tatami') { const s = 64; for (let gy = 0; gy < H / s; gy++) for (let gx = 0; gx < W / s; gx++) { x.strokeStyle = (gx + gy) % 2 ? '#b0b0b0' : '#5a5a5a'; x.lineWidth = 3;
        for (let q = 6; q < s; q += 10) { x.beginPath(); if ((gx + gy) % 2) { x.moveTo(gx * s + q, gy * s + 4); x.lineTo(gx * s + q, gy * s + s - 4); } else { x.moveTo(gx * s + 4, gy * s + q); x.lineTo(gx * s + s - 4, gy * s + q); } x.stroke(); } } }
      if (id === 'grid') { const s = 48; for (let gy = -1; gy < H / s * 2 + 2; gy++) for (let gx = -1; gx < W / s + 2; gx++) { const cx = gx * s + (gy % 2) * s / 2, cy = gy * s / 2;
        const g = x.createLinearGradient(cx, cy - s / 2, cx, cy + s / 2); g.addColorStop(0, '#d8d8d8'); g.addColorStop(1, '#505050');
        x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy - s / 2 + 3); x.lineTo(cx + s / 2 - 3, cy); x.lineTo(cx, cy + s / 2 - 3); x.lineTo(cx - s / 2 + 3, cy); x.fill(); } }
      if (id === 'lotus') { x.strokeStyle = '#b8b8b8'; x.lineWidth = 3; const s = 64; for (let gy = 0; gy < H / s * 1.6 + 2; gy++) for (let gx = -1; gx < W / s + 2; gx++) {
        const cx = gx * s + (gy % 2) * s / 2, cy = gy * s * .62; for (const sc of [1, .66, .34]) { x.beginPath(); x.moveTo(cx - s / 2 * sc, cy); x.quadraticCurveTo(cx, cy - s * .9 * sc, cx + s / 2 * sc, cy); x.stroke(); } } }
      x.restore(); }
    return c;
  });
}
const PAT_STRENGTH = { knurl: 5, clous: 5, hex: 4, ribs: 4, guilloche: 2.4, deco: 3, greek: 4, leaves: 3.4, waves: 4.5, rays: 4, tatami: 4, grid: 4, lotus: 4.5 };
const pattern = id => patternCanvas(id, 512, 1024, 7.3);   // a metal panel's own pattern

// real leather (2026-12-04): croc and python from the shop's own straight-on photographs (media/phones/builder/hide-*:
// albedo without colour, a normal map from the relief, roughness duller in the grooves; tools/hide_tex.py in the
// session's scratch tools), mirrored so they never seam, at their true size (a tile is about 60 × 96 mm)
const REAL = { croc: [60, 96.4], python: [60, 96.2] };
const lin = url => memo('lin:' + url, () => { let done; const p = new Promise(r => (done = r)); pending.add(p);
  const t = loader.load(url, () => { pending.delete(p); done(); }, undefined, () => { pending.delete(p); done(); }); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; });
const mirrorWrap = t => { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t; };
function realHide(id) {
  if (!REAL[id]) return null;
  return memo('real:' + id, () => ({ map: mirrorWrap(loaded(`media/phones/builder/hide-${id}.webp`)), normalMap: mirrorWrap(lin(`media/phones/builder/hide-${id}-n.webp`)),
    roughnessMap: mirrorWrap(lin(`media/phones/builder/hide-${id}-r.webp`)), mm: REAL[id] }));
}
const leatherMat = (id, hex) => { const r = realHide(id); if (!r) return null;
  return new THREE.MeshPhysicalMaterial({ color: hex, map: r.map, normalMap: r.normalMap, normalScale: new THREE.Vector2(1.1, 1.1), roughnessMap: r.roughnessMap, roughness: 1,
    metalness: 0, clearcoat: .22, clearcoatRoughness: .38, sheen: .25, sheenRoughness: .6, sheenColor: new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), .25) }); };
const scaleUV = (geo, sx, sy) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); uv.needsUpdate = true; return geo; };

// leather and carbon: albedo (grey, tinted by the material colour), height
function hide(id) {
  return memo('hide:' + id, () => {
    const W = 1024, H = 2048, a = canvas(W, H), h = canvas(W, H), ax = a.getContext('2d'), hx = h.getContext('2d'), R = rnd(id.length * 7919);
    ax.fillStyle = '#9a9a9a'; ax.fillRect(0, 0, W, H); hx.fillStyle = '#2a2a2a'; hx.fillRect(0, 0, W, H);
    const scale = (cx, cy, w2, h2, r) => {
      const g = hx.createRadialGradient(cx, cy - h2 * .2, 2, cx, cy, Math.max(w2, h2)); g.addColorStop(0, '#f2f2f2'); g.addColorStop(.75, '#a0a0a0'); g.addColorStop(1, '#3a3a3a');
      hx.fillStyle = g; hx.beginPath(); hx.roundRect(cx - w2, cy - h2, w2 * 2, h2 * 2, r); hx.fill();
      const v = 140 + R() * 60 | 0; ax.fillStyle = `rgb(${v},${v},${v})`; ax.beginPath(); ax.roundRect(cx - w2 + 2, cy - h2 + 2, w2 * 2 - 4, h2 * 2 - 4, r); ax.fill(); };
    if (id === 'croc') { let y = 0; while (y < H) { const rh = 90 + R() * 70; let x0 = -R() * 60; while (x0 < W) { const cw = 70 + R() * 80; scale(x0 + cw / 2, y + rh / 2, cw / 2 - 5, rh / 2 - 5, 18); x0 += cw; } y += rh; } }
    if (id === 'python') { const s = 54; for (let gy = 0; gy < H / s * 2 + 2; gy++) for (let gx = -1; gx < W / s + 2; gx++) { const cx = gx * s + (gy % 2) * s / 2, cy = gy * s / 2;
      const g = hx.createRadialGradient(cx, cy, 2, cx, cy, s / 2); g.addColorStop(0, '#e8e8e8'); g.addColorStop(1, '#303030'); hx.fillStyle = g;
      hx.beginPath(); hx.moveTo(cx, cy - s / 2 + 2); hx.lineTo(cx + s / 2 - 2, cy); hx.lineTo(cx, cy + s / 2 - 2); hx.lineTo(cx - s / 2 + 2, cy); hx.fill();
      const v = (gx * 7 + gy * 3) % 9 < 2 ? 70 : 150 + R() * 50 | 0; ax.fillStyle = `rgb(${v},${v},${v})`; ax.beginPath(); ax.moveTo(cx, cy - s / 2 + 4); ax.lineTo(cx + s / 2 - 4, cy); ax.lineTo(cx, cy + s / 2 - 4); ax.lineTo(cx - s / 2 + 4, cy); ax.fill(); } }
    if (id === 'lizard') { const s = 26; for (let gy = 0; gy < H / s + 2; gy++) for (let gx = -1; gx < W / s + 2; gx++) scale(gx * s + (gy % 2) * s / 2, gy * s * .86, s / 2 - 2, s * .43 - 2, 9); }
    if (id === 'calf') { for (let i = 0; i < 26000; i++) { const v = 90 + R() * 120 | 0; hx.fillStyle = `rgba(${v},${v},${v},.5)`; hx.fillRect(R() * W, R() * H, 2 + R() * 3, 2 + R() * 3); } ax.fillStyle = '#a5a5a5'; ax.fillRect(0, 0, W, H); }
    if (id === 'carbon') { const s = 16; ax.fillStyle = '#1a1a1c'; ax.fillRect(0, 0, W, H);
      for (let gy = 0; gy < H / s; gy++) for (let gx = 0; gx < W / s; gx++) { const tw = ((gx + gy) >> 1) % 2;
        const g = hx.createLinearGradient(gx * s, gy * s, tw ? gx * s + s : gx * s, tw ? gy * s : gy * s + s); g.addColorStop(0, '#404040'); g.addColorStop(.5, '#e0e0e0'); g.addColorStop(1, '#404040');
        hx.fillStyle = g; hx.fillRect(gx * s, gy * s, s, s); const v = tw ? 52 : 34; ax.fillStyle = `rgb(${v},${v},${v + 3})`; ax.fillRect(gx * s + 1, gy * s + 1, s - 2, s - 2); } }
    return { albedo: a, hmap: h };
  });
}
// forged carbon: chips of carbon (and gold leaf) pressed in resin, under a gloss lacquer
function forgedMaps(f) {
  return memo('forged:' + f.id, () => {
    const W = 1024, H = 2048, a = canvas(W, H), o = canvas(W, H), ax = a.getContext('2d'), ox = o.getContext('2d'), R = rnd(7 + f.id.charCodeAt(0) * 131);
    const base = new THREE.Color(f.base), flake = new THREE.Color(f.flake), col = new THREE.Color();
    ax.fillStyle = f.base; ax.fillRect(0, 0, W, H); ox.fillStyle = 'rgb(0,150,0)'; ox.fillRect(0, 0, W, H);
    const chip = (cx, cy, size, ang, el) => { const n = 5 + (R() * 4 | 0), pts = [];
      for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2 + (R() - .5) * .6, r = size * (.55 + R() * .6); pts.push([Math.cos(t) * r * el, Math.sin(t) * r]); }
      const path = new Path2D(); pts.forEach(([px, py], i) => { const X = cx + px * Math.cos(ang) - py * Math.sin(ang), Y = cy + px * Math.sin(ang) + py * Math.cos(ang); i ? path.lineTo(X, Y) : path.moveTo(X, Y); }); path.closePath(); return path; };
    for (let i = 0; i < 5200; i++) {
      const s = 4 + R() ** 2.6 * 46, p = chip(R() * W, R() * H, s, R() * Math.PI, 1 + R() * 2.6), leaf = f.leaf && R() < .2;
      if (leaf) { const v = .75 + R() * .35; col.setRGB(flake.r * v, flake.g * v, flake.b * v); ax.fillStyle = '#' + col.getHexString(); ax.fill(p); ox.fillStyle = `rgb(0,${70 + R() * 50 | 0},255)`; ox.fill(p); continue; }
      const t = f.leaf ? R() * .12 : R() ** 3.2 * .75; col.copy(base).lerp(flake, t); ax.fillStyle = '#' + col.getHexString(); ax.globalAlpha = .6 + R() * .4; ax.fill(p); ax.globalAlpha = 1;
      ox.fillStyle = `rgb(0,${60 + R() * 140 | 0},0)`; ox.fill(p);
    }
    return { albedo: a, orm: o };
  });
}
// suede: a soft nap
function suedeMaps() {
  return memo('suede', () => { const W = 512, H = 1024, a = canvas(W, H), h = canvas(W, H), ax = a.getContext('2d'), hx = h.getContext('2d'), R = rnd(31337);
    ax.fillStyle = '#b4b4b4'; ax.fillRect(0, 0, W, H); hx.fillStyle = '#808080'; hx.fillRect(0, 0, W, H);
    for (let i = 0; i < 90000; i++) { const v = 150 + R() * 70 | 0, X = R() * W, Y = R() * H; ax.fillStyle = `rgba(${v},${v},${v},.18)`; ax.fillRect(X, Y, 1 + R() * 2, 1 + R() * 2);
      const g = 90 + R() * 80 | 0; hx.fillStyle = `rgba(${g},${g},${g},.5)`; hx.fillRect(X, Y, 1.5, 1.5); }
    return { albedo: a, hmap: h }; });
}

// ── engraving: the GILTRO wordmark, or any text, cut into metal (dark upper edge, lit lower edge, satin floor) ─────────
function engraveCanvas(text, { font = '600 120px Bahnschrift, "Segoe UI", Arial, sans-serif', spacing = 14 } = {}) {
  return memo('eng:' + (text || 'WM') + font, () => {
    let c, x;
    if (!text) {
      const S = 4, pad = 12; c = canvas((738 + 2 * pad) * S, (104 + 2 * pad) * S); x = c.getContext('2d'); x.scale(S, S); x.translate(pad, pad + 2);
      x.lineJoin = 'miter'; x.lineCap = 'butt'; const p = new Path2D(WM);
      x.save(); x.translate(-1.2, -1.2); x.strokeStyle = '#1c1c1c'; x.lineWidth = 22; x.stroke(p); x.restore();
      x.save(); x.translate(1, 1.2); x.strokeStyle = '#ffffff'; x.lineWidth = 18; x.stroke(p); x.restore();
      x.strokeStyle = '#767676'; x.lineWidth = 15; x.stroke(p); return c;
    }
    const m = canvas(10, 10).getContext('2d'); m.font = font; const tw = m.measureText(text).width + text.length * spacing;
    c = canvas(Math.ceil(tw + 60), 180); x = c.getContext('2d'); x.font = font; x.textBaseline = 'middle'; x.letterSpacing = spacing + 'px';
    const draw = (dx, dy, col) => { x.fillStyle = col; x.fillText(text, 30 + dx, 92 + dy); };
    draw(-4, -4, '#1c1c1c'); draw(3, 4, '#ffffff'); draw(0, 0, '#767676'); return c;
  });
}

// ── emblems: an alpha shape (white on transparent) at 1024², drawn here except the tiger ──────────────────────────────
const SIGN = {   // a simple line glyph for each sign, in a 100 × 100 box
  aries: 'M22 70Q22 24 42 26Q50 28 50 44M78 70Q78 24 58 26Q50 28 50 44V84', taurus: 'M50 84A22 22 0 1 1 50 40A22 22 0 1 1 50 84M24 22Q50 46 76 22',
  gemini: 'M24 20Q50 32 76 20M24 82Q50 70 76 82M40 26V76M60 26V76', cancer: 'M80 38Q70 22 46 24Q22 28 24 40M30 40m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M20 62Q30 78 54 76Q78 72 76 60M70 60m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0',
  leo: 'M36 52a12 12 0 1 1 1 0Q50 20 62 30Q72 40 58 62Q48 80 66 82Q78 82 80 72', virgo: 'M18 30V76M18 36Q30 22 34 36V76M34 36Q46 22 50 36V76M50 36Q62 22 66 36V70Q66 84 80 76Q86 60 66 58',
  libra: 'M18 80H82M18 64H38A14 14 0 1 1 62 64H82', scorpio: 'M16 30V76M16 36Q28 22 32 36V76M32 36Q44 22 48 36V76M48 36Q60 22 64 36V80H82M76 72L84 80L76 88',
  sagittarius: 'M22 80L78 24M52 24H78V50M32 50L52 70', capricorn: 'M18 26L30 74L44 26V64Q44 82 60 80Q78 78 74 62Q70 48 56 56Q48 62 54 74',
  aquarius: 'M16 42L30 32L44 42L58 32L72 42L84 32M16 66L30 56L44 66L58 56L72 66L84 56', pisces: 'M24 18Q44 50 24 82M76 18Q56 50 76 82M24 50H76',
};
const STARS = {   // a constellation, approximately, in the ring (x, y in a 100 × 100 box)
  aries: [[22, 46], [40, 38], [58, 40], [74, 52]], taurus: [[20, 30], [34, 44], [46, 52], [56, 46], [70, 34], [50, 62], [72, 74]],
  gemini: [[28, 22], [32, 42], [34, 62], [30, 80], [60, 20], [62, 40], [66, 60], [70, 80], [32, 42, 62, 40]], cancer: [[50, 20], [48, 44], [36, 66], [62, 72], [50, 50]],
  leo: [[24, 60], [36, 46], [44, 30], [58, 26], [64, 40], [56, 52], [74, 66], [44, 66]], virgo: [[20, 28], [34, 40], [48, 46], [60, 58], [74, 66], [52, 72], [40, 62]],
  libra: [[30, 30], [50, 22], [70, 32], [60, 56], [40, 56], [34, 74]], scorpio: [[20, 24], [32, 30], [42, 40], [50, 54], [56, 68], [68, 76], [78, 70], [80, 58]],
  sagittarius: [[24, 64], [36, 52], [48, 58], [56, 44], [68, 40], [76, 28], [60, 70], [44, 76]], capricorn: [[22, 34], [40, 40], [60, 46], [78, 38], [66, 66], [44, 62]],
  aquarius: [[22, 28], [34, 40], [48, 34], [60, 48], [52, 66], [70, 70], [80, 58]], pisces: [[20, 70], [32, 58], [46, 46], [58, 52], [72, 40], [80, 26], [64, 70]],
};
// a symmetric outline from its right half (absolute M/L/Q/C from the top centre round to the bottom centre)
function sym(half) {
  const segs = half.match(/[MLQC][^MLQC]*/g).map(s => [s[0], ...s.slice(1).trim().split(/[\s,]+/).map(Number)]);
  let d = '', pts = [];
  for (const [c, ...n] of segs) { d += c + n.join(' '); pts.push([c, n]); }
  const mx = v => 100 - v; let back = '';
  for (let i = pts.length - 1; i > 0; i--) { const [c, n] = pts[i], prev = pts[i - 1][1], [px, py] = prev.slice(-2);
    if (c === 'L') back += `L${mx(px)} ${py}`;
    else if (c === 'Q') back += `Q${mx(n[0])} ${n[1]} ${mx(px)} ${py}`;
    else if (c === 'C') back += `C${mx(n[2])} ${n[3]} ${mx(n[0])} ${n[1]} ${mx(px)} ${py}`; }
  return d + back + 'Z';
}
const mirror = d => d.replace(/Z/g, '').replace(/([MLQC])([^MLQC]*)/g, (m, c, n) => c + n.trim().split(/[\s,]+/).map((v, i) => (i % 2 ? v : 100 - +v)).join(' ')) + (d.includes('Z') ? 'Z' : '');
const EMB = {
  bull: { fill: [sym('M50 31L60 31C72 31 84 26 91 10C93 18 88 30 78 36C74 38 70 39 67 40L80 42Q86 45 80 49L71 49C68 57 65 64 63 72C66 78 65 87 57 90Q53 91.5 50 91.5')],
    cut: [['M43.5 52L37 49.5', 3], [mirror('M43.5 52L37 49.5'), 3], ['M43 36Q50 44 57 36', 1.6], ['M45 41Q50 47 55 41', 1.6], ['M50 50L50 64', 1.4], ['M43 78Q50 81 57 78', 1.6],
      ['M83 25Q86 28 82 31', 1.4], [mirror('M83 25Q86 28 82 31'), 1.4], ['M77 31Q80 34 76 36', 1.4], [mirror('M77 31Q80 34 76 36'), 1.4]],
    holes: ['M55 82.5a2.4 1.7 0 1 0 0.01 0Z', 'M45 82.5a2.4 1.7 0 1 0 0.01 0Z'] },
  stallion: { fill: ['M24 64C19 62 16 57 17 52C18 47 21 43 26 40C31 36 36 30 40 24L43 18L45 5L50 15L55 6L57 17C65 19 73 27 77 37C81 47 83 59 85 71C86 80 87 88 89 95L47 95C50 87 50 79 48 73C46 68 42 64 36 64C32 65 28 66 24 64Z',
      'M57 17C66 16 75 22 80 30L77 33C84 38 86 46 84 52L88 56C92 64 92 74 89 80L93 86C93 90 91 94 89 95L85 72C83 60 81 48 77 38C73 28 65 20 57 17Z'],
    cut: [['M58 21C67 29 73 42 75 57', 1.3], ['M62 20C71 30 77 46 79 63', 1.3], ['M67 21C76 33 81 50 82 70', 1.3], ['M20 52Q23 49 25.5 53', 1.6], ['M17.5 58.5Q22 60.5 26.5 59', 1.4],
      ['M41 43C47 47 49 57 44 64', 1.4], ['M44 26Q48 30 47 36', 1.2]],
    holes: ['M33 35Q37 30.5 41.5 33Q37.5 37.5 33 35Z'] },
  lion: { mane: true,
    cut: [['M33 40Q40 34 47 38.5', 1.8], [mirror('M33 40Q40 34 47 38.5'), 1.8], ['M50 66L50 70.5', 2], ['M50 70.5Q45 76 39.5 72.5', 2], ['M50 70.5Q55 76 60.5 72.5', 2],
      ['M44.5 79Q50 82.5 55.5 79', 1.6], ['M46.5 48L45 57', 1.4], [mirror('M46.5 48L45 57'), 1.4], ['M42 30Q50 33.5 58 30', 1.4], ['M40 35Q50 39 60 35', 1.2]],
    holes: ['M36 47Q41.5 41.5 47.5 46Q42 50 36 47Z', mirror('M36 47Q41.5 41.5 47.5 46Q42 50 36 47Z'), 'M42.5 57.5Q50 54.5 57.5 57.5Q55.5 64.5 50 66.5Q44.5 64.5 42.5 57.5Z'],
    dots: [[41.8, 46, 1.1], [58.2, 46, 1.1]] },
  leopard: { fill: [sym('M50 20C57 20 63 21 67 23L77 12Q81 10 82 14L81 30C87 40 88 52 84 60C80 70 70 80 60 84C56 86 53 87 50 87')],
    cut: [['M70 25L78 17L78 29', 1.4], [mirror('M70 25L78 17L78 29'), 1.4], ['M45 60Q50 58 55 60', 1.4], ['M50 66L50 70', 1.6], ['M50 70Q46 74 42 72', 1.6], ['M50 70Q54 74 58 72', 1.6], ['M44 38Q50 34 56 38', 1.3]],
    holes: ['M54 47Q60 41 67 45Q61 50 54 47Z', mirror('M54 47Q60 41 67 45Q61 50 54 47Z'), 'M45.5 60.5Q50 59 54.5 60.5L52 65Q50 66 48 65Z'],
    spots: [[44, 29], [56, 29], [50, 25], [39, 33], [61, 33], [31, 51], [69, 51], [29, 59], [71, 59], [35, 66], [65, 66], [38, 56], [62, 56]] },
  panther: { fill: [sym('M50 20C57 20 63 21 67 23L77 12Q81 10 82 14L81 30C87 40 88 52 84 60C80 70 70 80 60 84C56 86 53 87 50 87')],
    cut: [['M70 25L78 17L78 29', 1.4], [mirror('M70 25L78 17L78 29'), 1.4], ['M50 66L50 70', 1.6], ['M50 70Q46 74 42 72', 1.6], ['M50 70Q54 74 58 72', 1.6], ['M42 36Q50 31 58 36', 1.5],
      ['M66 54Q74 58 80 56', 1.1], [mirror('M66 54Q74 58 80 56'), 1.1], ['M65 60Q72 64 78 63', 1.1], [mirror('M65 60Q72 64 78 63'), 1.1], ['M50 40L50 52', 1.2]],
    holes: ['M54 47Q60 42 67 44Q62 49 54 47Z', mirror('M54 47Q60 42 67 44Q62 49 54 47Z'), 'M45.5 60.5Q50 59 54.5 60.5L52 65Q50 66 48 65Z'] },
  eagle: { fill: ['M10 50C12 42 18 36 26 34C32 30 38 28 44 28C54 24 66 24 74 30L84 30L78 36L90 40L82 44L92 52L82 54L90 64L80 64L86 76L74 72L76 86L64 78C58 72 52 66 46 64C40 62 34 60 28 60C24 60 20 58 18 56C16 56 14 58 13 60C11 58 10 54 10 50Z'],
    cut: [['M35 36Q44 31.5 55 36', 2.6], ['M20 54C28 54 36 52 42 50', 1.5], ['M31 32C30 38 30 44 32 48', 1.3], ['M58 44L64 48L58 52', 1.2], ['M66 38L72 42L66 46', 1.2], ['M64 54L70 58L64 62', 1.2],
      ['M54 58L59 62L54 66', 1.2], ['M72 50L78 54L72 58', 1.2], ['M68 64L73 68L67 71', 1.2]],
    holes: ['M44 40m-3.2 0a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z'], dots: [[44, 40, 1.3]] },
  skull: { fill: ['M50 10C67 10 80 23 80 40C80 47 77 52 72 56L70 62Q70 70 64 72L64 82Q64 88 58 88L42 88Q36 88 36 82L36 72Q30 70 30 62L28 56C23 52 20 47 20 40C20 23 33 10 50 10Z'],
    cut: [['M38 76L62 76', 1.4], ['M42 72L42 84', 1.1], ['M46 72L46 85', 1.1], ['M50 72L50 85', 1.1], ['M54 72L54 85', 1.1], ['M58 72L58 84', 1.1], ['M30 58Q34 62 36 70', 1.3], [mirror('M30 58Q34 62 36 70'), 1.3],
      ['M50 12L48 18L52 22L49 28', 1], ['M24 38Q27 50 31 54', 1.2], [mirror('M24 38Q27 50 31 54'), 1.2]],
    holes: ['M54 46Q62 39 70 45Q71 55 62 58Q55 57 54 50Z', mirror('M54 46Q62 39 70 45Q71 55 62 58Q55 57 54 50Z'), 'M50 58L46 66Q50 68 54 66Z'] },
  hound: { fill: [sym('M50 20C58 20 66 22 71 26L84 20Q89 19 87 25L78 36C82 44 84 54 82 62C80 72 72 80 62 84C58 86 54 87 50 87')],
    cut: [['M72 27L83 22L78 33', 1.3], [mirror('M72 27L83 22L78 33'), 1.3], ['M44 34L50 38L56 34', 1.6], ['M50 24L50 35', 1.3], ['M44 52Q50 55 56 52', 1.4], ['M50 69L50 73', 1.8],
      ['M50 73Q42 79 34 74', 1.8], ['M50 73Q58 79 66 74', 1.8], ['M30 60Q28 68 34 76', 1.4], [mirror('M30 60Q28 68 34 76'), 1.4], ['M33 42Q39 39 45 43', 1.6], [mirror('M33 42Q39 39 45 43'), 1.6]],
    holes: ['M34 48Q39 44 44 48Q39 51 34 48Z', mirror('M34 48Q39 44 44 48Q39 51 34 48Z'), 'M42 62Q50 58 58 62Q56 68 50 69Q44 68 42 62Z'], dots: [[39, 47.8, 1.1], [61, 47.8, 1.1]] },
  wings: { fill: ['M60 44C70 36 84 32 98 34L93 39L97 41L89 46L93 48L84 53L87 55L78 59L80 61L70 63C64 62 60 58 60 52Z', mirror('M60 44C70 36 84 32 98 34L93 39L97 41L89 46L93 48L84 53L87 55L78 59L80 61L70 63C64 62 60 58 60 52Z'),
      'M50 48m-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z'],
    cut: [['M63 46C73 42 84 40 93 40', 1.2], ['M63 51C71 48 80 47 89 47', 1.2], ['M63 56C70 54 77 54 84 54', 1.2], [mirror('M63 46C73 42 84 40 93 40'), 1.2], [mirror('M63 51C71 48 80 47 89 47'), 1.2], [mirror('M63 56C70 54 77 54 84 54'), 1.2],
      ['M50 48m-11.5 0a11.5 11.5 0 1 0 23 0a11.5 11.5 0 1 0 -23 0', 1.2]], letter: 'G' },
  crest: { fill: ['M18 12L82 12L82 48C82 70 68 84 50 94C32 84 18 70 18 48Z'],
    cut: [['M23 17L77 17L77 48C77 67 65 79 50 88C35 79 23 67 23 48Z', 1.6], ['M23 43L77 43', 1.4], ['M23 52L77 52', 1.4], ['M36.5 52L36.5 82', 1.4], ['M50 52L50 88', 1.4], ['M63.5 52L63.5 82', 1.4]],
    chequer: [23, 17, 77, 43, 8, 4] },
  gauge: { gauge: true },
  bitcoin: { bitcoin: true },
};
function emblemCanvas(id, { sign = 'leo', mono = 'G' } = {}) {
  return memo(`emb:${id}:${sign}:${mono}`, () => {
    const S = 1024, c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineJoin = 'round';
    const sk = (d, w, s = S / 100, ox = 0, oy = 0) => { x.save(); x.translate(ox, oy); x.scale(s, s); x.lineWidth = w / s; x.stroke(new Path2D(d)); x.restore(); };
    const U = S / 100, fillD = d => { x.save(); x.scale(U, U); x.fill(new Path2D(d)); x.restore(); };
    const out = (f) => { x.save(); x.globalCompositeOperation = 'destination-out'; f(); x.restore(); };
    const E = EMB[id];
    if (id === 'mono') {
      x.lineWidth = 34; x.beginPath(); x.arc(S / 2, S / 2, S * .42, 0, Math.PI * 2); x.stroke(); x.lineWidth = 10; x.beginPath(); x.arc(S / 2, S / 2, S * .35, 0, Math.PI * 2); x.stroke();
      const t = (mono || 'G').slice(0, 3).toUpperCase(); x.font = `700 ${t.length > 2 ? 250 : t.length > 1 ? 320 : 420}px "Cormorant Garamond", Georgia, serif`;
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, S / 2, S / 2 + 18);
    } else if (id === 'crown') {
      x.beginPath(); x.moveTo(170, 700); x.lineTo(130, 330); x.lineTo(330, 520); x.lineTo(512, 250); x.lineTo(694, 520); x.lineTo(894, 330); x.lineTo(854, 700); x.closePath(); x.fill();
      x.fillRect(170, 730, 684, 90); for (const [cx, cy, r] of [[130, 300, 46], [512, 215, 56], [894, 300, 46], [330, 490, 26], [694, 490, 26]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
    } else if (id === 'scarab') {
      x.beginPath(); x.ellipse(512, 560, 170, 250, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(512, 290, 110, 80, 0, 0, 7); x.fill();
      x.lineWidth = 34; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(512 + s * 150, 470); x.quadraticCurveTo(512 + s * 470, 360, 512 + s * 470, 560); x.quadraticCurveTo(512 + s * 380, 700, 512 + s * 180, 640); x.stroke();
        for (const [y0, dx] of [[520, 140], [620, 160], [720, 140]]) { x.beginPath(); x.moveTo(512 + s * 150, y0); x.lineTo(512 + s * (150 + dx), y0 + 70); x.stroke(); } }
      x.beginPath(); x.arc(512, 160, 92, 0, 7); x.stroke();
    } else if (id === 'horus') {
      sk('M14 40Q50 22 86 40', 50); sk('M18 56Q50 34 82 56Q50 76 18 56Z', 40); x.beginPath(); x.arc(512, 560, 78, 0, 7); x.fill();
      sk('M42 66L36 92', 40); sk('M56 66Q64 84 78 86Q88 86 86 76Q84 70 78 72', 36);
    } else if (id === 'ankh') {
      x.lineWidth = 92; x.beginPath(); x.ellipse(512, 300, 120, 170, 0, 0, 7); x.stroke(); x.fillRect(466, 460, 92, 470); x.fillRect(240, 470, 544, 92);
    } else if (id === 'zodiac') {
      x.lineWidth = 46; x.beginPath(); x.arc(S / 2, S / 2, S * .44, 0, Math.PI * 2); x.stroke();
      x.lineWidth = 12; x.beginPath(); x.arc(S / 2, S / 2, S * .395, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.arc(S / 2, S / 2, S * .17, 0, Math.PI * 2); x.fill();
      out(() => sk(SIGN[sign] || SIGN.leo, 26, S * .25 / 100, S / 2 - S * .125, S / 2 - S * .125));
      x.lineWidth = 6; const st = STARS[sign] || STARS.leo, P = ([a, b]) => [S * .12 + a / 100 * S * .76, S * .12 + b / 100 * S * .76];
      x.beginPath(); st.forEach((s, i) => { const [px, py] = P(s); if (Math.hypot(px - S / 2, py - S / 2) < S * .2) return; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke();
      st.forEach(s => { const [px, py] = P(s); if (Math.hypot(px - S / 2, py - S / 2) < S * .2) return; x.beginPath(); x.arc(px, py, 20, 0, 7); x.fill(); });
    } else if (E?.mane) {   // the lion: a mane of flame-like locks round the face, then its features
      const N = 22, cx = 50, cy = 52, rv = 35, rt = 47.5, A = t => t / N * Math.PI * 2 - Math.PI / 2, P = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      x.save(); x.scale(U, U); x.beginPath(); x.moveTo(...P(A(0), rv));
      for (let i = 0; i < N; i++) { const at = A(i + .5) + .09; x.quadraticCurveTo(...P(A(i + .2), rt - 1), ...P(at, rt)); x.quadraticCurveTo(...P(A(i + .62), rv + 5), ...P(A(i + 1), rv)); }
      x.closePath(); x.fill(); x.restore();
      const face = sym('M50 25C58 25 64 27 68 31C74 37 76 47 74 56C72 64 66 72 60 76C56 80 53 84 50 85');
      out(() => sk(face, 2.4));
      for (let i = 0; i < N; i++) { const a = A(i) + .03; out(() => sk(`M${P(a, 33.5).join(' ')}Q${P(a + .1, 39).join(' ')} ${P(a + .05, 43).join(' ')}`, 1.1)); }
      features(E);
    } else if (E?.gauge) {   // a dial: ring, ticks over 270°, a red-line arc, the needle and hub
      x.lineWidth = 5 * U; x.beginPath(); x.arc(512, 512, 44 * U, 0, 7); x.stroke();
      for (let i = 0; i <= 40; i++) { const a = (135 + i / 40 * 270) * Math.PI / 180, major = i % 5 === 0, r0 = (major ? 31 : 35) * U, r1 = 39.5 * U;
        x.lineWidth = (major ? 2.6 : 1.2) * U; x.beginPath(); x.moveTo(512 + Math.cos(a) * r0, 512 + Math.sin(a) * r0); x.lineTo(512 + Math.cos(a) * r1, 512 + Math.sin(a) * r1); x.stroke(); }
      x.lineWidth = 3.2 * U; x.beginPath(); x.arc(512, 512, 27 * U, (135 + 220) * Math.PI / 180, (135 + 270) * Math.PI / 180); x.stroke();
      const na = (135 + 190) * Math.PI / 180; x.beginPath(); x.moveTo(512 + Math.cos(na) * 36 * U, 512 + Math.sin(na) * 36 * U);
      x.lineTo(512 + Math.cos(na + Math.PI / 2) * 2.6 * U, 512 + Math.sin(na + Math.PI / 2) * 2.6 * U); x.lineTo(512 - Math.cos(na) * 8 * U, 512 - Math.sin(na) * 8 * U);
      x.lineTo(512 + Math.cos(na - Math.PI / 2) * 2.6 * U, 512 + Math.sin(na - Math.PI / 2) * 2.6 * U); x.closePath(); x.fill();
      x.beginPath(); x.arc(512, 512, 7 * U, 0, 7); x.fill(); out(() => { x.beginPath(); x.arc(512, 512, 3 * U, 0, 7); x.fill(); });
      x.beginPath(); x.arc(512, 512, 1.8 * U, 0, 7); x.fill();
    } else if (E?.bitcoin) {   // the ₿ sign, drawn (not every font has it), at its usual tilt
      x.save(); x.translate(512, 512); x.rotate(14 * Math.PI / 180); x.font = '900 700px "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('B', 18, 34); for (const bx of [-62, 38]) { x.fillRect(bx, -330, 54, 110); x.fillRect(bx, 220, 54, 110); } x.restore();
    } else if (E) { (E.fill || []).forEach(fillD); features(E); }
    return c;
    function features(E) {
      if (E.chequer) { const [x0, y0, x1, y1, nx, ny] = E.chequer, cw = (x1 - x0) / nx, ch = (y1 - y0) / ny;
        out(() => { x.save(); x.scale(U, U); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if ((i + j) & 1) x.fillRect(x0 + i * cw + .4, y0 + j * ch + .4, cw - .8, ch - .8); x.restore(); }); }
      (E.holes || []).forEach(d => out(() => fillD(d)));
      (E.cut || []).forEach(([d, w]) => out(() => sk(d, w)));
      (E.spots || []).forEach(([sx, sy], i) => out(() => { const r = (1 + (i * 37 % 5) / 6) * U; x.beginPath(); x.ellipse(sx * U, sy * U, r, r * .8, i, 0, 7); x.fill(); }));
      (E.dots || []).forEach(([dx, dy, r]) => { x.beginPath(); x.arc(dx * U, dy * U, r * U, 0, 7); x.fill(); });
      if (E.letter) { out(() => { x.beginPath(); x.arc(50 * U, 48 * U, 10.2 * U, 0, 7); x.fill(); });
        x.font = `700 ${19 * U}px "Cormorant Garamond", Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(E.letter, 50 * U, 49.5 * U); }
    }
  });
}
export const EMBLEM_IDS = ['mono', 'crown', 'scarab', 'horus', 'ankh', 'zodiac', ...Object.keys(EMB)];
export const drawEmblem = emblemCanvas;   // for the emblem sheet (tools/media/phones/render/emblems.html)

// ── the back: where the engraved metal goes, the panel's outline ──────────────────────────────────────────────────
// a panel outline (centred on 0,0; y up), grown by g mm: a rounded rectangle, or one cut in a V at the top (chevron)
function tracePanel(p, kind, w, h, r, vd, g = 0) {
  const a = w / 2 + g, t = h / 2 + g, b = h / 2 + g; r = Math.max(.5, r + g);
  if (kind !== 'chevron') { p.moveTo(-a + r, -b); p.lineTo(a - r, -b); p.quadraticCurveTo(a, -b, a, -b + r); p.lineTo(a, t - r); p.quadraticCurveTo(a, t, a - r, t);
    p.lineTo(-a + r, t); p.quadraticCurveTo(-a, t, -a, t - r); p.lineTo(-a, -b + r); p.quadraticCurveTo(-a, -b, -a + r, -b); return p; }
  const tip = [0, t - vd], L = Math.hypot(a, vd), ux = a / L, uy = -vd / L, r1 = Math.min(r, 3), r2 = 2.2;
  p.moveTo(-a, t - r1); p.quadraticCurveTo(-a, t, -a + ux * r1, t + uy * r1);
  p.lineTo(tip[0] - ux * r2, tip[1] - uy * r2); p.quadraticCurveTo(tip[0], tip[1], tip[0] + ux * r2, tip[1] - uy * r2);
  p.lineTo(a - ux * r1, t + uy * r1); p.quadraticCurveTo(a, t, a, t - r1);
  p.lineTo(a, -b + r); p.quadraticCurveTo(a, -b, a - r, -b); p.lineTo(-a + r, -b); p.quadraticCurveTo(-a, -b, -a, -b + r); p.lineTo(-a, t - r1); return p;
}
// the back's height map (engraved pattern everywhere but the panel, with a cut line round the panel and the edge)
function backMaps(cfg, W, H, R, RIM, pan) {
  const L = cfg.layout, key = `back:${cfg.model.id}:${L.id}:${L.pattern}`;
  return memo(key, () => {
    const k = Math.min(12, 2000 / H), w = Math.round(W * k), h = Math.round(H * k), hc = canvas(w, h), x = hc.getContext('2d'), rc = canvas(w, h), rx = rc.getContext('2d');
    x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); rx.fillStyle = 'rgb(0,40,0)'; rx.fillRect(0, 0, w, h);
    const world = c => c.setTransform(k, 0, 0, -k, w / 2, h / 2);
    const region = c => { world(c); c.beginPath(); rr(W - 2 * RIM, H - 2 * RIM, R - RIM).getPoints(24).forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath();
      if (pan) { c.save(); c.translate(pan.cx, pan.cy); tracePanel(c, pan.kind, pan.pw, pan.ph, pan.pr, pan.vd, 1.2); c.restore(); } };
    for (const c of [x, rx]) { c.save(); region(c); c.clip('evenodd'); c.setTransform(1, 0, 0, 1, 0, 0);
      if (c === x) c.drawImage(patternCanvas(L.pattern, w, h, k), 0, 0); else { c.fillStyle = 'rgb(0,72,0)'; c.fillRect(0, 0, w, h); } c.restore(); }
    world(x); x.strokeStyle = '#2a2a2a'; x.lineWidth = .32; x.lineJoin = 'round';
    if (pan) { x.save(); x.translate(pan.cx, pan.cy); x.beginPath(); tracePanel(x, pan.kind, pan.pw, pan.ph, pan.pr, pan.vd, 2.3); x.stroke(); x.restore(); }
    x.beginPath(); rr(W - 2 * RIM - 3.2, H - 2 * RIM - 3.2, R - RIM - 1.6).getPoints(24).forEach((p, i) => (i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y))); x.closePath(); x.stroke();
    x.setTransform(1, 0, 0, 1, 0, 0);
    const nm = tex(normalOf(hc, PAT_STRENGTH[L.pattern] || 3), false), rm = tex(rc, false);
    return { nm, rm };
  });
}

// ── studio lighting: soft boxes and strip lights, as product photos are lit ─────────────────────────────────────────
function studioEnv(renderer) {
  // owner, 2026-12-04 ("the 3D looks so ugly … same quality as Jacob & Co."): polished metal is only as good as what it
  // mirrors. A product studio: one big gradient softbox behind the camera (a polished back shows a long fade from light
  // to dark), narrow strips with black between them (crisp lines that run across the metal as the phone turns), soft
  // light overhead and behind, and black everywhere else, so gold reads as gold and not as yellow paint.
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(.018, .018, .02), side: THREE.BackSide })));
  const grad = memo('env:grad', () => { const c = canvas(64, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#bdbdbd'); g.addColorStop(.7, '#3a3a3a'); g.addColorStop(1, '#000000'); x.fillStyle = g; x.fillRect(0, 0, 64, 256); return tex(c, false); });
  const strip = memo('env:strip', () => { const c = canvas(64, 8), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, '#000'); g.addColorStop(.3, '#bbb'); g.addColorStop(.5, '#fff'); g.addColorStop(.7, '#bbb'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 8); return tex(c, false); });
  const soft = memo('env:soft', () => { const c = canvas(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, '#fff'); g.addColorStop(.6, '#8a8a8a'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return tex(c, false); });
  const light = (w, h, pos, v, map, tint = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(v * tint[0], v * tint[1], v * tint[2]), map, side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  light(17, 15, [1.5, 2.5, -12], 2.3, grad, [1, .97, .92]);     // the big gradient softbox behind the camera, on its axis: a polished back always finds light
  // a light tent: six tall softboxes all round, each bright in the middle and falling off to its edges, with dark seams
  // between them, so a turned phone still mirrors light (gold stays gold at every angle) and the seams draw its edges
  [[60, 1.7], [120, 1.25], [180, .9], [240, 1.25], [300, 1.6]].forEach(([deg, v], i) => { const r = deg * Math.PI / 180;
    light(9.5, 20, [13 * Math.sin(r), 1, -13 * Math.cos(r)], v, strip, i % 2 ? [.96, .97, 1] : [1, .97, .93]); });
  light(1.3, 20, [-5.5, 0, -11.5], 8, strip, [1, .97, .92]);    // a narrow strip, front left: a crisp line that runs across the metal
  light(18, 12, [0, 13, -2], 1.8, soft);                        // overhead: top edges, the camera plate's rim
  light(18, 6, [0, -10, -4], .35, soft);                        // a soft bounce from the table
  const t = pm.fromScene(s, .015).texture; pm.dispose(); return t;
}
const addLights = scene => {
  const key = new THREE.DirectionalLight('#fff4e0', .9); key.position.set(-120, 160, -260); scene.add(key);   // the environment does most of the work
  const rim = new THREE.DirectionalLight('#ffffff', .6); rim.position.set(200, 60, -120); scene.add(rim);
  scene.add(new THREE.AmbientLight('#ffffff', .05));
};

// precious metals as they reflect (physically: 24K gold mirrors a warm, pale yellow, not lemon): the data's swatch
// colours are kept for the page, the 3D uses these
const PBR = { '#e9c45c': '#f3cf86', '#e8c25a': '#f3cf86', '#e3a487': '#efbba1', '#e6ae92': '#efbba1', '#dcdfe3': '#e2e4e6', '#a9a59c': '#bdb8ad', '#9f9b91': '#bdb8ad' };
const pbr = hex => PBR[String(hex || '').toLowerCase()] || hex;
// titanium is finished satin (brushed), not mirror: a soft grey sheen instead of black reflections
const SATIN = { '#a9a59c': .3, '#9f9b91': .3, '#2c2c30': .26, '#2a2a2e': .26 };
const finish = (hex, polished) => SATIN[String(hex || '').toLowerCase()] ?? polished;

// ── the phone ──────────────────────────────────────────────────────────────────────────────────────────────────────
export function buildPhone(cfg) {
  const { body: [W, H, D, R], camera, fold } = cfg.model, RIM = 1.1, S = W / 77.6, L = cfg.layout || { id: 'inset' };
  const metal = hex => new THREE.MeshPhysicalMaterial({ color: pbr(hex), metalness: 1, roughness: finish(hex, .11) });   // polished: no lacquer on metal
  const frame = metal(cfg.frame.hex), g = new THREE.Group();
  const toX = u => W / 2 - u * W, toY = v => H / 2 - v * H;
  const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(W - 2, H - 2, R - 1), { depth: D - 2, bevelEnabled: true, bevelSize: 1, bevelThickness: 1, bevelSegments: 8, curveSegments: 40 }), frame);
  slab.position.z = -(D - 2) / 2; g.add(slab);
  const back = (shape, mat, z = -D / 2 - .02) => { const geo = planarUV(new THREE.ShapeGeometry(shape, 48), W, H); const m = new THREE.Mesh(geo, mat); m.rotation.y = Math.PI; m.scale.x = -1; m.position.z = z; g.add(m); return m; };
  const plateBox = camera === 'plateau' ? [.067, .021, .956, .274] : camera === 'bar' ? [.05, .022, .95, .14] : null;
  let pan = null, backMat = null, emb = null;
  if (cfg.design) {   // a design's real back over the whole phone (as in the studio)
    const t = loaded(cfg.design.tex), crop = [.015, .012, .985, .988];
    const geo = new THREE.ShapeGeometry(rr(W - 2 * RIM, H - 2 * RIM, R - RIM), 48), p = geo.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const u = (W / 2 - p.getX(i)) / W, v = (p.getY(i) + H / 2) / H; uv[i * 2] = crop[0] + u * (crop[2] - crop[0]); uv[i * 2 + 1] = 1 - (crop[1] + (1 - v) * (crop[3] - crop[1])); }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: t, roughness: .42, clearcoat: .55, clearcoatRoughness: .25 })); m.rotation.y = Math.PI; m.scale.x = -1; m.position.z = -D / 2 - .02; g.add(m);
  } else {
    // the panel's box (u0, v0, u1, v1 as seen from the back) for each back style; none when the whole back is engraved
    const capV = plateBox ? plateBox[3] : camera === 'island' ? .3 : camera === 'rings' ? .27 : .05;
    const box = L.id === 'solid' ? null : L.id === 'crown' ? [.06, Math.max(capV + .03, .4), .94, .965] : L.id === 'chevron' ? [.06, Math.max(capV + .03, .38), .94, .965]
      : L.id === 'columns' ? [.215, capV + .035, .785, .965] : [.06, plateBox ? plateBox[3] + .03 : .05, .94, .965];
    if (box) { const pw = (box[2] - box[0]) * W, ph = (box[3] - box[1]) * H; pan = { kind: L.id === 'chevron' ? 'chevron' : 'rect', pw, ph, pr: Math.min(R - 2, 8 * S), vd: L.id === 'chevron' ? .1 * H : 0,
      cx: W / 2 - (box[0] + box[2]) / 2 * W, cy: H / 2 - (box[1] + box[3]) / 2 * H }; }
    if (L.id === 'inset') backMat = metal(cfg.frame.hex);   // the polished back around the panel
    else { const { nm, rm } = backMaps(cfg, W, H, R, RIM, pan);
      backMat = new THREE.MeshPhysicalMaterial({ color: pbr(cfg.frame.hex), metalness: 1, roughness: 1, roughnessMap: rm, normalMap: nm, normalScale: new THREE.Vector2(1, 1), clearcoat: .25, clearcoatRoughness: .2 }); }
    back(rr(W - 2 * RIM, H - 2 * RIM, R - RIM), backMat);
    if (pan) {
      const P = cfg.panel; let mat;
      if (P.kind === 'metal') { const pat = P.texture !== 'plain' ? memo('pn:' + P.texture, () => tex(normalOf(pattern(P.texture), PAT_STRENGTH[P.texture] ? PAT_STRENGTH[P.texture] * .6 : 3), false)) : null;
        mat = new THREE.MeshPhysicalMaterial({ color: pbr(P.metal.hex), metalness: 1, roughness: P.texture === 'plain' ? .32 : .22, normalMap: pat, normalScale: new THREE.Vector2(1.2, 1.2), clearcoat: .3 }); }
      else if (P.kind === 'forged') { const f = forgedMaps(P.forged);
        mat = new THREE.MeshPhysicalMaterial({ map: memo('fa:' + P.forged.id, () => tex(f.albedo)), roughnessMap: memo('fo:' + P.forged.id, () => tex(f.orm, false)), metalnessMap: memo('fo:' + P.forged.id, () => tex(f.orm, false)),
          roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: .06 }); }
      else if (P.kind === 'suede') { const sd = suedeMaps(), c = new THREE.Color(P.suede.hex);
        mat = new THREE.MeshPhysicalMaterial({ color: c, map: memo('sa', () => tex(sd.albedo)), normalMap: memo('sn', () => tex(normalOf(sd.hmap, 1.2), false)), normalScale: new THREE.Vector2(.6, .6),
          roughness: .95, metalness: 0, sheen: 1, sheenRoughness: .5, sheenColor: c.clone().lerp(new THREE.Color('#ffffff'), .35) }); }
      else if (P.kind !== 'carbon' && realHide(P.leather.id)) mat = leatherMat(P.leather.id, P.colour.hex);
      else { const hd = hide(P.kind === 'carbon' ? 'carbon' : P.leather.id), nm = memo('n:' + (P.kind === 'carbon' ? 'carbon' : P.leather.id), () => tex(normalOf(hd.hmap, P.kind === 'carbon' ? 1.6 : 2.6), false));
        mat = new THREE.MeshPhysicalMaterial({ color: P.kind === 'carbon' ? '#ffffff' : P.colour.hex, map: memo('a:' + (P.kind === 'carbon' ? 'carbon' : P.leather.id), () => tex(hd.albedo)), normalMap: nm,
          normalScale: new THREE.Vector2(1.4, 1.4), roughness: P.kind === 'carbon' ? .3 : .55, metalness: 0, clearcoat: P.kind === 'carbon' ? 1 : .35, clearcoatRoughness: .3, sheen: P.kind === 'carbon' ? 0 : .3 }); }
      const geo = planarUV(new THREE.ShapeGeometry(tracePanel(new THREE.Shape(), pan.kind, pan.pw, pan.ph, pan.pr, pan.vd), 48), pan.pw, pan.ph); geo.rotateY(Math.PI);
      const real = P.kind === 'leather' ? realHide(P.leather?.id) : null;
      if (real) scaleUV(geo, pan.pw / real.mm[0], pan.ph / real.mm[1]);   // body units are millimetres: the hide at its true size
      const pm = new THREE.Mesh(geo, mat); pm.position.set(pan.cx, pan.cy, -D / 2 - .25); g.add(pm);
      const ring = tracePanel(new THREE.Shape(), pan.kind, pan.pw, pan.ph, pan.pr, pan.vd, .9); ring.holes.push(tracePanel(new THREE.Path(), pan.kind, pan.pw, pan.ph, pan.pr, pan.vd));
      const bez = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: .5, bevelEnabled: true, bevelSize: .25, bevelThickness: .25, bevelSegments: 4, curveSegments: 48 }), frame);
      bez.rotation.y = Math.PI; bez.position.set(pan.cx, pan.cy, -D / 2 - .02); g.add(bez);
      // the emblem sits in the panel; under a chevron, in the part below the V
      const top = pan.cy + pan.ph / 2 - pan.vd * .8; emb = { x: pan.cx, y: (top + pan.cy - pan.ph / 2) / 2 + (pan.vd ? 2 * S : 0), w: pan.pw, z: -D / 2 - .3, h: top - (pan.cy - pan.ph / 2) };
    } else emb = { x: 0, y: toY(.6), w: W * .86, z: -D / 2 - .1, h: H * .6 };
  }
  // cameras
  const glass = new THREE.MeshPhysicalMaterial({ color: '#010203', metalness: 0, roughness: .03, envMapIntensity: .1 });
  const pupil = new THREE.MeshPhysicalMaterial({ color: '#000', roughness: .25 }), flash = new THREE.MeshPhysicalMaterial({ color: '#cfc6ae', roughness: .55, clearcoat: .8 });
  const cyl = (r, h, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48), m); c.rotation.x = Math.PI / 2; return c; };
  let topZ = -D / 2 - .4;
  const plateMat = metal(cfg.frame.hex); plateMat.roughness = finish(cfg.frame.hex, .09); plateMat.envMapIntensity = 1.2;
  if (plateBox) {
    const [u0, v0, u1, v1] = plateBox, pw = (u1 - u0) * W, ph = (v1 - v0) * H, pcx = W / 2 - (u0 + u1) / 2 * W, pcy = H / 2 - (v0 + v1) / 2 * H;
    const geo = new THREE.ExtrudeGeometry(rr(pw, ph, 4.3 * S, pcx, pcy), { depth: 1.1, bevelEnabled: true, bevelSize: .35, bevelThickness: .35, bevelSegments: 5, curveSegments: 32 });
    const engraved = !cfg.design && L.id !== 'inset';   // the camera plate carries the same engraving as the back
    const pl = new THREE.Mesh(engraved ? planarUV(geo, W, H) : geo, engraved ? backMat : plateMat);
    pl.rotation.y = Math.PI; pl.scale.x = -1; pl.position.z = -D / 2 - .05; g.add(pl); topZ = -D / 2 - .05 - 1.1 - .35;
  }
  if (camera === 'island') { const iw = .2 * W, ih = .26 * H, icx = toX(.17), icy = toY(.165);
    const isl = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(iw, ih, iw / 2, icx, icy), { depth: 1.2, bevelEnabled: true, bevelSize: .4, bevelThickness: .4, bevelSegments: 5, curveSegments: 32 }), plateMat);
    isl.rotation.y = Math.PI; isl.scale.x = -1; isl.position.z = -D / 2 - .05; g.add(isl); topZ = -D / 2 - 1.7; }
  const LENS = {
    plateau: [[.194, .074, 7.4, 'L'], [.437, .129, 7.4, 'L'], [.198, .186, 7.4, 'L'], [.856, .077, 3.6, 'F'], [.856, .211, 3.2, 'S']],
    bar: [[.17, .08, 6.2, 'L'], [.34, .08, 6.2, 'L'], [.84, .08, 3.4, 'F']],
    rings: [[.2, .07, 6.4, 'L'], [.2, .145, 6.4, 'L'], [.2, .22, 6.4, 'L'], [.34, .09, 3.4, 'L'], [.34, .16, 3.4, 'L'], [.34, .225, 2.6, 'F']],
    island: [[.17, .075, 5.4, 'L'], [.17, .155, 5.4, 'L'], [.17, .235, 5.4, 'L'], [.29, .08, 2.6, 'F']],
  }[camera] || [];
  for (const [u, v, r0, k] of LENS) { const r = r0 * S, q = new THREE.Group(); q.position.set(toX(u), toY(v), camera === 'rings' ? -D / 2 - .2 : topZ);
    if (k === 'L') { const ring = cyl(r, camera === 'rings' ? 1.6 : 1.4, plateMat); ring.position.z = -.5; q.add(ring); const gl = cyl(r * .8, 1.5, glass); gl.position.z = camera === 'rings' ? -.7 : -.62; q.add(gl); const pp = cyl(r * .38, 1.52, pupil); pp.position.z = gl.position.z - .02; q.add(pp); }
    else if (k === 'F') { const f = cyl(r, .5, flash); f.position.z = -.1; q.add(f); } else { const s = cyl(r, .45, glass); s.position.z = -.08; q.add(s); }
    g.add(q); }
  // the Fold and the Duo: a hinge along the left edge (seen from the back)
  if (fold) { const hg = new THREE.Mesh(new THREE.CylinderGeometry(D / 2 + .3, D / 2 + .3, H - 2 * R, 32), frame); hg.position.set(W / 2 - .2, 0, 0); g.add(hg); }
  // engraving: GILTRO on the camera plate (or the back), on the right frame, and the customer's words on the left frame
  const engMat = c => new THREE.MeshPhysicalMaterial({ map: tex(c), color: cfg.frame.hex, transparent: true, metalness: .8, roughness: .46, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
  const wmC = engraveCanvas(), wmAsp = wmC.width / wmC.height;
  const decal = (c, wmm, asp) => new THREE.PlaneGeometry(wmm, wmm / asp);
  { const gw = plateBox ? 26 * S : 22 * S, geo = decal(wmC, gw, wmAsp); geo.rotateY(Math.PI);
    const m = new THREE.Mesh(geo, engMat(wmC)); m.position.set(plateBox ? toX(.63) : toX(.5), plateBox ? toY(plateBox[3] - .025) : toY(.94), plateBox ? topZ - .03 : -D / 2 - .06); g.add(m); }
  { const geo = decal(wmC, 22 * S, wmAsp); geo.rotateZ(Math.PI / 2); geo.rotateY(Math.PI / 2); const m = new THREE.Mesh(geo, engMat(wmC)); m.position.set(-W / 2 - .03, -40 * S, 0); m.rotation.y = Math.PI; g.add(m); }
  if (cfg.sideText) { const c = engraveCanvas(cfg.sideText), hmm = 2.2, geo = new THREE.PlaneGeometry(hmm * c.width / c.height, hmm); geo.rotateZ(Math.PI / 2); geo.rotateY(Math.PI / 2);
    const m = new THREE.Mesh(geo, engMat(c)); m.position.set(W / 2 + .03, 0, 0); g.add(m); }
  // the emblem: in relief on the panel, or on a coin or shield medallion of enamel in a metal bezel
  const em = cfg.emblem;
  if (!cfg.design && em && em.id !== 'none' && emb) {
    const mount = em.mount && em.mount !== 'relief' ? em.mount : null, emHex = em.metal.hex, plateOn = cfg.plate && cfg.plate.id !== 'none';
    const cx = emb.x, cy = emb.y + (plateOn ? 6 * S : 0);
    let size = Math.min(emb.w * (L.id === 'columns' ? .74 : .62) * (em.id === 'wings' ? 1.3 : 1), 46 * S * (em.id === 'wings' ? 1.2 : 1), emb.h * .62), z = emb.z - .8;
    if (mount) {
      const mm = metal(emHex); mm.roughness = .14; const enamel = new THREE.MeshPhysicalMaterial({ color: em.enamel?.hex || '#0c0c0f', roughness: .1, clearcoat: 1, clearcoatRoughness: .04, metalness: 0 });
      let outer, inner, ew;
      if (mount === 'coin') { const Rr = Math.min(emb.w * (L.id === 'columns' ? .38 : .27), 17 * S, emb.h * .3); outer = new THREE.Shape(); outer.absarc(0, 0, Rr, 0, Math.PI * 2); inner = new THREE.Path(); inner.absarc(0, 0, Rr * .84, 0, Math.PI * 2);
        const innerS = new THREE.Shape(); innerS.absarc(0, 0, Rr * .84, 0, Math.PI * 2); ew = innerS; size = Rr * 2 * .66; }
      else { const w = Math.min(emb.w * .5, 30 * S, emb.h * .44), h = w * 1.22, sh = (s, k) => { s.moveTo(-w / 2 * k, h / 2 * k); s.lineTo(w / 2 * k, h / 2 * k); s.lineTo(w / 2 * k, -h * .08 * k);
          s.quadraticCurveTo(w / 2 * k, -h * .36 * k, 0, -h / 2 * k); s.quadraticCurveTo(-w / 2 * k, -h * .36 * k, -w / 2 * k, -h * .08 * k); s.closePath(); return s; };
        outer = sh(new THREE.Shape(), 1); inner = sh(new THREE.Path(), .86); ew = sh(new THREE.Shape(), .86); size = w * .66; }
      outer.holes.push(inner);
      const bz = new THREE.Mesh(new THREE.ExtrudeGeometry(outer, { depth: 1.4, bevelEnabled: true, bevelSize: .45, bevelThickness: .45, bevelSegments: 6, curveSegments: 64 }), mm);
      bz.rotation.y = Math.PI; bz.position.set(cx, cy, emb.z + .1); g.add(bz);
      const en = new THREE.Mesh(new THREE.ExtrudeGeometry(ew, { depth: 1.1, bevelEnabled: false, curveSegments: 64 }), enamel); en.rotation.y = Math.PI; en.position.set(cx, cy, emb.z + .1); g.add(en);
      z = emb.z - 1.45;
    }
    let map, nmap;
    if (em.id === 'tiger') { map = loaded('media/phones/builder/emblem-tiger.webp'); nmap = memo('img-n:tiger', () => { const t = loader.load('media/phones/builder/emblem-tiger-normal.webp'); t.anisotropy = 8; return t; }); }
    else { const c = emblemCanvas(em.id, { sign: em.sign, mono: em.mono }), key = `${em.id}:${em.sign}:${em.mono}`;
      map = memo('em-a:' + key, () => tex(c)); nmap = memo('em-n:' + key, () => tex(normalOf(softHeight(c, 512, [[2, .45], [6, .35], [16, .2]]), 7), false)); }
    const geo = new THREE.PlaneGeometry(em.id === 'tiger' ? size * .654 : size, size); geo.rotateY(Math.PI);   // the tiger relief is 1742 × 2664
    const mat = new THREE.MeshPhysicalMaterial({ map, normalMap: nmap, normalScale: new THREE.Vector2(1.5, 1.5), color: em.id === 'tiger' ? '#ffffff' : emHex, transparent: true, alphaTest: .35,
      metalness: em.id === 'tiger' ? .55 : .95, roughness: .22, clearcoat: .5, envMapIntensity: 1.5 });
    if (!mount) { const sh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, color: '#000', transparent: true, opacity: .45, depthWrite: false })); sh.position.set(cx - .6, cy - 1.2, emb.z); g.add(sh); }
    const m = new THREE.Mesh(geo, mat); m.position.set(cx, cy, z); g.add(m);
    if (em.diamonds) {   // pavé: brilliant points over the emblem
      const pts = memo(`dia:${em.id}:${em.sign}:${em.mono}`, () => { const c = em.id === 'tiger' ? null : emblemCanvas(em.id, { sign: em.sign, mono: em.mono }); const out = [];
        if (!c) { for (let i = 0; i < 70; i++) out.push([(Math.random() - .5) * .7, (Math.random() - .5) * .8]); return out; }
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let y = 16; y < c.height; y += 34) for (let x = 16 + (y / 34 % 2) * 17; x < c.width; x += 34) if (d[(y * c.width + x) * 4 + 3] > 200) out.push([x / c.width - .5, .5 - y / c.height]); return out; });
      const gem = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0, transmission: .6, ior: 2.4, iridescence: .6, clearcoat: 1, emissive: '#ffffff', emissiveIntensity: .25 });
      const sg = new THREE.SphereGeometry(.42 * S * size / (46 * S), 12, 8), inst = new THREE.InstancedMesh(sg, gem, pts.length), o = new THREE.Object3D();
      pts.forEach(([a, b], i) => { o.position.set(m.position.x - a * size, m.position.y + b * size, m.position.z - .25); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); }); g.add(inst);
    }
  }
  // the nameplate, with the customer's name cut into it
  const P = cfg.plate;
  if (!cfg.design && P && P.id !== 'none' && emb) {
    const w = { standard: 34, baguette: 46, cartouche: 40, shield: 26 }[P.id] * S * Math.min(1, emb.w / (68 * S)), h = { standard: 11, baguette: 7, cartouche: 14, shield: 18 }[P.id] * S;
    let sh; if (P.id === 'cartouche') { sh = new THREE.Shape(); sh.absellipse(0, 0, w / 2, h / 2, 0, Math.PI * 2); }
    else if (P.id === 'shield') { sh = new THREE.Shape(); sh.moveTo(-w / 2, h / 2); sh.lineTo(w / 2, h / 2); sh.lineTo(w / 2, -h * .05); sh.quadraticCurveTo(w / 2, -h * .38, 0, -h / 2); sh.quadraticCurveTo(-w / 2, -h * .38, -w / 2, -h * .05); sh.closePath(); }
    else sh = rr(w, h, P.id === 'baguette' ? h / 2 : h * .25);
    const y = emb.y - emb.h * .33, pmat = metal(cfg.emblem?.metal?.hex || cfg.frame.hex); pmat.roughness = .2;
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .6, bevelEnabled: true, bevelSize: .3, bevelThickness: .3, bevelSegments: 4, curveSegments: 36 }), pmat);
    plate.rotation.y = Math.PI; plate.position.set(emb.x, y, emb.z); g.add(plate);
    if (P.id === 'cartouche') { const bar = new THREE.Mesh(new THREE.BoxGeometry(w * .7, .9 * S, .8), pmat); bar.position.set(emb.x, y - h / 2 - 1.4 * S, emb.z - .3); g.add(bar); }
    const text = cfg.plateText || 'GILTRO', c = cfg.plateText ? engraveCanvas(text, { font: '600 120px "Cormorant Garamond", Georgia, serif', spacing: 8 }) : wmC;
    const tw = Math.min(w * .78, (h * .48) * c.width / c.height), geo = new THREE.PlaneGeometry(tw, tw * c.height / c.width); geo.rotateY(Math.PI);
    const tm = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex(c), color: pmat.color, transparent: true, metalness: .8, roughness: .46, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
    tm.position.set(emb.x, y, emb.z - .95); g.add(tm);
  }
  // the screen side: black glass and the island
  const scr = new THREE.Mesh(new THREE.ShapeGeometry(rr(W - 2.6, H - 2.6, R - 1.3), 48), new THREE.MeshPhysicalMaterial({ color: '#050506', roughness: .05, clearcoat: 1 }));
  scr.position.z = D / 2 + .02; g.add(scr);
  const isl = new THREE.Mesh(new THREE.ShapeGeometry(rr(19 * S, 5.6 * S, 2.8 * S, 0, H / 2 - 9 * S), 24), new THREE.MeshBasicMaterial({ color: '#000' })); isl.position.z = D / 2 + .05; g.add(isl);
  for (const [x0, y0, h0] of [[W / 2 + .35, 32, 14], [W / 2 + .35, 10, 9], [-W / 2 - .35, 36, 7], [-W / 2 - .35, 22, 11]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, h0 * S, 2.6), frame); b.position.set(x0, y0 * S, 0); g.add(b); }
  return g;
}

// ── the live viewer ────────────────────────────────────────────────────────────────────────────────────────────────
export function createViewer(el) {
  const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08; renderer.outputColorSpace = THREE.SRGBColorSpace;   // neutral: gold stays gold, leather keeps its colour
  const scene = new THREE.Scene(); scene.environment = studioEnv(renderer); addLights(scene);
  const cam = new THREE.PerspectiveCamera(24, 1, 1, 4000), controls = new OrbitControls(cam, el);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.enablePan = false; controls.minDistance = 200; controls.maxDistance = 1000;
  controls.autoRotate = true; controls.autoRotateSpeed = .8;
  cam.position.set(-250, 50, -510); controls.update();   // the whole phone in view on a wide or a tall stage
  let group = null, anim = null, idle = 0, visible = true;
  // a soft shadow under the phone, as on a studio table (it stays put while the phone turns)
  const shTex = memo('shadow', () => { const c = canvas(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.45, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return tex(c, false); });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, toneMapped: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  el.addEventListener('pointerdown', () => { controls.autoRotate = false; idle = performance.now(); });
  const size = () => { const r = el.getBoundingClientRect(); if (!r.width) return; renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(el); size();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(el);
  renderer.setAnimationLoop(t => {
    if (!visible) return;
    if (!controls.autoRotate && idle && t - idle > 9000) controls.autoRotate = true;
    if (anim) { const k = Math.min(1, (t - anim.t0) / 650), e = 1 - (1 - k) ** 3; cam.position.lerpVectors(anim.from, anim.to, e); if (k >= 1) anim = null; }
    controls.update(); renderer.render(scene, cam);
  });
  return {
    set(cfg) {
      const next = buildPhone(cfg);
      if (group) { scene.remove(group); group.traverse(o => { o.geometry?.dispose?.(); }); }
      group = next; scene.add(group);
      const [W, H] = cfg.model.body; shadow.position.y = -H / 2 - 3; shadow.scale.set(W * 2.1, W * 1.1, 1);
    },
    view(name) {
      const d = cam.position.length() || 440, to = { back: [0, 0, -1], front: [0, .05, 1], side: [1, .05, 0], three: [-.45, .1, -.9], camera: [-.25, .35, -.55] }[name] || [0, 0, -1];
      const v = new THREE.Vector3(...to).normalize().multiplyScalar(name === 'camera' ? 300 : Math.max(560, d));
      controls.autoRotate = false; idle = performance.now(); anim = { from: cam.position.clone(), to: v, t0: performance.now() };
    },
    snapshot: () => renderer.domElement.toDataURL('image/jpeg', .9),
  };
}

// ── a studio photo of a build (the curated builds' cards): dark studio, a band of light behind, a mirror floor ────────
// o: w, h (pixels), yaw (radians; + shows the left edge as seen from the back), fov, fill (phone height / picture height)
export async function renderStill(cfg, o = {}) {
  const Wp = o.w || 1200, Hp = o.h || 1600, cv = canvas(Wp, Hp);
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(Wp, Hp, false); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = o.exposure || 1.08; r.outputColorSpace = THREE.SRGBColorSpace;
  r.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(); scene.environment = studioEnv(r); addLights(scene);
  const phone = buildPhone(cfg); await ready(); await document.fonts?.ready;
  const PH = cfg.model.body[1], yaw = o.yaw ?? .55;
  const holder = new THREE.Group(); holder.add(phone); holder.rotation.y = yaw; scene.add(holder);   // the back faces -z, toward the camera and the lights
  // the camera: level with the phone's middle, slightly above, framing it to `fill` of the picture with the floor below
  const fov = o.fov || 18, cam = new THREE.PerspectiveCamera(fov, Wp / Hp, 1, 6000), fill = o.fill || .75;
  const dist = (PH / fill) / (2 * Math.tan(fov / 2 * Math.PI / 180)); cam.position.set(0, PH * .05, -dist); cam.lookAt(0, -PH * .06, 0); cam.updateMatrixWorld();
  r.render(scene, cam); const front = canvas(Wp, Hp); front.getContext('2d').drawImage(cv, 0, 0);
  holder.scale.y = -1; holder.position.y = -PH; r.render(scene, cam); const refl = canvas(Wp, Hp); refl.getContext('2d').drawImage(cv, 0, 0);
  const floorY = (() => { const v = new THREE.Vector3(0, -PH / 2, 0).project(cam); return (1 - v.y) / 2 * Hp; })();
  r.dispose(); r.forceContextLoss?.();
  // the picture: backdrop, light band, floor, the reflection fading away, a soft contact shadow, the phone
  const out = canvas(Wp, Hp), x = out.getContext('2d'), band = o.band ?? floorY - Hp * .2;
  let gr = x.createLinearGradient(0, 0, 0, Hp); gr.addColorStop(0, '#0b0b0d'); gr.addColorStop(band / Hp * .6, '#121316'); gr.addColorStop(band / Hp, '#1b1c20'); gr.addColorStop(floorY / Hp, '#0d0d0f'); gr.addColorStop(1, '#030303');
  x.fillStyle = gr; x.fillRect(0, 0, Wp, Hp);
  const glow = (cy, ry, a, col = '220,224,230') => { x.save(); x.translate(Wp / 2, cy); x.scale(1, ry / (Wp * .9)); const g2 = x.createRadialGradient(0, 0, 0, 0, 0, Wp * .9);
    g2.addColorStop(0, `rgba(${col},${a})`); g2.addColorStop(.45, `rgba(${col},${a * .45})`); g2.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g2; x.fillRect(-Wp, -Wp * .9, Wp * 2, Wp * 1.8); x.restore(); };
  glow(band, Hp * .055, .55); glow(band, Hp * .14, .16); glow(band + (floorY - band) * 2, Hp * .05, .12);   // the band and its reflection on the floor
  const side = x.createLinearGradient(0, 0, Wp, 0); side.addColorStop(0, 'rgba(0,0,0,.55)'); side.addColorStop(.22, 'rgba(0,0,0,0)'); side.addColorStop(.78, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(0,0,0,.55)');
  x.fillStyle = side; x.fillRect(0, 0, Wp, Hp);
  const rf = canvas(Wp, Hp), rx = rf.getContext('2d'); rx.drawImage(refl, 0, 0); rx.globalCompositeOperation = 'destination-in';
  const fade = rx.createLinearGradient(0, floorY, 0, floorY + Hp * .2); fade.addColorStop(0, 'rgba(0,0,0,.42)'); fade.addColorStop(.5, 'rgba(0,0,0,.12)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
  rx.fillStyle = fade; rx.fillRect(0, 0, Wp, Hp); x.drawImage(rf, 0, 0);
  x.save(); x.translate(Wp / 2, floorY); x.scale(1, .08); const sh = x.createRadialGradient(0, 0, 0, 0, 0, Wp * .28); sh.addColorStop(0, 'rgba(0,0,0,.75)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = sh; x.fillRect(-Wp, -Wp, Wp * 2, Wp * 2); x.restore();
  x.drawImage(front, 0, 0);
  const vg = x.createRadialGradient(Wp / 2, Hp * .48, Hp * .3, Wp / 2, Hp * .5, Hp * .85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = vg; x.fillRect(0, 0, Wp, Hp);
  return out;
}

// ── material swatches (2026-12-04, after Jacob & Co.'s configurator): each option shown as a small sphere of the real
// material, lit by the same studio as the phone; rendered one at a time on one small canvas, kept as images
let SW = null, swQueue = Promise.resolve();
const swCache = new Map();
function swatchMaterial(kind, a, b) {
  if (kind === 'metal') return new THREE.MeshPhysicalMaterial({ color: pbr(a), metalness: 1, roughness: Math.max(.24, finish(a, .24)) });   // a little softer than the phone: a calm jeweller's ball
  if (kind === 'brushed') return new THREE.MeshPhysicalMaterial({ color: a, metalness: 1, roughness: .32 });
  if (kind === 'hide') return leatherMat(a, b) || new THREE.MeshPhysicalMaterial({ color: b, roughness: .55, clearcoat: .3, sheen: .3 });
  if (kind === 'suede') return new THREE.MeshPhysicalMaterial({ color: a, roughness: .95, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(a).lerp(new THREE.Color('#fff'), .35) });
  if (kind === 'enamel') return new THREE.MeshPhysicalMaterial({ color: a, roughness: .08, clearcoat: 1, clearcoatRoughness: .03 });
  return new THREE.MeshPhysicalMaterial({ color: a || '#888', roughness: .5 });
}
export function swatch(key) {
  if (swCache.has(key)) return swCache.get(key);
  const job = swQueue.then(async () => {
    if (!SW) { const cv = canvas(160, 160), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setPixelRatio(1); r.setSize(160, 160, false); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.1; r.outputColorSpace = THREE.SRGBColorSpace; r.setClearColor(0, 0);
      const scene = new THREE.Scene(); scene.environment = studioEnv(r); addLights(scene);
      const cam = new THREE.PerspectiveCamera(20, 1, .1, 100); cam.position.set(-1.2, .9, -6.2); cam.lookAt(0, 0, 0);
      const mesh = new THREE.Mesh(scaleUV(new THREE.SphereGeometry(1, 96, 64), 2.2, 1.1)); scene.add(mesh); SW = { r, scene, cam, mesh }; }
    const [kind, a, b] = key.split('|'); const m = swatchMaterial(kind, a, b); SW.mesh.material = m;
    await ready(); SW.r.render(SW.scene, SW.cam); const url = SW.r.domElement.toDataURL('image/png'); m.dispose(); return url;
  });
  swQueue = job.catch(() => {}); swCache.set(key, job); return job;
}
