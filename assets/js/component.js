// Component product page (imported catalogue): layout after the reference brand pages —
// gallery left (live 3D + angle thumbnails), buy panel right (model, subtitle, colour pills, price, CTA,
// Key Specs / Dimensions / Inside the Box / Warranty / Resources), then scroll sections: exploded view where
// every part separates as you scroll, a measured drawing, key numbers, the maker's resources and related items.
// Images are ORIGINAL 3D renders (no brand photos are copied); every product keeps a replaceable image field.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js/+esm';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js/+esm';
import { buildObject } from './pc3d.js?v=5ac0d30fa3';
import { pageQty, initPage, $, $$, t, esc, money, taxNote, mediaHTML, hydrateMedia, productCard, refreshPrices, cart, flyToCart, toast, ICON, stockLabel, reduceMotion, colourName, cardName, controlled, complianceHTML } from './ui.js?v=5ac0d30fa3';
import { PRODUCTS, byId, cat, GROUPS, optionsFor, optionPick, COLOUR_HEX } from './catalog.js?v=5ac0d30fa3';
import { BRAND } from './config.js?v=5ac0d30fa3';
import { numLocale } from './i18n.js?v=5ac0d30fa3';
import { familyOf, familyKey } from './families.js?v=5ac0d30fa3';

// A video poster that fails to load falls back to the video's own thumbnail (data-fallback). One listener instead of
// inline onerror attributes, so the page's Content-Security-Policy can forbid inline script.
document.addEventListener('error', e => { const img = e.target; if (img?.tagName === 'IMG' && img.dataset.fallback) { const f = img.dataset.fallback; delete img.dataset.fallback; img.src = f; } }, true);
import { WTY_BASE, wtyEligible, wtyFee, yearsTxt, wtyGroupHTML, renderWty, wtyCartLine } from './warranty.js?v=5ac0d30fa3';
import { hasPower, powerHTML, mountPower } from './power.js?v=5ac0d30fa3';
import { inCmp } from './compare.js?v=5ac0d30fa3';
import { tr as trCmp } from './i18n.js?v=5ac0d30fa3';
import * as UI from './ui.js?v=5ac0d30fa3';                 // UI.srcsetOf (namespace: an older ui.js still loads)
import { openZoom, zoomLabel } from './zoom.js?v=5ac0d30fa3';   // the 4K zoom (owner, 2026-11-29: "all the images 4K crispy")
// the product photo is about 660 px wide on a computer and nearly the screen's width on a phone
const PAGE_SIZES = '(max-width: 900px) 84vw, 660px';
const srcsetOf = src => UI.srcsetOf?.(src) || '';
const photoSet = (src, sizes) => { const s = srcsetOf(src); return s ? ` srcset="${esc(s)}" sizes="${sizes}"` : ''; };

initPage();
const q = new URLSearchParams(location.search || document.querySelector('meta[name="sekhem-page"]')?.content || '');   // a real product page names its product in a meta tag
let P = byId(q.get('id'));   // switches in place when a spec option is picked (same model family, same category)
const C = cat(P.cat);
// Official brand videos (data/catalog/videos.json — uploader verified as the brand's own channel).
const VIDEOS = await fetch(new URL('../../data/catalog/videos.json?v=5ac0d30fa3', import.meta.url)).then(r => (r.ok ? r.json() : { videos: [] })).catch(() => ({ videos: [] }));
const videoHit = (v, name) => (v.pattern ? new RegExp(v.pattern, 'i').test(name) : name.toUpperCase().includes(v.match.toUpperCase()));
const videosFor = p => VIDEOS.videos.find(v => videoHit(v, p.name))?.items || [];
// Which official videos passed the premium gate (tools/catalog/video_quality.py: 1080p+ brand files, HD YouTube).
const VQ = await fetch(new URL('../../data/catalog/video-quality.json?v=5ac0d30fa3', import.meta.url)).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
const canEmbed = window.top === window;   // embedded players are blocked inside sandboxed previews; link out there
let V = P.cv ? P.cv.find(v => v.id === q.get('id')) || P.cv[0] : null;   // selected colour edition
const cur = () => ({ ...P, ...(V || {}) });
// Speed (owner, 2026-11-28): the maker's full spec sheet, description and videos are one small file per product
// (data/catalog/details/<id>.json, written by the publisher), so the shop never downloads every product's sheet — only
// the filter rows stay in the catalogue. A product page loads its own sheet before drawing (and the next one on a switch).
const DETAIL = new Map();
const detailOf = o => {
  if (!o?.maker?.slim) return Promise.resolve();
  if (!DETAIL.has(o.id)) DETAIL.set(o.id, fetch(new URL(`../../data/catalog/details/${encodeURIComponent(o.id)}.json?v=5ac0d30fa3`, import.meta.url)).then(r => (r.ok ? r.json() : null)).catch(() => null));
  return DETAIL.get(o.id).then(d => { if (d?.maker) o.maker = d.maker; });
};
const details = () => Promise.all([detailOf(P), detailOf(V)]);
// Extended warranty (warranty.js): electronics over AED 500, chairs and cases excluded. The choice carries over when
// another spec or colour of the same model is picked.
let wtyYears = WTY_BASE;
const wtyOn = p => wtyEligible(p.cat, p.price);
const wtyNow = p => (wtyOn(p) ? wtyFee(p.price, wtyYears) : 0);
function paintPrice(p) {
  const el = $('[data-cp-total]'); if (!el || p.price == null) return;
  const w = wtyNow(p); el.dataset.price = p.price + w; el.textContent = money(p.price + w);
  const n = $('[data-cp-wty-note]'); if (n) { n.hidden = !w; n.textContent = w ? t('cp.wtyNote', 'Includes {y} warranty (+{x})', { y: yearsTxt(wtyYears), x: money(w) }) : ''; }
}

