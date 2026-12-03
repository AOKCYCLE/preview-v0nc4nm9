// Original vector art: brand glyphs, the logo mark, and stylised product illustrations
// for categories that are not rendered in 3D. No third-party logos or photos.

export const ACCENT_HEX = { gold: '#C8A96E', lapis: '#5F7FC2', emerald: '#2F8A63', teal: '#5FA8A3', crimson: '#A8424C', ivory: '#EDE5D3', amethyst: '#9B86D6' };
const hex = a => ACCENT_HEX[a] || a || ACCENT_HEX.gold;

// Glyph paths in a -1..1 box (stroked). Mirrors drawGlyph() in pc3d.js.
export const GLYPHS = {
  ankh:    '<ellipse cx="0" cy="-.42" rx=".22" ry=".3"/><path d="M0 -.12V.9M-.44 .02H.44"/>',
  eye:     '<path d="M-.72 0Q0 -.56 .72 0Q0 .46 -.72 0Z"/><circle cx="0" cy="0" r=".16"/><path d="M-.1 .32L-.16 .82M.2 .3Q.46 .78 .74 .6M-.76 -.36Q0 -.78 .76 -.42"/>',
  djed:    '<path d="M-.18 .9V-.2M.18 .9V-.2M-.46 -.2H.46M-.46 -.38H.46M-.46 -.56H.46M-.46 -.74H.46M-.34 .9H.34"/>',
  moon:    '<circle cx="0" cy="-.3" r=".3"/><path d="M-.58 -.2Q0 .62 .58 -.2M0 .2V.9M-.26 .9H.26"/>',
  was:     '<path d="M0 .9V-.52L.34 -.74L.16 -.9M-.18 .9L0 .7L.18 .9"/>',
  feather: '<path d="M0 .9V-.6Q.34 -.8 .1 -.92M0 -.5Q.36 -.1 0 .5M0 -.5Q-.36 -.1 0 .5"/>',
  // Seshat's emblem: a seven-pointed star on a stalk, under a bow
  seshat:  '<path d="M0 .9V-.12M0 -.42L0 -.72M0 -.42L.24 -.6M0 -.42L.29 -.35M0 -.42L.13 -.15M0 -.42L-.13 -.15M0 -.42L-.29 -.35M0 -.42L-.24 -.6M-.42 -.86Q0 -.62 .42 -.86"/>',
};

export function glyph(type, { size = 28, stroke = 1.6, cls = '' } = {}) {
  return `<svg class="glyph ${cls}" viewBox="-1 -1 2 2" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${stroke / size * 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[type] || GLYPHS.ankh}</svg>`;
}

// The GILTRO logo (owner, 2026-12-01: "a better minimalist logo, like Porsche, HYPERPC" → directions A + B): the
// wordmark in extended geometric capitals, one stroke weight, its O still a power button — a notch and one lime line —
// and the G monogram with a lime "power LED" dot. tools/brand/make_icons.py draws the same paths for the icons, the
// tab icon and the share image. The lime is the only colour (.logo-led, .wm-line in obsidian.css).
export const G_PATH = 'M92 36A28 28 0 0 0 64 8H36A28 28 0 0 0 8 36V64A28 28 0 0 0 36 92H64A28 28 0 0 0 92 64V54H58';
export const LOGO = `<svg class="logo-mark" viewBox="0 0 100 100" width="26" height="26" fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="miter" aria-hidden="true"><path d="${G_PATH}"/><circle class="logo-led" cx="45" cy="54" r="7" fill="#B7F34A" stroke="none"/></svg>`;
// polished the same day (owner: "polish it first"): letter pairs spaced by eye, the R's leg turning down at the G and O's
// radius, a wider notch in the O so the power line reads when small
const WM_PATH = 'M122 36A28 28 0 0 0 94 8H36A28 28 0 0 0 8 36V64A28 28 0 0 0 36 92H94A28 28 0 0 0 122 64V54H74M168 0V100M220 0V92H320'
  + 'M328 8H438M383 8V100M470 100V8H548A26 26 0 0 1 548 60H470M534 60H548A26 26 0 0 1 574 86V100'
  + 'M689 8H702A28 28 0 0 1 730 36V64A28 28 0 0 1 702 92H644A28 28 0 0 1 616 64V36A28 28 0 0 1 644 8H657';
