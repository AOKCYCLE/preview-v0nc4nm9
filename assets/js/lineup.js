// Turns the reference lineup (lineup-data.js: 66 variants = model × tier × colour) into
//   1) configurator parts (registered into PARTS, with compatibility attributes parsed from the names)
//   2) product families with tiers + colours for the catalog / StarForge-style product page.
// House names are our own; component names are public facts. Part prices are estimates used only
// for configurator deltas — the family/variant price comes from the reference list.
import RAW from './lineup-data.js?v=fa0ed293f0';
import { PARTS } from './parts.js?v=fa0ed293f0';
import ELIXIR from './elixir-data.js?v=fa0ed293f0';

// makers whose name is two words ("Lian Li SP750" is made by Lian Li, not "Lian")
const TWO_WORD = /^(Lian Li|be quiet!|Cooler Master|Fractal Design|Thermal Grizzly|Western Digital|Team Group|Silicon Power)\s+/i;
const maker = n => n.match(TWO_WORD)?.[1] || n.split(' ')[0];
const model = n => (TWO_WORD.test(n) ? n.replace(TWO_WORD, '') : n.replace(/^\S+\s*/, ''));

export const FAMILIES = {
  'play/1': { id: 'anubis-1', series: 'anubis', name: 'Anubis I' },
  'play/2': { id: 'anubis-2', series: 'anubis', name: 'Anubis II' },
  'play/3': { id: 'anubis-3', series: 'anubis', name: 'Anubis III' },
  'play/4': { id: 'anubis-4', series: 'anubis', name: 'Anubis IV' },
  'lumen/5': { id: 'osiris-1', series: 'osiris', name: 'Osiris I' },
  'lumen/6': { id: 'osiris-2', series: 'osiris', name: 'Osiris II' },
  'lumen/8': { id: 'osiris-3', series: 'osiris', name: 'Osiris III' },
  'powered-by-asus': { id: 'osiris-apex', series: 'osiris', name: 'Osiris Apex' },
  // the custom-loop flagships are the ELIXIR line (owner, 2026-11-30: "ELIXIR 5, 7, 9, X"), series 'elixir', sold from
  // elixir.html only; the ids are the old Amun ids, so every ELIXIR order and link keeps working
  'concept/5': { id: 'amun-1', series: 'elixir', name: 'ELIXIR 5' },
  'concept/7': { id: 'amun-2', series: 'elixir', name: 'ELIXIR 7' },
  'concept/9': { id: 'amun-3', series: 'elixir', name: 'ELIXIR 9' },
  'concept/x': { id: 'amun-x', series: 'elixir', name: 'ELIXIR X' },
  // Bastet (owner, 2026-12-02: strict price bands, "put more PCs from the Products after changing the name and the images"):
  // two RTX 5090 flagships moved in from the gaming range (Ignivar, Zephrael) at their live repriced figures, in the
  // O11 Dynamic EVO RGB. Lumivex went back to the range: at its real price (AED 26k) it is an Osiris-band RTX 5080 and
  // the same build as Osiris Elyndor, so it is not listed twice.
  // The old compact Bastet I (row 'atom', RTX 5070, AED 21k) is below Bastet's band and no longer listed.
  'bastet/1': { id: 'bastet-1', series: 'bastet', name: 'Bastet I' },
  'bastet/2': { id: 'bastet-2', series: 'bastet', name: 'Bastet II' },
  // Radeon (owner, 2026-12-03: "add the Radeon GPUs if I have for gaming also for some models"): one model per series
  // built with the AMD Radeon cards the shop sells — RX 9060 XT 16 GB, RX 9070, RX 9070 XT and RX 7900 XTX 24 GB —
  // each tier the Radeon version of a GeForce build of the same series (same processor, board, memory and drive; the
  // power supply sized for the card), in the series' case and photo, priced from its parts like every house PC
  // (tools/qa/series_review_2026_12_03.py). Amun has none: no Radeon card is in the class of its RTX 5090.
  'radeon/1': { id: 'anubis-radeon', series: 'anubis', name: 'Anubis Radeon', photo: 'anubis-1' },
  'radeon/2': { id: 'osiris-radeon', series: 'osiris', name: 'Osiris Radeon', photo: 'osiris-1' },
  'radeon/3': { id: 'horus-radeon', series: 'horus', name: 'Horus Radeon', photo: 'horus' },
  'radeon/4': { id: 'bastet-radeon', series: 'bastet', name: 'Bastet Radeon', photo: 'bastet-1' },
};
// Price bands, cheapest series first (owner, 2026-12-02: "strict price bands"; later the same day: a 5th series, Horus,
// and "make each range's models equal, then classify them by price … if any model flies to another model's prices,
// just shift the names and the main picture"). The bands split the gaming PCs about evenly (15–17 each; picked with
// every model, tier and processor at its live price), and a tier priced in another series' band moves there: it is
// listed under that series' name, in that series' case and photo (LINEUP below; backend/variants.py does the same).
// Order on the site: Anubis, Osiris, Horus, Bastet, Amun.
export const SERIES_BAND = { anubis: [0, 14099], osiris: [14100, 17999], horus: [18000, 22999], bastet: [23000, 39999], amun: [40000, Infinity] };
export const SERIES_ORDER = ['anubis', 'osiris', 'horus', 'bastet', 'amun'];
export const SERIES_TITLE = { anubis: 'Anubis', osiris: 'Osiris', horus: 'Horus', bastet: 'Bastet', amun: 'Amun' };
// whose photos (data/catalog/house-photos.json) a series shows on a model that moved into it, and on its range PCs
export const SERIES_REP = { anubis: 'anubis-1', osiris: 'osiris-1', horus: 'horus', bastet: 'bastet-1', amun: 'amun-classic-1' };
export const bandOf = incl => SERIES_ORDER.find(s => incl >= SERIES_BAND[s][0] && incl <= SERIES_BAND[s][1]);
// The Amun series again (owner, 2026-12-01: "the series you deleted — show them with the old names; ELIXIR is a different
// thing"): the same reference builds as ELIXIR's, listed and configurable as before, under their own ids.
export const CLASSIC = {
  'concept/5': { id: 'amun-classic-1', series: 'amun', name: 'Amun I', film: 'amun-1' },
  'concept/7': { id: 'amun-classic-2', series: 'amun', name: 'Amun II', film: 'amun-2' },
  'concept/9': { id: 'amun-classic-3', series: 'amun', name: 'Amun III', film: 'amun-3' },
  'concept/x': { id: 'amun-classic-x', series: 'amun', name: 'Amun X', film: 'amun-x' },
};
// One case per series, the case in its photo on the home page (owner, 2026-12-02: "make all Anubis product pages and
// configurator only one case, this one … same for the full Amun series … and Osiris also"): every model, tier and colour
// of a series is built in it (the reference list's own case stays for ELIXIR, which has its own builds and photos).
// Prices follow the case (lineup-data.js priceIncl, adjusted the same day by the case's part cost).
export const SERIES_CASE = {
  anubis: { black: 'DeepCool CG530 Black', white: 'DeepCool CG530 White' },
  osiris: { black: 'ASUS ROG HYPERION GR701 Black', white: 'ASUS ROG HYPERION GR701 White' },
  amun: { black: 'Lian Li O11 Dynamic Evo RGB Black', white: 'Lian Li O11 Dynamic Evo RGB White' },
  bastet: { black: 'Lian Li O11 Dynamic Evo RGB Black', white: 'Lian Li O11 Dynamic Evo RGB White' },   // its home photo's case
  // Horus (owner, 2026-12-02: "a very good case that fits all, a different shape from the other series"): the HYTE Y70 —
  // panoramic wrap-around glass, the graphics card upright on its riser; the white photo is the Touch edition
  horus: { black: 'HYTE Y70 Pitch Black', white: 'HYTE Y70 Touch Snow White' },
};
export const TIERS = { plus: 'Plus', pro: 'Pro', max: 'Max', ultra: 'Ultra', std: 'Signature' };
const TIER_ORDER = ['plus', 'pro', 'max', 'ultra', 'std'];

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
const brk = s => (s.match(/\[(.*?)\]/) || [])[1] || '';
// Clean supplier text: drop ® ™ and bracketed notes, "12400(F)" → "12400F", collapse spaces.
const tidy = s => String(s || '').replace(/[®™]/g, '').replace(/(\d)\(F\)/g, '$1F').replace(/\s+/g, ' ').trim();
const bare = s => tidy(s.replace(/\s*\[.*?\]\s*/g, ' '));
const add = (cat, p) => { const ex = PARTS[cat].find(x => x.id === p.id); if (!ex) PARTS[cat].push(p); return ex || p; };