// ── Naming: "NZXT H5 Flow (2024)" + "Compact Mid-Tower Airflow Case" ─────────────────────────────────────
const DESCRIPTOR = /\b(\d+(\.\d+)?"|Gaming Laptop|Gaming Monitor|eSports Monitor|Mobile Workstation|AMD AM[45]|AMD sTR5|Intel LGA\d+|High-Performance|Pro-Grade|Extreme Performance|Desktop|Compact|Mid-Tower|Full-Tower|Dual-Chamber|Panoramic|Mini-ITX|Micro-ATX|MicroATX|E-ATX|ATX|CEB|Graphics Card|All-in-One|CPU Cooler|CPU Water|Single-Tower|Dual-Tower|Low-Profile|Low-Height|Premium|Internal|Portable|PCIe|Case Fans?|Power Supply|Thermal|Motherboard|Memory|DDR[45]|\d+(\.\d+)?\s?(GB|TB|W|mm)\b|80 PLUS|Processor|Workstation|Professional|Tempered|Mesh|Airflow|Vertical|Pump|Radiator|Fitting|Hard Tube|Wi-Fi|Encrypted|Starter Kit|Twin Pack|Triple Pack)/i;
function splitName(name) {
  const head = name.replace(/,\s*(Snow |Chalk |Matte |Charcoal )?(White|Black)\s*$/i, '');
  const first = head.split(',')[0];
  const m = first.match(DESCRIPTOR);
  const cut = m && m.index > 6 ? m.index : first.length;
  const model = first.slice(0, cut).trim().replace(/[,|-]\s*$/, '');
  const sub = (first.slice(cut) + head.slice(first.length)).replace(/^[\s,]+/, '').trim();
  return { model, sub: sub || C?.en || '' };
}

// ── Brand resources (official sites; links open the maker's own pages) ─────────────────────────────────────
const DOMAIN = { AMD: 'amd.com', Intel: 'intel.com', NVIDIA: 'nvidia.com', ASUS: 'asus.com', MSI: 'msi.com', GIGABYTE: 'gigabyte.com', CORSAIR: 'corsair.com',
  'G.SKILL': 'gskill.com', Kingston: 'kingston.com', Samsung: 'samsung.com', Noctua: 'noctua.at', 'be quiet!': 'bequiet.com', 'Cooler Master': 'coolermaster.com',
  DeepCool: 'deepcool.com', EK: 'ekwb.com', 'Fractal Design': 'fractal-design.com', HYTE: 'hyte.com', 'Lian Li': 'lian-li.com', NZXT: 'nzxt.com', PNY: 'pny.com', Thermaltake: 'thermaltake.com' };
const enc = s => encodeURIComponent(s);
const resources = (p, model) => {
  const d = DOMAIN[p.brand], key = `${model}${p.mpn ? ' ' + p.mpn : ''}`;
  return [
    [t('cp.resOfficial', 'Official product page'), `https://www.google.com/search?q=${enc(`site:${d || ''} ${key}`)}`, d || p.brand],
    [t('cp.resManual', 'Manuals, drivers & downloads'), `https://www.google.com/search?q=${enc(`site:${d || ''} ${model} manual support`)}`, t('cp.resSupport', 'Support')],
    [t('cp.resCompare', 'Compare in our PC builder'), builderHref(p), BRAND.name],
  ];
};
const builderHref = p => p.part ? (p.part.cat === 'extras' ? `configure.html?x=${enc(p.part.id)}*1&step=extras` : `configure.html?b=${p.part.cat}:${enc(p.part.id)}&step=${p.part.cat}`) : 'configure.html';

// ── Dimensions: manufacturer specs where known, otherwise the form-factor standard (labelled) ─────────────
function dims(p) {
  const a = p.attrs || {}, out = [], std = t('cp.std', 'form-factor standard');
  const add = (label, value, note) => value && out.push({ label, value, note });
  switch (p.kind) {
    case 'gpu':
      add(t('cp.len', 'Length'), a.length ? `${a.length} mm` : null, t('cp.mfr', 'manufacturer spec'));
      add(t('cp.thick', 'Thickness'), a.slots ? `≈ ${Math.round(a.slots * 20.32)} mm (${a.slots}-slot)` : null, t('cp.slotCalc', 'from slot width × 20.32 mm'));
      if (!a.length) add(t('cp.len', 'Length'), t('cp.tbc', 'To be confirmed'), t('cp.verify', 'check the spec sheet')); break;
    case 'mobo': add(t('cp.board', 'Board size'), { ATX: '305 × 244 mm', mATX: '244 × 244 mm', ITX: '170 × 170 mm', 'E-ATX': '305 × 330 mm' }[a.form], `${a.form} ${std}`); break;
    case 'ram': add(t('cp.module', 'Module length'), /SO-DIMM/.test(a.type) ? '69.6 mm' : '133.35 mm', `${/SO-DIMM/.test(a.type) ? 'SO-DIMM' : 'DIMM'} ${std}`); add(t('cp.height', 'Height'), t('cp.tbc', 'To be confirmed'), t('cp.verify', 'check the spec sheet')); break;
    case 'storage': add(t('cp.size', 'Size'), { 'M.2 2280': '22 × 80 mm', '2.5"': '100 × 69.85 × 7 mm' }[a.form] || null, `${a.form} ${std}`); break;
    case 'cpu': add(t('cp.pkg', 'Package'), { AM4: '40 × 40 mm', AM5: '40 × 40 mm', LGA1700: '45 × 37.5 mm', LGA1851: '45 × 37.5 mm' }[a.socket] || null, `${a.socket} ${std}`); break;
    case 'psu': add(t('cp.size', 'Size'), { ATX: '150 × 86 mm (W × H), length varies', SFX: '125 × 63.5 × 100 mm', 'SFX-L': '125 × 63.5 × 130 mm' }[a.form], `${a.form} ${std}`); break;
    case 'cooler':
      if (a.type === 'aio') add(t('cp.rad', 'Radiator'), `${a.rad} mm class (${a.rad / 120 === Math.round(a.rad / 120) ? `${a.rad / 120} × 120 mm` : `${a.rad / 140} × 140 mm`} fans)`, t('cp.mfr', 'manufacturer spec'));
      else add(t('cp.height', 'Height'), a.height ? `${a.height} mm` : null, t('cp.mfr', 'manufacturer spec')); break;
    case 'case':
      add(t('cp.maxGpu', 'Max GPU length'), a.maxGpu ? `${a.maxGpu} mm` : null, t('cp.mfr', 'manufacturer spec'));
      add(t('cp.maxCooler', 'Max CPU cooler height'), a.maxCooler ? `${a.maxCooler} mm` : null, t('cp.mfr', 'manufacturer spec'));
      add(t('cp.maxRad', 'Largest radiator'), a.rads?.length ? `${Math.max(...a.rads)} mm` : t('cp.none', 'None'), t('cp.mfr', 'manufacturer spec'));
      if (!p.size?.w) add(t('cp.ext', 'External dimensions'), t('cp.tbc', 'To be confirmed'), t('cp.verify', 'check the spec sheet')); break;
    case 'fan': add(t('cp.frame', 'Frame'), `${a.size} × ${a.size} mm`, t('cp.fanStd', 'fan size standard')); break;
  }
  // the maker's own size and weight, and the box it ships in — the same numbers the admin edits and the courier is
  // quoted on (backend/shipping.py: billed weight = the greater of the packed weight and L × W × H ÷ 5000)
  const n = x => (Math.round(x * 10) / 10).toLocaleString(numLocale());
  const s = p.size || {};
  // the safe zone, same rule as backend/shipping.py: +2 cm on each side and +5 % weight (min 0.1 kg). The API sends it
  // already applied (padded); the static catalogue holds the maker's real box, so it is applied here.
  const sh = p.ship && (p.ship.padded ? p.ship : { ...p.ship, box: p.ship.box?.map(x => x + 2), kg: p.ship.kg ? p.ship.kg + Math.max(.1, p.ship.kg * .05) : 0 });
  if (s.w && s.d && s.h) add(t('cp.prodSize', 'Product size (W × D × H)'), `${n(s.w)} × ${n(s.d)} × ${n(s.h)} cm`, t('cp.mfr', 'manufacturer spec'));
  if (s.kg) add(t('cp.weight', 'Weight'), s.kg < 1 ? `${Math.round(s.kg * 1000)} g` : `${n(s.kg)} kg`, t('cp.mfr', 'manufacturer spec'));
  if (sh?.box) {
    const src = { maker: t('cp.shipMaker', 'maker’s packaging data'), product: t('cp.shipEst', 'estimated from the product size'),
      category: t('cp.shipTypical', 'typical box, approximate'), admin: t('cp.shipChecked', 'checked by our team') }[sh.source] || '';
    add(t('cp.shipBox', 'Shipping box (L × W × H)'), `${sh.box.map(n).join(' × ')} cm`, src);
    if (sh.kg) add(t('cp.shipKg', 'Packed weight'), `${n(sh.kg)} kg`, src);
    const vol = sh.box[0] * sh.box[1] * sh.box[2] / 5000, billed = Math.max(sh.kg || 0, vol);
    add(t('cp.shipBilled', 'Shipping weight'), `${n(billed)} kg`, t('cp.shipRule', 'what couriers bill: the packed or the volumetric weight, whichever is greater'));
  }
  return out;
}

// ── Typical box contents (labelled as typical — confirm with the maker) ───────────────────────────────────
function box(p) {
  const a = p.attrs || {}, n = p.name;
  switch (p.kind) {
    case 'cpu': return ['Processor', ...(/with .*Cooler/i.test(n) ? [n.match(/with (.*Cooler)/i)[1]] : [])];
    case 'gpu': return ['Graphics card', 'Quick start guide', ...(a.length > 300 ? ['Support bracket (on most large cards)'] : [])];
    case 'mobo': return ['Motherboard', 'SATA cables', 'M.2 screws / clips', ...(a.wifi ? ['Wi-Fi antenna'] : []), 'User guide'];
    case 'ram': return [`${a.sticks} × ${a.capacity / a.sticks} GB memory module${a.sticks > 1 ? 's' : ''}`];
    case 'storage': return [a.interface === 'USB' ? 'Portable SSD + USB cable' : 'SSD', ...(/heatsink/i.test(n) ? ['Heatsink (fitted)'] : [])];
    case 'cooler': return [a.type === 'aio' ? `Pump + ${a.rad} mm radiator` : 'Heatsink', 'Fans', `Mounting kits (${(a.sockets || []).join(', ')})`, 'Thermal paste (pre-applied or tube)'];
    case 'psu': return ['Power supply', ...(a.modular && a.modular !== 'No' ? ['Modular cable set'] : []), 'AC power cord', 'Mounting screws'];
    case 'case': return ['Case', 'Accessory box (screws, cable ties)', 'Pre-installed fans (model dependent)'];
    case 'fan': return [`${a.qty} × ${a.size} mm fan${a.qty > 1 ? 's' : ''}`, ...(/controller|hub|starter/i.test(n) ? ['Controller / hub'] : []), 'Screws'];
    case 'paste': return [`${a.grams} g thermal compound`, ...(/wipes/i.test(n) ? ['Cleaning wipes'] : []), ...(/tools/i.test(n) ? ['Application tools'] : [])];
    case 'monitor': return ['Monitor', 'Stand', 'Power cable or adapter', 'Video cable (DisplayPort or HDMI)', 'Quick start guide'];
    case 'laptop': return ['Laptop', 'Power adapter', 'Quick start guide'];
    case 'mouse': return ['Mouse', ...(a.connect === 'Wireless' ? ['USB receiver (model dependent)', 'USB charging cable'] : []), 'Quick start guide'];
    case 'keyboard': return ['Keyboard', a.connect === 'Wireless' ? 'USB receiver / charging cable (model dependent)' : 'USB cable', 'Quick start guide'];
    case 'combo': return ['Keyboard', 'Mouse', ...(a.connect === 'Wireless' ? ['USB receiver'] : []), 'Quick start guide'];
    case 'headset': return ['Headset', ...(a.connect === 'Wireless' ? ['Wireless USB transmitter (model dependent)', 'USB charging cable'] : ['Cable']),
      ...(a.mic ? [`${a.mic} microphone (detachable on most models)`] : []), 'Quick start guide'];
    case 'chair': return ['Chair (some assembly required)', 'Assembly tools and fixings', ...(a.lumbar ? ['Lumbar pillow'] : [])];
    default: return [a.part || 'Product'];
  }
}

// ── Key numbers strip ─────────────────────────────────────────────────────────────────────────────────────
function keyNumbers(p) {
  const a = p.attrs || {};
  const map = {
    cpu: [[a.cores, 'cores'], [a.threads, 'threads'], [a.boost, 'GHz boost'], [a.power, 'W max']],
    gpu: [[a.vram, 'GB VRAM'], [a.length, 'mm long'], [a.slots, 'slots'], [a.power, 'W board power']],
    mobo: [[a.slots, 'memory slots'], [a.maxMem, 'GB max memory'], [a.m2, 'M.2 slots'], [a.chipset, 'chipset']],
    ram: [[a.capacity, 'GB'], [a.speed, 'MT/s'], [a.cl, 'CAS latency'], [a.sticks, 'modules']],
    storage: [[a.capacity, 'TB'], [a.gen ? `PCIe ${a.gen}` : a.interface, 'interface']],
    cooler: a.type === 'aio' ? [[a.rad, 'mm radiator'], [a.rating, 'W class (est.)'], [(a.sockets || []).length, 'socket kits']] : [[a.height, 'mm tall'], [a.rating, 'W class (est.)'], [(a.sockets || []).length, 'socket kits']],
    psu: [[a.watt, 'watts'], [a.efficiency, '80 PLUS'], [a.atx3 ? `ATX ${a.atx3}` : null, 'standard']],
    case: [[a.maxGpu, 'mm GPU clearance'], [a.maxCooler, 'mm cooler clearance'], [a.rads?.length ? Math.max(...a.rads) : null, 'mm radiator']],
    fan: [[a.qty, 'fans'], [a.size, 'mm'], [a.rgb ? 'RGB' : 'Silent', 'lighting']],
    monitor: [[a.size, 'inch'], [a.refresh, 'Hz'], [a.resolution, 'resolution'], [a.panel, 'panel']],
    laptop: [[a.screen, 'inch screen'], [a.ram, 'GB memory'], [a.ssd, 'TB SSD'], [a.vram, 'GB graphics memory']],
    mouse: [[a.dpi ? a.dpi.toLocaleString('en-US') : null, 'DPI'], [a.weight, 'g'], [a.buttons, 'buttons'], [a.connect, 'connection']],
    keyboard: [[a.form, 'form factor'], [a.connect, 'connection'], [a.switches, 'switches']],
    combo: [[a.connect, 'connection'], [a.layout, 'layout']],
    headset: [[a.driver, 'mm drivers'], [a.connect === 'Wireless' ? a.battery : null, 'h battery'], [a.weight, 'g'], [a.connect, 'connection']],
    chair: [[a.maxWeight, 'kg max load'], [a.recline, '° recline'], [a.material, 'upholstery']],
  }[p.kind] || [];
  return map.filter(([v]) => v != null && v !== '');
}

// ── Hologram (owner, 2026-11-28: "the take-apart view on every product as a hologram — easy to see, wow"): every
// part becomes light — a cyan-to-lime glow strongest at its edges, scan lines and a sweep band rising through it,
// its outline traced in light — standing on a glowing projector base. Applied to any model buildObject() makes, so
// every product, present and future, gets it.
const HOLO_VS = `varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vN = normalize(normalMatrix * normal);
    vec4 mv = viewMatrix * wp; vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const HOLO_FS = `uniform float uTime; uniform float uR; uniform vec3 uA; uniform vec3 uB; varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main() { float y = vW.y / uR; float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
    float scan = 0.5 + 0.5 * sin(y * 55.0 - uTime * 3.0);
    float band = 1.0 - smoothstep(0.0, 0.06, abs(fract(y * 0.45 - uTime * 0.18) - 0.5));
    vec3 col = mix(uA, uB, clamp(y * 0.5 + 0.5, 0.0, 1.0));
    float a = 0.07 + f * 0.8 + scan * 0.05 + band * 0.35;
    gl_FragColor = vec4(col * (0.35 + f * 1.25 + band * 0.9), clamp(a, 0.0, 1.0)); }`;
function hologram(scene, holder, radius) {
  const u = { uTime: { value: 0 }, uR: { value: radius }, uA: { value: new THREE.Color('#5FE8FF') }, uB: { value: new THREE.Color('#B7F34A') } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: HOLO_VS, fragmentShader: HOLO_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const line = new THREE.LineBasicMaterial({ color: 0x9ff6ff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false });
  const meshes = []; holder.traverse(o => { if (o.isMesh) meshes.push(o); });
  for (const m of meshes) {
    m.material = mat;
    if (m.geometry?.attributes?.position?.count < 60000) {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), line); e.raycast = () => {}; m.add(e);
    }
  }
  const proj = holoBase(scene, radius, -radius * .95);
  return { tick: t => { u.uTime.value = t; proj.tick(t); }, dispose() { proj.dispose(); mat.dispose(); line.dispose(); } };
}
// the projector: rings and a soft disc under the model, and a faint beam rising into it
function holoBase(scene, radius, y) {
  const base = new THREE.Group(); base.position.y = y;
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x5fe8ff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const [r0, r1] of [[.78, .8], [.9, .905], [1.02, 1.03]]) { const g = new THREE.Mesh(new THREE.RingGeometry(radius * r0, radius * r1, 96), ringMat); g.rotation.x = -Math.PI / 2; base.add(g); }
  const discTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(95,232,255,.55)'); r.addColorStop(.6, 'rgba(95,232,255,.12)'); r.addColorStop(1, 'rgba(95,232,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius * 1.05, 64), new THREE.MeshBasicMaterial({ map: discTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; base.add(disc);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(radius * .95, radius * .8, radius * 1.9, 64, 1, true),
    new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying float vY; void main(){ gl_FragColor = vec4(0.37, 0.91, 1.0, (1.0 - vY) * 0.07); }' }));
  beam.position.y = radius * .95; base.add(beam);
  scene.add(base);
  return { tick: t => { ringMat.opacity = .45 + Math.sin(t * 2) * .1; }, dispose() { scene.remove(base); ringMat.dispose(); discTex.dispose(); } };
}

// ── Photo hologram (owner, 2026-11-28: "the hologram on ALL these products, nothing missed", a holographic elephant
// as the reference). Products we have no 3D model for — monitors, mice, keyboards, headsets, chairs, paste, accessories
// — are projected from their own cut-out photos: the picture turns to light (cyan to lime, brightest where the product
// is), scan lines run through it, a sweep band rises, a faint second layer behind gives it depth, and it floats and
// sways over the same projector base. Every angle we have plays in turn, each one scanned in from the bottom.
// Drag to turn it.
const PHOTO_HOLO_FS = `uniform sampler2D uA; uniform sampler2D uB; uniform float uMix; uniform float uTime; uniform float uGhost; varying vec2 vUv;
  void main() { vec4 a = texture2D(uA, vUv), b = texture2D(uB, vUv);
    float reveal = step(vUv.y, uMix); vec4 c = mix(a, b, reveal);
    float lum = dot(c.rgb, vec3(.299, .587, .114));
    float scan = .72 + .28 * sin(vUv.y * 460.0 - uTime * 6.0);
    float band = 1.0 - smoothstep(0.0, .05, abs(fract(vUv.y * .6 - uTime * .15) - .5));
    float edge = (uMix > 0.0 && uMix < 1.0) ? 1.0 - smoothstep(0.0, .012, abs(vUv.y - uMix)) : 0.0;
    vec3 tint = mix(vec3(.37, .91, 1.0), vec3(.72, .95, .29), vUv.y * .7);
    vec3 col = tint * (.3 + lum * 1.5) + tint * band * .4 + vec3(.8, 1.0, 1.0) * edge;
    float al = c.a * (.32 + lum * .8) * scan * (.93 + .07 * sin(uTime * 23.0)) + c.a * band * .18 + edge * .7 * max(a.a, b.a);
    gl_FragColor = vec4(col, clamp(al * uGhost, 0.0, 1.0)); }`;
function photoHologram(canvas, srcs) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 100); cam.position.set(0, .35, 6.2); cam.lookAt(0, .1, 0);
  const loader = new THREE.TextureLoader(), texs = srcs.slice(0, 6).map((s, i) => { const tx = loader.load(s, i ? undefined : x => fit(x)); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx; });
  const u = { uA: { value: texs[0] }, uB: { value: texs[0] }, uMix: { value: 1 }, uTime: { value: 0 }, uGhost: { value: 1 } };
  const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: PHOTO_HOLO_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const ghostMat = mat.clone(); ghostMat.uniforms = { ...u, uGhost: { value: .35 } };
  const geo = new THREE.PlaneGeometry(1, 1), group = new THREE.Group();
  const front = new THREE.Mesh(geo, mat), back = new THREE.Mesh(geo, ghostMat); back.position.z = -.12; back.scale.setScalar(1.015);
  group.add(back, front); scene.add(group);
  const proj = holoBase(scene, 1.25, -1.22);
  // size the plane to the photo's shape (taller than wide stays tall), never wider than the stage
  function fit(tx) { const im = tx.image; if (!im?.width) return; const ar = im.width / im.height, h = Math.min(2.1, 2.6 / ar), w = h * ar; front.scale.set(w, h, 1); back.scale.set(w * 1.015, h * 1.015, 1); group.position.y = -1.22 + h / 2 + .12; }
  let at = 0, since = 0, alive = true, visible = true, yaw = 0, yawTo = 0, drag = null;
  canvas.addEventListener('pointerdown', e => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (drag == null) return; yawTo = Math.max(-1.1, Math.min(1.1, yawTo + (e.clientX - drag) / 180)); drag = e.clientX; });
  canvas.addEventListener('pointerup', () => { drag = null; });
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(canvas);
  let last = performance.now();
  (function loop(now) {
    if (!alive) return; requestAnimationFrame(loop); if (!visible) return;
    const t = (now || performance.now()) / 1000, dt = Math.min(.1, ((now || performance.now()) - last) / 1000); last = now || performance.now();
    u.uTime.value = t; proj.tick(t);
    // next angle every 4.5 s, scanned in from the bottom over 1.2 s
    since += dt;
    if (texs.length > 1 && !reduceMotion && since > 4.5 && u.uMix.value >= 1) { since = 0; u.uA.value = texs[at]; at = (at + 1) % texs.length; u.uB.value = texs[at]; u.uMix.value = 0; }
    if (u.uMix.value < 1) { u.uMix.value = Math.min(1, u.uMix.value + dt / 1.2); if (u.uMix.value >= 1) { u.uA.value = texs[at]; fit(texs[at]); } }
    if (drag == null && !reduceMotion) yawTo *= .985;
    yaw += (yawTo - yaw) * .12;
    group.rotation.y = yaw + (reduceMotion ? 0 : Math.sin(t * .55) * .32);
    group.position.y += reduceMotion ? 0 : Math.sin(t * 1.3) * .0009;
    renderer.render(scene, cam);
  })();
  resize();
  return { dispose() { alive = false; ro.disconnect(); io.disconnect(); proj.dispose(); texs.forEach(x => x.dispose()); geo.dispose(); mat.dispose(); ghostMat.dispose(); renderer.dispose(); } };
}

// ── 3D viewer (drag to rotate, angle presets, exploded parts) ─────────────────────────────────────────────
function createViewer(canvas, spec, { auto = false, fit = 1.05, holo = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55; pm.dispose();
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 400);
  const key = new THREE.DirectionalLight(0xfff0dc, 2.6), rim = new THREE.DirectionalLight(0x9fb8ff, 1.4); scene.add(key, rim);
  const controls = new OrbitControls(cam, canvas); controls.enablePan = false; controls.enableZoom = false; controls.enableDamping = true; controls.autoRotate = auto; controls.autoRotateSpeed = .8;
  let built, parts = [], radius = 1, explodeT = 0, explodeTo = 0, alive = true, visible = true, holo3 = null;

  function load(s) {
    if (built) { scene.remove(built.holder); built.dispose(); }
    const { object, pose, dispose } = buildObject(s);
    const holder = new THREE.Group(); holder.add(object); scene.add(holder); holder.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(holder); holder.position.sub(bb.getCenter(new THREE.Vector3())); holder.updateMatrixWorld(true);
    radius = bb.getBoundingSphere(new THREE.Sphere()).radius;
    // Parts = the model's top-level pieces (descend through single-child wrappers; split groups with few children).
    let root = object; while (root.children.length === 1 && root.children[0].children.length) root = root.children[0];
    let pieces = root.children.length >= 3 ? root.children : root.children.flatMap(c => (c.children.length ? c.children : [c]));
    if (pieces.length < 2) pieces = []; object.traverse(o => { if (pieces.length < 2 && o.isMesh) pieces.push(o); });
    parts = pieces.map((o, i) => {
      const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
      let dir = c.lengthSq() > 1e-6 ? c.clone().normalize() : new THREE.Vector3(0, 1, 0);
      if (Math.abs(dir.y) > .9 && pieces.length > 2) dir = new THREE.Vector3(Math.cos(i), .6, Math.sin(i)).normalize();
      const inv = new THREE.Matrix4().copy(o.parent.matrixWorld).invert();
      const local = dir.clone().transformDirection(inv);
      const scale = new THREE.Vector3().setFromMatrixScale(o.parent.matrixWorld).x || 1;
      return { o, base: o.position.clone(), local, k: (radius * .38) / scale * (.8 + (i % 3) * .15) };
    });
    holo3?.dispose(); holo3 = holo ? hologram(scene, holder, radius) : null;
    built = { holder, dispose };
    const dist = radius / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2)) * (fit || 1.05);
    setAngle(pose.yaw, pose.pitch, dist, true);
    return parts.length;
  }
  let tween = null;
  function setAngle(yaw, pitch, dist = cam.position.length(), now = false) {
    const to = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist);
    if (now || reduceMotion) { cam.position.copy(to); cam.lookAt(0, 0, 0); controls.update(); return; }
    tween = { from: cam.position.clone(), to, t: 0 };
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(canvas);
  (function loop() {
    if (!alive) return; requestAnimationFrame(loop); if (!visible) return;
    if (tween) { tween.t = Math.min(1, tween.t + .06); const e = 1 - (1 - tween.t) ** 3; cam.position.lerpVectors(tween.from, tween.to, e); cam.lookAt(0, 0, 0); if (tween.t >= 1) tween = null; }
    explodeT += (explodeTo - explodeT) * (reduceMotion ? 1 : .12);
    for (const p of parts) p.o.position.copy(p.base).addScaledVector(p.local, p.k * explodeT);
    key.position.copy(cam.position).add(new THREE.Vector3(-radius * 2, radius * 3, 0)); rim.position.set(radius * 3, radius, -radius * 3);
    holo3?.tick(performance.now() / 1000);
    controls.update(); renderer.render(scene, cam);
  })();
  const n = load(spec); resize();
  return { load, setAngle, explode: v => (explodeTo = v), parts: () => n, auto: v => (controls.autoRotate = v), dispose() { alive = false; ro.disconnect(); io.disconnect(); built?.dispose(); renderer.dispose(); } };
}

// ── Render ────────────────────────────────────────────────────────────────────────────────────────────────
const ANGLES = [['34', t('cp.a34', 'Three-quarter'), -.6, .28], ['front', t('pdp.front', 'Front'), 0, .08], ['side', t('pdp.side', 'Side'), -1.57, .1], ['top', t('cp.top', 'Top'), -.3, 1.15], ['back', t('cp.back', 'Back'), 2.5, .25]];
// 3D model per kind (used when the main image is a real photo)
const MEDIA_3D = { cpu: () => ({ kind: 'cpu' }), mobo: () => ({ kind: 'mobo' }), ram: p => ({ kind: 'ram', sticks: Math.min(p.attrs?.sticks || 2, 4) }),
  gpu: p => ({ kind: 'gpu', length: (p.attrs?.length || 300) / 100, slots: p.attrs?.slots || 2.5 }), storage: p => (p.attrs?.interface === 'NVMe' ? { kind: 'ssd' } : null),
  cooler: p => (p.attrs?.type === 'aio' ? { kind: 'aio', rad: p.attrs.rad || 360 } : { kind: 'air', height: (p.attrs?.height || 160) / 100 }), psu: () => ({ kind: 'psu' }),
  case: () => ({ kind: 'case' }), fan: () => ({ kind: 'fan' }) };
const specOf = () => { const p = cur(); const m = p.media?.kind && p.media.kind !== 'img' ? p.media : MEDIA_3D[p.kind]?.(p); return m ? { ...m, unbranded: true, finish: /white/i.test(p.color || '') ? 'alabaster' : 'obsidian' } : null; };
// "Select generation / chipset / capacity / wattage…": every spec this model comes in, each with its price.
// A combination that doesn't exist is greyed and jumps to the nearest real product; the page switches in place.
const OPT_PICTURE = new Set(['pack', 'ver']);   // Box/Tray or a revision: show the product photo on the option
// "Other RTX 5090 cards" (owner, 2026-11-28: "when I open a GPU like the 5090, why doesn't it give me the other options
// inside?"): every other card with the same graphics chip, any brand or series, with its photo and price, cheapest first.
const escRx = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mateName = (m, chip) => cardName(m).replace(new RegExp(`\\s*(?:GeForce\\s+|Radeon\\s+)?${escRx(chip)}\\b`, 'i'), '').replace(/\s*\d+\s?GB\b/i, '').replace(/\b\d+G\b|\bGDDR\d+X?\b|\bEdition\b/gi, '').replace(/\s{2,}/g, ' ').trim() || m.brand;
function chipMatesHTML(p) {
  const chip = p.kind === 'gpu' && p.attrs?.chip; if (!chip) return '';
  const mates = PRODUCTS.filter(x => x.kind === 'gpu' && x.id !== p.id && !(p.cv || []).some(v => v.id === x.id) && x.attrs?.chip === chip && x.price != null)
    .sort((a, b) => a.price - b.price).slice(0, 10);
  if (!mates.length) return '';
  return `<div class="cp-opt-g cp-mates"><p class="cp-opt-h">${t('opt.sameChip', 'Other {chip} cards', { chip: esc(chip) })}</p>
    <div class="cp-opt-row">${mates.map(m => `<a class="cp-opt cp-mate" href="product.html?id=${encodeURIComponent(m.id)}" title="${esc(m.name)}">${m.media && !m.media.placeholder ? `<span class="cp-opt-img">${mediaHTML(m.media, { size: 240, alt: '', box: 16 / 10 })}</span>` : '<span class="cp-opt-img cp-mate-ph" aria-hidden="true"></span>'}<b>${esc(mateName(m, chip))}</b><small>${m.price != null ? money(m.price) : ''}</small></a>`).join('')}</div></div>`;
}
function optionsHTML(p) {
  const fam = optionsFor(p.id); if (!fam) return '';
  const me = fam.members.find(m => m.id === p.id); if (!me) return '';
  return `<div class="cp-opts">${fam.dims.map(d => { const label = t(`opt.${d.key}`, d.label), shown = v => (d.key === 'colour' ? colourName(v) : v);
    return `<div class="cp-opt-g"><p class="cp-opt-h">${t('opt.select', 'Select {what}', { what: esc(label) })}: <b>${esc(shown(me.vals[d.key]))}</b></p>
    <div class="cp-opt-row" role="radiogroup" aria-label="${esc(label)}">${d.values.map(v => {
      const pick = me.vals[d.key] === v ? { member: me, exact: true } : optionPick(fam, me.id, d.key, v); if (!pick) return '';
      const m = pick.member, on = m.id === me.id;
      const pic = d.key === 'colour' && COLOUR_HEX[v] ? `<i class="cp-opt-sw" style="--c1:${COLOUR_HEX[v][0]};--c2:${COLOUR_HEX[v][1]}"></i>`
        : OPT_PICTURE.has(d.key) && m.media?.kind === 'img' ? `<span class="cp-opt-img">${mediaHTML(m.media, { size: 120, alt: '' })}</span>` : '';
      return `<button class="cp-opt${pick.exact ? '' : ' na'}" role="radio" aria-checked="${on}" data-pick="${esc(m.id)}" title="${esc(m.name)}">${pic}<b>${esc(shown(v))}</b><small>${m.price != null ? money(m.price) : t('price.quote', 'Price on request')}</small></button>`;
    }).join('')}</div></div>`; }).join('')}</div>`;
}

// ── Official videos, premium only ─────────────────────────────────────────────────────────────────────────
// Sources: the brand's verified YouTube channel (data/catalog/videos.json) and the maker's own videos (data sheet).
// Only videos that passed the premium gate are shown (1080p+ files with a real cover frame, HD YouTube). A product
// without one borrows the video of another spec of the same model (same line, same look) — never a search page.
const fromMaker = (ic, title) => (ic?.videos || []).map(v => (v.youtube ? { yt: v.youtube, title: v.title || title } : v.url ? { mp4: v.url, title: v.title || title } : null)).filter(Boolean);
function videoList(p) {
  const out = [], seen = new Set();
  const add = (v, sibling) => {
    const k = v.yt || v.mp4; if (!k || seen.has(k)) return;
    if (v.yt && !VQ.youtube?.[v.yt]?.hd) return;
    if (v.mp4 && !VQ.mp4?.[v.mp4]?.ok) return;
    seen.add(k); out.push({ ...v, sibling, poster: v.yt ? `https://i.ytimg.com/vi/${v.yt}/maxresdefault.jpg` : VQ.mp4[v.mp4].poster });
  };
  videosFor(p).forEach(v => add({ yt: v.id, title: v.title, by: v.channel }));
  fromMaker(p.maker, p.name).forEach(v => add(v));
  if (!out.length) for (const m of optionsFor(p.id)?.members || []) {
    if (m.id === p.id) continue;
    const x = byId(m.id), ed = x?.cv?.find(c => c.id === m.id) || x; if (!ed) continue;
    videosFor(ed).forEach(v => add({ yt: v.id, title: v.title, by: v.channel }, true));
    fromMaker(ed.maker, ed.name).forEach(v => add(v, true));
    if (out.length >= 3) break;
  }
  return out.slice(0, 3);
}
function videoSection(p, model) {
  const vids = videoList(p); if (!vids.length) return '';
  const card = (v, i) => `<button type="button" class="cp-vcard${i === 0 ? ' vlead' : ''}" data-vid="${v.yt ? `yt:${esc(v.yt)}` : `mp4:${esc(v.mp4)}`}" aria-label="${t('cp.play', 'Play')}: ${esc(v.title)}">
      <img src="${esc(v.poster)}" alt="" loading="lazy" decoding="async"${v.yt ? ` data-fallback="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg"` : ''}>
      <span class="cp-vplay" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.2v13.6L19 12z" fill="currentColor"/></svg></span>
      <span class="cp-vcap"><b>${esc(v.title)}</b><small>${esc(v.by || p.brand)} · ${v.yt ? t('cp.vYt', 'Official channel · HD') : t('cp.vFile', 'Official film · 1080p')}${v.sibling ? ` · ${t('cp.vLine', 'same model line')}` : ''}</small></span></button>`;
  return `<section class="cp-vids"><header class="cp-video-head"><p class="eyebrow">${t('cp.officialVideo', 'Official video')}</p><h2 class="h-2 ink">${esc(model)}, ${t('cp.byMaker', 'from {brand}', { brand: esc(p.brand) })}</h2></header>
    <div class="cp-vgrid n${vids.length}">${vids.map(card).join('')}</div></section>`;
}
// play in place: YouTube in its privacy-enhanced player, brand films in a native player (cover stays as the poster)
document.addEventListener('click', e => {
  const b = e.target.closest('[data-vid]'); if (!b) return;
  const [kind, src] = [b.dataset.vid.slice(0, b.dataset.vid.indexOf(':')), b.dataset.vid.slice(b.dataset.vid.indexOf(':') + 1)];
  if (kind === 'yt' && !canEmbed) { window.open(`https://www.youtube.com/watch?v=${encodeURIComponent(src)}`, '_blank', 'noopener'); return; }
  const poster = b.querySelector('img')?.getAttribute('src') || '';
  const player = kind === 'yt'
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(src)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(b.getAttribute('aria-label') || 'Video')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
    : `<video src="${esc(src)}" poster="${esc(poster)}" controls autoplay playsinline></video>`;
  const box = document.createElement('div'); box.className = `${b.className} playing`; box.innerHTML = player; b.replaceWith(box);
  const v = box.querySelector('video');   // a strict autoplay policy refuses sound: start muted then (controls stay)
  v?.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
});