export function wordmark(name) {
  const n = String(name || ''), safe = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  if (n.toUpperCase() !== 'GILTRO') return safe(n);   // another brand name: plain text
  return `<svg class="wm wm-svg" role="img" aria-label="${safe(n)}" viewBox="0 -2 738 102" fill="none" stroke="currentColor" stroke-width="16"><path d="${WM_PATH}"/><path class="wm-line" d="M673 -2V44" stroke="#B7F34A"/></svg>`;
}

let uid = 0;
export function productSVG(art, accent) {
  const a = hex(accent), id = `g${++uid}`;
  const defs = `<defs>
    <linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a42"/><stop offset="1" stop-color="#121216"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}" stop-opacity=".95"/><stop offset=".45" stop-color="#17112a"/><stop offset="1" stop-color="#050508"/></linearGradient>
    <radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${a}" stop-opacity=".55"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>`;
  const shadow = `<ellipse cx="200" cy="268" rx="130" ry="9" fill="#000" opacity=".55"/>`;
  const glow = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}g)"/>`;
  let body = '';
  switch (art) {
    case 'monitor':
      body = `${glow(200, 140, 190, 120)}${shadow}
        <path d="M184 214h32l9 46h-50z" fill="url(#${id}m)"/><rect x="138" y="256" width="124" height="9" rx="4.5" fill="url(#${id}m)"/>
        <rect x="34" y="34" width="332" height="190" rx="9" fill="#0b0b0f" stroke="#2c2c35"/>
        <rect x="41" y="41" width="318" height="172" rx="4" fill="url(#${id}s)"/>
        <path d="M41 168C110 120 190 190 359 112V213H41z" fill="${a}" opacity=".16"/><path d="M41 190C140 150 230 200 359 150" stroke="${a}" stroke-opacity=".5" fill="none"/>
        <path d="M60 41h120L120 213H41V100z" fill="url(#${id}h)"/>
        <rect x="185" y="219" width="30" height="2" rx="1" fill="${a}"/>`; break;
    case 'laptop':
      body = `${glow(200, 150, 190, 110)}${shadow}
        <path d="M78 46h244a8 8 0 0 1 8 8v160H70V54a8 8 0 0 1 8-8z" fill="#0b0b0f" stroke="#2c2c35"/>
        <rect x="80" y="56" width="240" height="150" rx="3" fill="url(#${id}s)"/>
        <path d="M80 160c60-40 120 20 240-50v96H80z" fill="${a}" opacity=".16"/><path d="M96 56h90L130 206H80V90z" fill="url(#${id}h)"/>
        <path d="M40 214h320l-16 34H56z" fill="url(#${id}m)"/><path d="M40 214h320" stroke="${a}" stroke-width="2"/>
        <rect x="170" y="238" width="60" height="4" rx="2" fill="#000" opacity=".4"/>`; break;
    case 'keyboard': {
      let keys = '';
      for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) {
        if (r === 4 && c > 3 && c < 10) { if (c === 4) keys += `<rect x="${92 + 4 * 17}" y="${108 + r * 21}" width="${6 * 17 - 3}" height="17" rx="3" fill="#1d1d24"/>`; continue; }
        keys += `<rect x="${92 + c * 17}" y="${108 + r * 21}" width="14" height="17" rx="3" fill="#1d1d24" stroke="#2c2c36" stroke-width=".6"/>`;
      }
      body = `${glow(200, 170, 200, 90)}${shadow}
        <g transform="translate(0 10) skewX(-8)"><rect x="80" y="96" width="262" height="132" rx="12" fill="url(#${id}m)" stroke="#33333d"/>${keys}
        <rect x="86" y="222" width="250" height="3" rx="1.5" fill="${a}"/></g>`; break; }
    case 'mouse':
      body = `${glow(200, 150, 150, 120)}${shadow}
        <path d="M200 40c56 0 82 52 82 112 0 70-34 108-82 108s-82-38-82-108c0-60 26-112 82-112z" fill="url(#${id}m)" stroke="#34343e"/>
        <path d="M200 42v76" stroke="#060608" stroke-width="3"/><rect x="194" y="70" width="12" height="28" rx="6" fill="#0a0a0d" stroke="${a}"/>
        <path d="M126 170c10 50 40 84 74 86 34-2 64-36 74-86" stroke="${a}" stroke-width="2.5" fill="none" opacity=".9"/>
        <path d="M150 70c10-18 26-26 40-28" stroke="#fff" stroke-opacity=".18" stroke-width="6" stroke-linecap="round" fill="none"/>`; break;
    case 'headset':
      body = `${glow(200, 150, 170, 120)}${shadow}
        <path d="M108 160c0-74 40-118 92-118s92 44 92 118" stroke="url(#${id}m)" stroke-width="18" fill="none" stroke-linecap="round"/>
        <path d="M108 160c0-74 40-118 92-118s92 44 92 118" stroke="${a}" stroke-opacity=".6" stroke-width="2" fill="none"/>
        <rect x="76" y="140" width="64" height="104" rx="30" fill="url(#${id}m)" stroke="#36363f"/><rect x="260" y="140" width="64" height="104" rx="30" fill="url(#${id}m)" stroke="#36363f"/>
        <ellipse cx="108" cy="192" rx="18" ry="34" fill="none" stroke="${a}" stroke-width="2.5"/><ellipse cx="292" cy="192" rx="18" ry="34" fill="none" stroke="${a}" stroke-width="2.5"/>`; break;
    case 'mat': {
      let g = ''; const types = Object.keys(GLYPHS);
      for (let i = 0; i < 9; i++) g += `<g transform="translate(${86 + i * 29} 150) scale(10)" stroke="${a}" stroke-opacity=".55" stroke-width=".1" fill="none">${GLYPHS[types[i % types.length]]}</g>`;
      body = `${glow(200, 160, 200, 80)}${shadow}<g transform="translate(0 6) skewX(-12)">
        <rect x="70" y="100" width="290" height="120" rx="12" fill="#0d0d11" stroke="${a}" stroke-opacity=".7" stroke-width="2"/>
        <path d="M82 120h266M82 200h266" stroke="${a}" stroke-opacity=".25"/>${g}</g>`; break; }
    case 'glyph':
      body = `${glow(200, 150, 140, 120)}${shadow}<circle cx="200" cy="148" r="96" fill="url(#${id}m)" stroke="${a}" stroke-width="3"/>
        <circle cx="200" cy="148" r="84" fill="none" stroke="${a}" stroke-opacity=".35"/>
        <g transform="translate(200 148) scale(58)" stroke="${a}" stroke-width=".07" fill="none" stroke-linecap="round">${GLYPHS.ankh}</g>`; break;
    case 'shield':   // extended warranty (cart line)
      body = `${glow(200, 145, 150, 120)}${shadow}<path d="M200 38l92 32v66c0 58-40 100-92 120-52-20-92-62-92-120V70z" fill="url(#${id}m)" stroke="${a}" stroke-width="3"/>
        <path d="M200 58l74 26v54c0 46-31 81-74 98-43-17-74-52-74-98V84z" fill="none" stroke="${a}" stroke-opacity=".35"/>
        <path d="M164 148l26 26 48-54" fill="none" stroke="${a}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`; break;
  }
  return `<svg class="art" viewBox="0 0 400 290" role="img" aria-hidden="true">${defs}${body}</svg>`;
}

// Generic phone render (front + back). Deliberately no maker logos.
export function phoneArt({ c1 = '#2c2c2f', c2 = '#0f0f10', cams = 3, lux = null } = {}) {
  const lenses = Array.from({ length: cams }, () => '<i></i>').join('');
  // Luxury editions: engraved emblem + gilded camera ring on the back, emblem as the lock screen.
  const emblem = lux ? `<div class="ph-emblem">${glyph(lux, { size: 64, stroke: 2.2 })}</div>` : '';
  return `<div class="phone-art${lux ? ' lux' : ''}" style="--p1:${c1};--p2:${c2}">
    <div class="ph ph-back"><div class="ph-cam c${cams}">${lenses}<b></b></div>${emblem}</div>
    <div class="ph ph-front"><div class="ph-screen">${lux ? `<div class="ph-emblem">${glyph(lux, { size: 40, stroke: 1.6 })}</div>` : ''}</div><div class="ph-island"></div></div>
  </div>`;
}