// ── Component parsers → parts with compatibility attributes ────────────────
const CPU = {
  '12400': { socket: 'LGA1700', power: 117, price: 499 }, '14400': { socket: 'LGA1700', power: 148, price: 749 },
  '14700': { socket: 'LGA1700', power: 219, price: 1349 }, '7700X': { socket: 'AM5', power: 142, price: 1049 },
  '7800X3D': { socket: 'AM5', power: 162, price: 1599 }, '9800X3D': { socket: 'AM5', power: 162, price: 1899 },
  '9950X3D': { socket: 'AM5', power: 230, price: 2899 }, '285K': { socket: 'LGA1851', power: 250, price: 2199 },
};
function cpuPart(s) {
  const key = Object.keys(CPU).find(k => s.includes(k)); if (!key) return null;
  // the part's whole model name (2026-12-03: "Ryzen 9 9950X" matched inside "Ryzen 9 9950X3D", so every Amun built and
  // priced as a 9950X3D carried a 9950X in its build)
  const whole = n => { const i = s.indexOf(n); return i >= 0 && !/[A-Za-z0-9]/.test(s[i + n.length] || ''); };
  const existing = PARTS.cpu.find(p => whole(p.name)); if (existing) return existing;
  const name = bare(s).replace(/^(AMD|Intel)\s*/, ''), b = brk(s);
  return add('cpu', { id: `lx-${slug(name)}`, brand: s.startsWith('AMD') ? 'AMD' : 'Intel', name, ...CPU[key],
    cores: +(b.match(/(\d+) cores/) || [])[1] || 8, threads: +(b.match(/(\d+) cores/) || [])[1] * (s.startsWith('AMD') ? 2 : 1) || 16, boost: +(b.match(/([\d.]+)GHz/) || [])[1] || 5 });
}
function moboPart(s) {
  const name = bare(s), brand = name.split(' ')[0];
  if (/X870E-E/.test(name)) return PARTS.mobo.find(p => p.id === 'x870e-strix');
  const chip = (name.match(/\b([BXZ]\d{3}[EM]?)\b/) || [])[1] || 'B850';
  const socket = /^B760|^Z790/.test(chip) ? 'LGA1700' : /^Z890|^B860/.test(chip) ? 'LGA1851' : 'AM5';
  const form = /EXTREME/.test(name) ? 'E-ATX' : /M\b|M-/.test(chip) || /\b\w+M[- ]/.test(name) ? 'mATX' : 'ATX';
  const tier = /EXTREME/.test(name) ? 4499 : /HERO/.test(name) ? 2899 : /Z890-F/.test(name) ? 1699 : /Z890-A|X870-A/.test(name) ? 1449 : /STRIX B760/.test(name) ? 999 : /AORUS/.test(name) ? 899 : /B850-PLUS/.test(name) ? 899 : /B850M/.test(name) ? 749 : 699;
  return add('mobo', { id: `lx-${slug(name)}`, brand: brand === 'ASUS' || brand === 'MSI' || brand === 'GIGABYTE' ? brand : brand, name: name.replace(/^(ASUS|MSI|GIGABYTE)\s*/, ''),
    socket, chipset: chip, form, mem: 'DDR5', slots: form === 'mATX' ? 4 : 4, maxMem: 256, m2: form === 'mATX' ? 3 : 4, gen5: !/B760|DS3H/.test(name), price: tier });
}
function ramPart(s) {
  const b = brk(s), cap = +(s.match(/^(\d+)GB/) || [])[1] || 32, sticks = +(b.match(/(\d)x/) || [])[1] || 2, speed = +(b.match(/(\d{4})MHz/) || [])[1] || 6000;
  const name = bare(s).replace(/^\d+GB\s*/, ''), brand = maker(name);
  const price = Math.round((cap <= 16 ? 279 : cap <= 32 ? 449 : cap <= 64 ? 849 : 1399) * (/DOMINATOR/.test(s) ? 1.2 : 1) * (speed >= 6400 ? 1.08 : 1));
  return add('ram', { id: `lx-${slug(s.replace(/\[|\]/g, ''))}`, brand, name: `${model(name)} ${cap} GB (${sticks}×${cap / sticks}) DDR5-${speed}`, type: 'DDR5', sticks, capacity: cap, speed, price });
}
const GPU_BASE = { '5060': [1299, 180, 2.45], '5060 Ti': [1899, 180, 2.5], '5070': [2399, 250, 2.75], '5070 Ti': [3499, 300, 3.05], '5080': [4999, 360, 3.2], '5090': [9499, 575, 3.5] };
// The Radeon cards of the Radeon models (2026-12-03): the spec sheet's name → the catalogue card itself (its photos, length
// and power drive the configurator, the 3D model and the fit checks); [chip, GB, AED, W, mm] stand in on a copy of the
// site without the catalogue
export const RADEON = {
  'ASUS PRIME Radeon RX 9060 XT OC': ['gpu-asus-asus-prime-radeon-rx-9060-xt-oc-edition-16gb-gddr6-graphics-', 'RX 9060 XT', 16, 1599, 182, 304],
  'ASUS Dual Radeon RX 9060 XT White': ['gpu-asus-90yv0lg3-m0na00', 'RX 9060 XT', 16, 1559, 160, 202],
  'ASUS PRIME Radeon RX 9070 OC': ['gpu-asus-90yv0mq0-m0na00', 'RX 9070', 16, 2499, 220, 304],
  'ASUS TUF Gaming Radeon RX 9070 XT OC': ['gpu-asus-asus-tuf-gaming-radeon-rx-9070-xt-oc-edition-16gb-gddr6-grap', 'RX 9070 XT', 16, 3099, 340, 331],
  'ASUS PRIME Radeon RX 9070 XT OC White': ['gpu-asus-90yv0l75-m0na00', 'RX 9070 XT', 16, 3019, 304, 312],
  'MSI Radeon RX 7900 XTX Gaming Trio Classic': ['gpu-msi-radeon-rx-7900-xtx-gaming-trio-classic-24g', 'RX 7900 XTX', 24, 4059, 355, 325],
};
function radeonPart(s) {
  const name = bare(s), [id, chip, vram, price, power, length] = RADEON[name];
  return PARTS.gpu.find(p => p.id === id)
    || add('gpu', { id: `lx-${slug(name)}`, brand: maker(name), name: model(name), chip, vram, length, slots: 3, power, price });
}
function gpuPart(s) {
  if (RADEON[bare(s)]) return radeonPart(s);
  const m = s.match(/RTX (50[6-9]0)( Ti)?/); if (!m) return null;
  const chip = m[1] + (m[2] || ''), [base, power, len] = GPU_BASE[chip], name = bare(s), brand = maker(name);
  const line = (name.match(/ASTRAL|STRIX|TUF|PRIME|EAGLE|AERO|OC/) || ['STD'])[0];
  // the same colour, and never a back-connector (BTF) or liquid-cooled card (2026-12-03: "ASUS TUF GeForce RTX 5070 Ti"
  // took the white TUF card, the black ROG ASTRAL RTX 5090 the white one)
  const tone = x => /WHITE|\bWHT\b|\bICE\b/i.test(x), odd = x => /BTF|-LC-|\bLC\b/i.test(x);
  const existing = PARTS.gpu.find(p => p.chip === `RTX ${chip}` && p.brand === brand && p.name.toUpperCase().includes(line) && tone(p.name) === tone(name) && !odd(p.name)); if (existing) return existing;
  const k = { ASTRAL: 1.22, STRIX: 1.12, TUF: 1.05 }[line] || 1;
  const L = { ASTRAL: .08, STRIX: .05, TUF: .02 }[line] || 0;
  return add('gpu', { id: `lx-${slug(name)}`, brand, name: model(name), chip: `RTX ${chip}`, vram: +(brk(s).match(/(\d+)GB/) || [])[1] || 16,
    length: Math.round((len + L) * 100), slots: chip === '5090' ? 3.5 : 3, power, price: Math.round(base * k) });
}
function ssdPart(s) {
  const drives = s.split(' + ');
  const cap = drives.reduce((n, d) => n + (/(\d+)TB/i.test(d) ? +d.match(/(\d+)TB/i)[1] : +(d.match(/(\d+)gb/i) || [])[1] / 1000 || 0), 0);
  const gen = drives.some(d => /Gen5/.test(d)) ? 5 : 4;
  const price = drives.reduce((n, d) => { const c = /(\d+)TB/i.test(d) ? +d.match(/(\d+)TB/i)[1] : .5; return n + (/9100/.test(d) ? 580 : /990 PRO/.test(d) ? 380 : 260) * c + 80; }, 0);
  const name = drives.map(bare).join(' + ');
  return add('storage', { id: `lx-${slug(name)}`, brand: drives.length > 1 ? 'Samsung' : bare(drives[0]).split(' ')[1], name, gen, capacity: +cap.toFixed(1), price: Math.round(price) });
}
function coolPart(s) {
  if (!s) return PARTS.cooling.find(p => p.id === 'aio-360');
  const name = bare(s), loop = /Concept Design/.test(s);
  if (loop) {
    const lvl = (s.match(/Level (I+)/) || [])[1] || 'I';
    return add('cooling', { id: `lx-loop-${lvl.length}`, brand: 'house', name: `Custom hardline loop · Level ${lvl}`, type: 'aio', rad: 360, rating: 450, sockets: ['AM5', 'LGA1700', 'LGA1851'], price: [0, 6999, 9499, 12999][lvl.length] });
  }
  return add('cooling', { id: `lx-${slug(name)}`, brand: maker(name), name: model(name), type: 'aio', rad: 360, rating: /LE360/.test(s) ? 260 : 300,
    sockets: ['AM5', 'LGA1700', 'LGA1851'], price: /LE360/.test(s) ? 349 : /RYUO/.test(s) ? 1099 : 899 });
}
function psuPart(s) {
  const watt = +(s.match(/^(\d+)W/) || [])[1] || 850, name = bare(s).replace(/^\d+W\s*/, ''), grade = (brk(s) || (s.match(/PLATINUM|Titanium/i) || [''])[0]).replace('80+ ', '');
  const price = Math.round(watt * (/Bronze/i.test(grade) ? .45 : /Gold/i.test(grade) ? .65 : .9));
  return add('psu', { id: `lx-${slug(s)}`, brand: maker(name), name: `${model(name)} ${watt} W ${grade}`.trim(), watt, form: 'ATX', price });
}
// Case clearances are approximate (manufacturer spec sheets should replace these).
const CASES = {
  'CH260': [['mATX', 'ITX'], 380, 168, [240, 280, 360], 249], 'CH560': [['ATX', 'mATX', 'ITX'], 380, 175, [240, 280, 360], 399],
  'CG530': [['ATX', 'mATX', 'ITX'], 380, 165, [240, 280, 360], 349], 'CH690': [['ATX', 'mATX', 'ITX'], 410, 175, [240, 280, 360], 649],
  'A3-mATX': [['mATX', 'ITX'], 415, 165, [240, 280, 360], 349], 'Evolv': [['ATX', 'mATX', 'ITX'], 400, 180, [240, 280, 360], 899],
  'O11 Dynamic': [['E-ATX', 'ATX', 'mATX', 'ITX'], 426, 167, [240, 280, 360], 899], 'NV7': [['E-ATX', 'ATX', 'mATX'], 450, 185, [240, 280, 360, 420], 1099],
  'Y70': [['E-ATX', 'ATX', 'mATX', 'ITX'], 422, 180, [240, 280, 360], 1299],   // E-ATX up to 280 mm wide; AED 1,299 (2026-12-02, was 2,499) 'V3000': [['E-ATX', 'ATX', 'mATX'], 460, 190, [240, 280, 360, 420], 1999],
  'HYPERION': [['E-ATX', 'ATX', 'mATX'], 460, 190, [240, 280, 360, 420], 1599],
};
function casePart(s) {
  const key = Object.keys(CASES).find(k => s.toUpperCase().includes(k.toUpperCase())); if (!key) return null;
  const [forms, maxGpu, maxCooler, rads, price] = CASES[key], name = bare(s), white = /white|WH\b/i.test(s);
  const two = /^lian li\b/i.test(name), brand = two ? 'Lian Li' : name.split(' ')[0].replace(/^DEEPCOOL$/i, 'DeepCool').replace(/^PHANTEKS$/i, 'Phanteks');
  return add('case', { id: `lx-${slug(name)}`, brand, name: name.split(' ').slice(two ? 2 : 1).join(' '), forms, maxGpu, maxCooler, rads, psu: ['ATX'], finish: white ? 'alabaster' : 'obsidian', price: Math.round(price * (white ? 1.05 : 1)) });
}