// "More …" shows the same family only (owner, 2026-11-28: "never unrelated items"): other RTX 5060 cards on an RTX 5060
// page, other 850 W units on an 850 W page; no section at all when the family has nothing else
function relatedHTML(p) {
  const fam = familyOf(p), k = fam?.key; if (!k) return '';
  const list = PRODUCTS.filter(x => x.cat === p.cat && x.id !== P.id && !(P.cv || []).some(v => v.id === x.id) && familyKey(x) === k)
    .sort((a, b) => Math.abs((a.price || 0) - (p.price || 0)) - Math.abs((b.price || 0) - (p.price || 0))).slice(0, 4);
  if (!list.length) return '';
  return `<section class="cp-related"><header class="sec-head split"><div><p class="eyebrow">${t('pdp.moreFam', 'More {fam}', { fam: esc(fam.label) })}</p></div><a class="link-arrow" href="shop.html?cat=${C.id}&fam=${encodeURIComponent(k)}">${t('cta.viewAll', 'View all')} ${ICON.arrow}</a></header>
      <div class="grid grid-4">${list.map(x => productCard(x)).join('')}</div></section>`;
}

function render() {
  const p = cur(), { model: rawModel, sub } = splitName(p.name), model = p.title || rawModel;
  document.title = `${model} — ${BRAND.name}`;
  // search engines: the overview is the page's description
  let md = document.querySelector('meta[name="description"]'); if (!md) { md = document.createElement('meta'); md.name = 'description'; document.head.append(md); }
  md.content = (p.overview || p.description || model).slice(0, 300);
  const d = dims(p), kn = keyNumbers(p), contents = box(p), res = resources(p, model);
  const ic = p.maker?.status === 'ok' ? p.maker : null, photos = p.gallery || [];
  // 3D stays available next to real photos: real photos switch the card image to 'img', so rebuild the 3D spec from the kind.
  const spec3D = p.media?.kind && p.media.kind !== 'img' ? p.media : MEDIA_3D[p.kind]?.(p);
  const is3D = !!spec3D;
  $('#main').innerHTML = `
  <div class="container cp">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('crumb.home', 'Home')}</a><span aria-hidden="true">/</span><a href="shop.html?cat=${C.group}">${esc(GROUPS[C.group].en)}</a><span aria-hidden="true">/</span><a href="shop.html?cat=${C.id}">${esc(C.en)}</a><span aria-hidden="true">/</span><span>${esc(model)}</span></nav>
    <section class="cp-top">
      <div class="cp-gallery">
        <div class="cp-stage" data-mode="${photos.length ? 'photo' : '3d'}">${is3D ? `<canvas data-cp-canvas aria-label="${esc(p.name)} — 3D, drag to rotate"></canvas>
          <span class="cp-hint">${t('cfg.drag', 'Drag to rotate')}</span>
          <button class="cp-split" data-split aria-pressed="false">${t('cp.split', 'Split into parts')}</button>` : photos.length ? '' : mediaHTML(p.media, { size: 900, alt: p.name })}
          ${photos.length ? `<img class="cp-photo" data-cp-photo src="${esc(photos[0])}"${photoSet(photos[0], PAGE_SIZES)} alt="${esc(p.name)}" tabindex="0" role="button" aria-label="${esc(zoomLabel(p.name))}" title="${esc(zoomLabel(''))}">
          <span class="cp-zoom-hint" aria-hidden="true">${ICON.search || ''}${esc(zoomLabel(''))}</span>` : ''}
          ${p.illustration ? `<span class="illus-tag cp-illus">${t('cp.render', '3D render · photo coming soon')}</span>` : ''}</div>
        ${photos.length || is3D ? `<div class="cp-thumbs" role="tablist">${photos.map((src, i) => `<button role="tab" aria-selected="${i === 0}" data-photo="${esc(src)}" title="${t('cp.photo', 'Photo')} ${i + 1}"><img src="${esc(src)}"${photoSet(src, '120px')} alt="" loading="lazy"></button>`).join('')}
          ${is3D ? (photos.length ? `<button role="tab" aria-selected="false" data-angle="34" title="3D" class="cp-thumb-parts"><span>3D</span><small>${t('cp.rotate', 'Rotate')}</small></button>`
            : ANGLES.map(([k, l, y, pi], i) => `<button role="tab" aria-selected="${i === 0}" data-angle="${k}" title="${esc(l)}">${mediaHTML({ ...specOf(), yaw: y, pitch: pi }, { size: 200, alt: l })}</button>`).join(''))
          + `<button role="tab" aria-selected="false" data-angle="parts" title="${t('cp.parts', 'Parts')}" class="cp-thumb-parts"><span>${ICON.plus}</span><small>${t('cp.parts', 'Parts')}</small></button>` : ''}</div>` : ''}
      </div>
      <div class="cp-buy">
        <p class="cp-brand">${esc(p.brand)}</p>
        <h1 class="cp-model">${esc(model)}</h1>
        <p class="cp-sub">${esc(sub)}</p>
        <p class="cp-ids">${p.no ? `<span>${t('card.sku', 'SKU')}: <b>${p.no}</b></span>` : ''}${p.model ? `<span>${t('cp.modelNo', 'Model')}: <a href="shop.html?q=${encodeURIComponent(p.model)}" title="${t('cp.findModel', 'Find everything with this model number')}">${esc(p.model)}</a></span>` : ''}${p.no ? '' : `<span>SKU: <b>${esc(p.sku)}</b></span>`}</p>
        <div class="cp-rule"></div>
        ${optionsHTML(p)}${chipMatesHTML(p)}
        ${P.cv && !optionsFor(p.id)?.dims.some(dm => dm.key === 'colour') ? `<div class="cp-row"><span>${t('pdp.color', 'Colour')}</span><div class="cp-pills" role="radiogroup">${P.cv.map(v => `<button class="cp-pill" role="radio" aria-checked="${v.id === p.id}" data-cv="${esc(v.id)}"><i style="--c1:${v.hex[0]};--c2:${v.hex[1]}"></i>${esc(v.color)}</button>`).join('')}</div></div>` : ''}
        ${wtyOn(p) ? wtyGroupHTML('cp-wty') : ''}
        <div class="cp-price">${p.price != null ? `<strong data-cp-total data-price="${p.price + wtyNow(p)}">${money(p.price + wtyNow(p))}</strong>` : `<strong>${t('price.quote', 'Price on request')}</strong>`}<small>${taxNote()}</small><small class="cp-wty-note" data-cp-wty-note hidden></small></div>
        <button class="cp-cta" data-cp-add ${p.price == null ? 'disabled' : ''}>${t('a11y.add', 'Add to cart')} ${ICON.arrow}</button>
        ${p.part ? `<a class="cp-cta ghost" href="${builderHref(p)}">${t('pdp.useBuilder', 'Use in PC builder')}</a>` : ''}
        <button class="cp-cta ghost cp-cmp" type="button" data-cmp="${esc(p.id)}" aria-pressed="${inCmp(p.id)}">${ICON.chart}<span>${trCmp('Compare', 'قارن')}</span></button>
        <p class="cp-note">${stockLabel(p.stock)}${p.priceStatus === 'estimate' ? ` · ${t('pdp.notePrice', 'Price is an estimate and will be confirmed at order.')}` : ''}</p>
        ${controlled(p) || p.cat === 'graphics-cards' && /5090/.test(p.chip || p.name) ? complianceHTML() : ''}
        <div class="cp-acc">
          ${acc('specs', t('cp.keySpecs', 'Key Specs'), `<dl class="cp-dl">${Object.entries(p.specs).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`, true)}
          ${ic?.specs?.length ? acc('full', t('cp.fullSpecs', 'Full manufacturer specifications'), ic.specs.map(g => `<h4 class="cp-spec-h">${esc(g.group)}</h4><dl class="cp-dl">${g.rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`).join('')) : ''}
          ${acc('dims', t('cp.dims', 'Dimensions'), d.length ? `<dl class="cp-dl">${d.map(x => `<dt>${esc(x.label)}</dt><dd>${esc(x.value)}<small>${esc(x.note)}</small></dd>`).join('')}</dl>` : `<p>${t('cp.dimsNone', 'See the manufacturer spec sheet.')}</p>`)}
          ${acc('box', t('cp.box', 'Inside the Box'), `<ul class="cp-list">${contents.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="cp-small">${t('cp.boxNote', 'Typical contents — confirm on the manufacturer’s page.')}</p>`)}
          ${acc('warranty', t('cp.warranty', 'Warranty & Return Policy'), `<p>${t('cp.wty1', 'Every item comes with a 1-year warranty from us, and we handle every claim, wherever you are.')} ${t('cp.returns', 'Unopened items can be returned within 14 days; we handle warranty claims with the maker for you.')}</p>${wtyOn(p) ? `<p>${t('cp.wtyExt2', 'Extend it to 2 or 3 years when you order.')}</p>` : ''}`)}
          ${acc('resources', t('cp.resources', 'Resources'), `<ul class="cp-res">${res.map(([l, h, s]) => `<li><a href="${esc(h)}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><span>${esc(l)}</span><small>${esc(s)}</small>${ICON.arrow}</a></li>`).join('')}</ul>`)}
        </div>
      </div>
    </section>

    ${hasPower(p) ? powerHTML(p, model) : ''}

    ${videoSection(p, model)}

    ${is3D ? `<section class="cp-explode" data-explode-sec>
      <div class="cp-explode-sticky">
        <div class="cp-explode-copy"><p class="eyebrow">${t('cp.exEyebrow', 'Every part, on its own')}</p>
          <h2 class="h-2 ink">${esc(model)}, ${noStop(t('cp.exTitle', 'taken apart.'))}</h2>
          <p class="muted">${t('cp.exText', 'Scroll to separate the parts. Drag to turn it.')}</p>
          <div class="cp-meter"><i data-ex-bar></i></div><p class="cp-small" data-ex-count></p></div>
        <canvas data-ex-canvas aria-label="${esc(model)} — exploded view"></canvas>
      </div></section>` : photos.length ? `<section class="cp-holo" data-holo-sec>
        <div class="cp-explode-copy"><p class="eyebrow">${t('cp.holoEyebrow', 'Hologram')}</p>
          <h2 class="h-2 ink">${esc(model)}, ${noStop(t('cp.holoTitle', 'in light'))}</h2>
          <p class="muted">${t('cp.holoText', 'Every angle we have, projected one after another. Drag to turn it.')}</p></div>
        <canvas data-holo-canvas aria-label="${esc(model)} — hologram"></canvas></section>` : ''}

    <section class="cp-overview">
      <p class="eyebrow">${t('cp.overview', 'Overview')}</p>
      <h2 class="h-2 ink">${esc((p.overview || p.description || model).split('. ')[0].replace(/\.$/, ''))}</h2>
      ${kn.length ? `<div class="cp-numbers">${kn.map(([v, l]) => `<div><b data-count="${esc(v)}"${String(v).length > 6 ? ' class="long"' : ''}>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>` : ''}
      ${p.copy ? `<div class="cp-copy">
        <div class="cp-copy-main"><h3>${t('cp.intro', 'Introduction')}</h3><p>${esc(p.copy.intro)}</p>
          ${p.copy.performance ? `<h3>${t('cp.perf', 'Performance & capabilities')}</h3><p>${esc(p.copy.performance)}</p>` : ''}
          ${p.copy.ideal ? `<h3>${t('cp.ideal', 'Ideal for')}</h3><p>${esc(p.copy.ideal[0].toUpperCase() + p.copy.ideal.slice(1))}.</p>` : ''}</div>
        ${p.copy.features?.length ? `<div class="cp-copy-feat"><h3>${t('cp.features', 'Key features')}</h3><ul>${p.copy.features.map(f => `<li>${ICON.check || ''}<span>${esc(f)}</span></li>`).join('')}</ul></div>` : ''}
      </div>` : `<p class="pdp-desc">${esc(p.description || '')}</p>`}
      ${ic?.description ? `<div class="cp-official"><p class="eyebrow">${t('cp.fromMaker', 'From {brand}', { brand: esc(p.brand) })}</p>${officialHTML(ic.description)}</div>` : ''}
      ${d.length ? `<div class="cp-drawing">${drawing(p, d)}</div>` : ''}
    </section>

    <section class="cp-maker">
      <p class="eyebrow">${t('cp.maker', 'From the maker')}</p>
      <div class="cp-maker-grid">${res.slice(0, 3).map(([l, h, s], i) => `<a class="cp-maker-card" href="${esc(h)}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><span class="cp-maker-ic">${i === 1 ? '↓' : '↗'}</span><b>${esc(l)}</b><small>${esc(s)} · ${esc(model)}</small></a>`).join('')}</div>
    </section>

    ${relatedHTML(p)}
  </div>`;
  hydrateMedia($('#main')); refreshPrices($('#main'));
  mount3D(); mountHolo();
  mountPower(p, { spec: specOf() });
  if (wtyOn(p)) { renderWty($('.cp-buy'), p.price, wtyYears); paintPrice(p); }
}
// Headlines never end in a full stop.
const noStop = s => String(s).replace(/\s*[.。]\s*$/, '');

// Maker copy: short lines with no end punctuation are headings (ALL-CAPS ones are section labels, a second one
// straight after a title is its subtitle). Sections flow in columns so the block fills the width instead of
// leaving half the page empty.
function officialHTML(text) {
  const lines = String(text).split('\n').map(l => l.trim()).filter(Boolean);
  const isHead = l => l.length <= 70 && !l.startsWith('• ') && !/[.!?:;,)\]"”]$/.test(l);
  const para = l => l.startsWith('• ') ? `<p class="cp-bullet">${esc(l.slice(2))}</p>` : `<p>${esc(l)}</p>`;
  const lead = [], secs = []; let cur = null;
  for (const l of lines) {
    if (isHead(l)) {
      const caps = l === l.toUpperCase() && /[A-Z]/.test(l);
      if (caps) { cur = { kick: l, title: '', sub: '', body: [] }; secs.push(cur); continue; }
      if (cur && !cur.body.length && !cur.title) { cur.title = l; continue; }
      if (cur && !cur.body.length && !cur.sub) { cur.sub = l; continue; }
      cur = { kick: '', title: l, sub: '', body: [] }; secs.push(cur); continue;
    }
    (cur ? cur.body : lead).push(para(l));
  }
  const kept = secs.filter(s => s.body.length || s.title);
  return `${lead.length ? `<div class="cp-of-lead">${lead.join('')}</div>` : ''}${kept.length ? `<div class="cp-of-grid" style="--cols:${Math.min(3, kept.length)}">${kept.map(s => `<section class="cp-of-sec">${s.kick ? `<p class="cp-of-kick">${esc(s.kick)}</p>` : ''}${s.title ? `<h3>${esc(noStop(s.title))}</h3>` : ''}${s.sub ? `<p class="cp-of-sub">${esc(s.sub)}</p>` : ''}${s.body.join('')}</section>`).join('')}</div>` : ''}`;
}

const acc = (k, title, body, open = false) => `<details class="cp-item" data-acc="${k}" ${open ? 'open' : ''}><summary><span>${title}</span><i aria-hidden="true">+</i></summary><div class="cp-body">${body}</div></details>`;

// Technical drawing: a to-scale outline for the main measured face (or a labelled block when only one size is known).
function drawing(p, d) {
  const a = p.attrs || {};
  let w = 300, h = 120, wl = d[0]?.value || '', hl = '';
  if (p.kind === 'gpu' && a.length) { w = a.length; h = Math.round(a.slots * 20.32); wl = `${a.length} mm long`; hl = `≈ ${h} mm thick`; }  // top view: length × thickness
  else if (p.kind === 'mobo') { const [x, y] = ({ ATX: [305, 244], mATX: [244, 244], ITX: [170, 170], 'E-ATX': [305, 330] }[a.form] || [305, 244]); w = x; h = y; wl = `${x} mm`; hl = `${y} mm`; }
  else if (p.kind === 'storage' && a.form === 'M.2 2280') { w = 80; h = 22; wl = '80 mm'; hl = '22 mm'; }
  else if (p.kind === 'ram') { w = 133.35; h = 32; wl = '133.35 mm'; hl = 'height TBC'; }
  else if (p.kind === 'fan') { w = a.size; h = a.size; wl = `${a.size} mm`; hl = `${a.size} mm`; }
  else if (p.kind === 'cooler' && a.type === 'air' && a.height) { w = 125; h = a.height; wl = 'width TBC'; hl = `${a.height} mm`; }
  else if (p.kind === 'cooler' && a.type === 'aio') { w = a.rad + 37; h = 120; wl = `${a.rad} mm class`; hl = '120 mm fans'; }
  else if (p.kind === 'psu') { const [x, y] = ({ ATX: [150, 86], SFX: [125, 63.5], 'SFX-L': [125, 63.5] }[a.form] || [150, 86]); w = x; h = y; wl = `${x} mm`; hl = `${y} mm`; }
  else if (p.kind === 'cpu') { const [x, y] = /LGA/.test(a.socket) ? [45, 37.5] : [40, 40]; w = x; h = y; wl = `${x} mm`; hl = `${y} mm`; }
  else return `<dl class="cp-dl">${d.map(x => `<dt>${esc(x.label)}</dt><dd>${esc(x.value)}</dd>`).join('')}</dl>`;
  const s = Math.min(560 / w, 260 / h), W = w * s, H = h * s, X = 70, Y = 40;
  return `<svg viewBox="0 0 ${W + 150} ${H + 110}" role="img" aria-label="${esc(wl)} × ${esc(hl)}">
    <defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
    <rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${Math.min(10, H / 6)}" class="cp-d-body"/>
    <path d="M${X} ${Y + H + 28}H${X + W}" class="cp-d-line" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${X + W / 2}" y="${Y + H + 52}" text-anchor="middle">${esc(wl)}</text>
    <path d="M${X - 28} ${Y}V${Y + H}" class="cp-d-line" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${X - 36}" y="${Y + H / 2}" text-anchor="middle" transform="rotate(-90 ${X - 36} ${Y + H / 2})">${esc(hl)}</text>
  </svg><p class="cp-small">${t('cp.drawNote', 'Outline to scale from the listed measurements. Unconfirmed sizes are marked TBC.')}</p>`;
}

// ── 3D wiring ────────────────────────────────────────────────────────────────────────────────────────────
let top = null, ex = null;
// Speed (owner, 2026-11-28): a 3D scene below the fold starts only when you scroll near it, never with the page
const whenNear = (el, fn) => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (el.isConnected) fn(); } }, { rootMargin: '400px 0px' }); io.observe(el); };
function mount3D() {
  top?.dispose(); ex?.dispose(); top = ex = null;
  const c1 = $('[data-cp-canvas]'); if (!c1) return;
  try { top = createViewer(c1, specOf(), { fit: 1.3 }); } catch (e) { console.warn('3D viewer unavailable', e); return; }
  const c2 = $('[data-ex-canvas]');
  if (c2) whenNear(c2, () => {
    ex = createViewer(c2, specOf(), { auto: !reduceMotion, fit: 1.45, holo: true });
    const n = ex.parts(); $('[data-ex-count]').textContent = n > 1 ? t('cp.exCount', '{n} parts', { n }) : '';
    onScroll();
  });
}
// the photo hologram for products without a 3D model: their own cut-out photos, every angle
let holo = null;
function mountHolo() {
  holo?.dispose(); holo = null;
  const c = $('[data-holo-canvas]'), p = cur(); if (!c) return;
  const srcs = [...new Set([...(p.gallery || []), p.media?.kind === 'img' && !p.media.placeholder ? p.media.src : null].filter(Boolean))];
  if (!srcs.length) { c.closest('[data-holo-sec]')?.remove(); return; }
  whenNear(c, () => { try { holo = photoHologram(c, srcs); } catch (e) { console.warn('hologram unavailable', e); c.closest('[data-holo-sec]')?.remove(); } });
}
function onScroll() {
  const sec = $('[data-explode-sec]'); if (!sec || !ex) return;
  const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
  const prog = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
  const e = prog < .15 ? 0 : prog > .85 ? 1 : (prog - .15) / .7;
  ex.explode(e); const bar = $('[data-ex-bar]'); if (bar) bar.style.transform = `scaleX(${e})`;
}
addEventListener('scroll', onScroll, { passive: true });

// the product photo opens in the 4K zoom, at the photo that is showing
const zoomPhoto = () => {
  const p = cur(), srcs = p.gallery || [], img = $('[data-cp-photo]'); if (!img || !srcs.length) return;
  const at = srcs.indexOf(img.getAttribute('src')); openZoom(srcs, Math.max(0, at), p.name);
};
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-cp-photo]')) { e.preventDefault(); zoomPhoto(); } });
document.addEventListener('click', e => {
  if (e.target.closest('[data-cp-photo]')) { zoomPhoto(); return; }
  const yt = e.target.closest('[data-yt]');
  if (yt && canEmbed) {
    e.preventDefault();
    yt.outerHTML = `<iframe class="cp-yt-frame" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt.dataset.yt)}?autoplay=1&rel=0&modestbranding=1" title="${esc(yt.getAttribute('aria-label') || 'Video')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    return;
  }
  const el = e.target.closest('[data-photo],[data-angle],[data-split],[data-cv],[data-cp-add],[data-pick],[data-wty-y]'); if (!el) return;
  if (el.matches('[data-wty-y]')) { wtyYears = +el.dataset.wtyY; const p = cur(); renderWty($('.cp-buy'), p.price, wtyYears); paintPrice(p); return; }
  if (el.matches('[data-pick]')) {   // another spec of the same model: switch in place, keep the scroll position
    const id = el.dataset.pick; if (id === cur().id) return;
    P = byId(id); V = P.cv ? P.cv.find(v => v.id === id) || P.cv[0] : null;
    history.replaceState(null, '', `product.html?id=${encodeURIComponent(id)}`);
    details().then(() => { const y = scrollY; render(); scrollTo(0, y); }); return;
  }
  if (el.matches('[data-photo]')) {
    $$('.cp-thumbs [role=tab]').forEach(b => b.setAttribute('aria-selected', b === el));
    const img = $('[data-cp-photo]'); img.classList.remove('swap'); void img.offsetWidth;
    const set = srcsetOf(el.dataset.photo); if (set) img.srcset = set; else img.removeAttribute('srcset');
    img.src = el.dataset.photo; img.classList.add('swap');
    $('.cp-stage').dataset.mode = 'photo'; return;
  }
  if (el.matches('[data-angle]')) {
    $('.cp-stage').dataset.mode = '3d';
    $$('.cp-thumbs [role=tab]').forEach(b => b.setAttribute('aria-selected', b === el));
    if (el.dataset.angle === 'parts') { top?.explode(1); $('[data-split]')?.setAttribute('aria-pressed', 'true'); top?.setAngle(-.7, .35); return; }
    const a = ANGLES.find(x => x[0] === el.dataset.angle); top?.explode(0); $('[data-split]')?.setAttribute('aria-pressed', 'false'); top?.setAngle(a[2], a[3]);
  } else if (el.matches('[data-split]')) {
    const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on); el.textContent = on ? t('cp.join', 'Put back together') : t('cp.split', 'Split into parts'); top?.explode(on ? 1 : 0);
  } else if (el.matches('[data-cv]')) {
    V = P.cv.find(v => v.id === el.dataset.cv); history.replaceState(null, '', `product.html?id=${encodeURIComponent(V.id)}`);
    details().then(() => { const y = scrollY; render(); scrollTo(0, y); });
  } else if (el.matches('[data-cp-add]')) {
    const p = cur();
    const qty = pageQty();
    cart.add({ qty, key: p.id, id: p.id, name: p.name, sub: p.color ? `${p.color} · ${p.sku}` : p.sku, price: p.price, href: `product.html?id=${encodeURIComponent(p.id)}`, media: p.media });
    // full audit 2026-12: one warranty per item bought (it used to go in once whatever the quantity)
    if (wtyNow(p)) cart.add({ ...wtyCartLine({ key: p.id, name: splitName(p.name).model, price: p.price, years: wtyYears, href: `product.html?id=${encodeURIComponent(p.id)}` }), qty });
    flyToCart(el); toast(t('toast.added', 'Added to cart: {name}', { name: splitName(p.name).model }));
  }
});
document.addEventListener('market:change', () => { const y = scrollY; render(); scrollTo(0, y); });
await details();
render();