// ── Families ────────────────────────────────────────────────────────────────
const SPEC_LABEL = { CPU: 'Processor', GPU: 'Graphics', Motherboard: 'Motherboard', RAM: 'Memory', SSD: 'Storage', Cooling: 'Cooling', 'Power supply': 'Power supply',
  Cases: 'Chassis', Fans: 'Fans', Lighting: 'Lighting', OS: 'Operating system', 'Custom cables': 'Custom cables', Radiators: 'Radiators',
  'Pump and Reservoir': 'Pump & reservoir', 'Waterblock for CPU': 'CPU water block', 'Waterblock for GPU': 'GPU water block', Fitting: 'Fittings', Liquid: 'Coolant', Circuit: 'Hardline tubing' };
const ORDER = Object.values(SPEC_LABEL);

// a tier that moves to another series (SERIES_BAND): one model per (model, series) it moves into, numbered after the
// series' own models ("Horus I", "Osiris IV" … Amun keeps X), its price changed by the two cases' prices (× 1.05 VAT)
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII'];
export let LINEUP_MOVED = {};   // old model id → the model its tiers moved to (filled by LINEUP)
export const LINEUP = (() => {
  const fams = new Map(), moved = new Map(), used = {};
  for (const F of [...Object.values(FAMILIES), ...Object.values(CLASSIC)]) (used[F.series] ??= new Set()).add(F.name.split(' ').pop());
  const movedFam = (F, s) => {
    const k = `${F.id}>${s}`;
    if (!moved.has(k)) {
      const n = ROMAN.find(r => !used[s]?.has(r)); (used[s] ??= new Set()).add(n);
      const id = s === 'amun' ? `amun-classic-${ROMAN.indexOf(n) + 1}` : `${s}-${ROMAN.indexOf(n) + 1}`;
      moved.set(k, { id, series: s, name: `${SERIES_TITLE[s]} ${n}`, from: F.id, photo: SERIES_REP[s] });
    }
    return moved.get(k);
  };
  const casePrice = (s, color) => casePart(SERIES_CASE[s][color])?.price || 0;
  for (let [path, priceIncl, raw] of RAW) {
    const m = path.match(/^((?:play|lumen|concept|bastet|radeon)\/[0-9x]+)-(?:(plus|pro|max|ultra)-)?(black|white)$/);
    const famKey = m ? m[1] : path, tier = m?.[2] || 'std', color = m?.[3] || (/white/i.test(raw.Cases || '') ? 'white' : 'black');
    const FS = [FAMILIES[famKey], CLASSIC[famKey]].filter(Boolean); if (!FS.length) continue;
    const specs = Object.fromEntries(Object.entries(raw).map(([k, v]) => [SPEC_LABEL[k] || k, tidy(v).replace(/Concept Design - Level (I+)/, 'Custom hardline loop · Level $1')]).sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0])));
    const build = {
      cpu: cpuPart(raw.CPU)?.id, mobo: moboPart(raw.Motherboard)?.id, ram: ramPart(raw.RAM)?.id, gpu: gpuPart(raw.GPU)?.id,
      storage: ssdPart(raw.SSD)?.id, cooling: coolPart(raw.Cooling || (raw.Radiators ? 'Concept Design - Level I' : ''))?.id,
      psu: psuPart(raw['Power supply'])?.id, case: casePart(raw.Cases)?.id, os: 'win11-pro',
    };
    for (const F0 of FS) {                        // a concept row makes an ELIXIR build and an Amun PC
    let F = F0, incl = priceIncl; const sp = { ...specs }, b = { ...build };
    const band = SERIES_BAND[F0.series];
    if (band && (incl < band[0] || incl > band[1])) {           // priced in another series' band: it moves there
      // in that series' case; if the case's price takes it into yet another band, it goes there (at most 3 tries)
      let s = bandOf(incl), adj = incl, settled = false;
      const inCase = k => (k === F0.series ? incl : incl + Math.round((casePrice(k, color) - casePrice(F0.series, color)) * 1.05));
      for (let k = 0; k < 3; k++) {
        adj = inCase(s);
        const s2 = bandOf(adj); if (s2 === s || s2 === F0.series) { settled = true; break; } s = s2;
      }
      // no series takes it at its price in that series' own case (2026-12-03: an RTX 5080 build costs AED 23,253 in Horus'
      // HYTE Y70 and 22,833 in Bastet's O11 — it went to Bastet priced with the Y70): the series that fits, else the one
      // whose band its price there is nearest, always priced in the case it is built in
      if (!settled) {
        const off = ([k, x]) => Math.max(SERIES_BAND[k][0] - x, x - SERIES_BAND[k][1], 0);
        const opts = SERIES_ORDER.filter(k => SERIES_CASE[k]).map(k => [k, inCase(k)]);
        [s, adj] = opts.find(o => !off(o)) || opts.reduce((a, o) => (off(o) < off(a) ? o : a));
      }
      if (s !== F0.series) { F = movedFam(F0, s); incl = adj; }
    }
    const fam = fams.get(F.id) || { ...F, src: famKey, variants: [] };
    const sc = SERIES_CASE[F.series]?.[color];
    if (sc) { sp.Chassis = sc; b.case = casePart(sc)?.id || b.case; }
    // ELIXIR builds have their own price list (elixir-data.js, owner 2026-11-30); the server reads the same file
    if (F.series === 'elixir') {
      incl = ELIXIR.editions?.[F.id]?.[color] ?? priceIncl;
      // its hardline fittings, and a GPU water block only where one is fitted (owner, 2026-12-01: ELIXIR X only)
      const qty = ELIXIR.loopQty?.[F.id] || [];     // each build has its own count of each fitting
      if (ELIXIR.loop) sp.Fittings = ELIXIR.loop.map(([n], i) => [n, qty[i] || 0]).filter(([, k]) => k).map(([n, k]) => `${k} × ${n}`).join(', ');
      if (ELIXIR.gpuBlock?.[F.id]) sp['GPU water block'] = ELIXIR.gpuBlock[F.id];
      else delete sp['GPU water block'];
    }
    fam.variants.push({ tier, color, priceIncl: incl, price: Math.round(incl / 1.05), specs: sp, build: b, sku: `SKH-${F.id.toUpperCase()}-${tier.toUpperCase()}-${color === 'white' ? 'WHT' : 'BLK'}` });
    fams.set(F.id, fam);
    }
  }
  for (const [id, f] of fams) if (!f.variants.length) fams.delete(id);
  // a model all of whose tiers moved away (Osiris II, Bastet I …): its old address opens where most of them went
  LINEUP_MOVED = Object.fromEntries([...moved.values()].filter(m => !fams.has(m.from) && fams.has(m.id))
    .sort((a, b) => fams.get(b.id).variants.length - fams.get(a.id).variants.length).reverse().map(m => [m.from, m.id]));
  // The numerals follow the price (owner, 2026-12-03: "orient them by pricing"): in each series the cheapest numbered model
  // is I, the next II, and so on with no gaps. Only the name moves; the id, SKU and address of each build stay (a cart, an
  // order or a link never lands on another PC). Named models (Amun X, <Series> Radeon) keep their names. The price that
  // counts is the one its card shows: its cheapest black build (the card opens on black), else its cheapest.
  const low = f => { const b = f.variants.filter(v => v.color === 'black'); return Math.min(...(b.length ? b : f.variants).map(v => v.priceIncl)); };
  for (const s of SERIES_ORDER) {
    const mine = [...fams.values()].filter(f => f.series === s), word = f => f.name.split(' ').pop();
    const numbered = mine.filter(f => ROMAN.includes(word(f)) && word(f) !== 'X'), named = new Set(mine.map(word));
    const free = ROMAN.filter(r => !(r === 'X' && named.has('X')));   // Amun X is a name, not the tenth
    numbered.sort((a, b) => low(a) - low(b) || a.id.localeCompare(b.id, 'en', { numeric: true })).forEach((f, i) => { f.name = `${SERIES_TITLE[s]} ${free[i]}`; });
  }
  for (const f of fams.values()) {
    // a model opens on its cheapest black build (2026-12-03; until then on the reference list's first row, which for a
    // model that tiers moved into was any of them, so the card said "from" one price and the page opened on another)
    const blacks = f.variants.filter(v => v.color === 'black');
    f.default = (blacks.length ? blacks : f.variants).reduce((a, v) => (v.priceIncl < a.priceIncl ? v : a));
    f.tiers = TIER_ORDER.filter(t => f.variants.some(v => v.tier === t));
    f.colors = ['black', 'white'].filter(c => f.variants.some(v => v.color === c));
  }
  return [...fams.values()];
})();

export const variantOf = (fam, tier, color) => fam.variants.find(v => v.tier === tier && v.color === color)
  || fam.variants.find(v => v.tier === tier) || fam.variants.find(v => v.color === color) || fam.default;
