// Turns the reference lineup (lineup-data.js: 66 variants = model × tier × colour) into
//   1) configurator parts (registered into PARTS, with compatibility attributes parsed from the names)
//   2) product families with tiers + colours for the catalog / StarForge-style product page.
// House names are our own; component names are public facts. Part prices are estimates used only
// for configurator deltas — the family/variant price comes from the reference list.
import RAW from './lineup-data.js?v=34357db8ac';
import { PARTS } from './parts.js?v=34357db8ac';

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
  'concept/5': { id: 'amun-1', series: 'amun', name: 'Amun I' },
  'concept/7': { id: 'amun-2', series: 'amun', name: 'Amun II' },
  'concept/9': { id: 'amun-3', series: 'amun', name: 'Amun III' },
  'concept/x': { id: 'amun-x', series: 'amun', name: 'Amun X' },
  atom: { id: 'bastet-1', series: 'bastet', name: 'Bastet I' },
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
  const existing = PARTS.cpu.find(p => s.includes(p.name)); if (existing) return existing;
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
function gpuPart(s) {
  const m = s.match(/RTX (50[6-9]0)( Ti)?/); if (!m) return null;
  const chip = m[1] + (m[2] || ''), [base, power, len] = GPU_BASE[chip], name = bare(s), brand = maker(name);
  const line = (name.match(/ASTRAL|STRIX|TUF|PRIME|EAGLE|AERO|OC/) || ['STD'])[0];
  const existing = PARTS.gpu.find(p => p.chip === `RTX ${chip}` && p.brand === brand && p.name.toUpperCase().includes(line)); if (existing) return existing;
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
  'Y70': [['ATX', 'mATX', 'ITX'], 422, 180, [240, 280, 360], 2499], 'V3000': [['E-ATX', 'ATX', 'mATX'], 460, 190, [240, 280, 360, 420], 1999],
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

export const LINEUP = (() => {
  const fams = new Map();
  for (const [path, priceIncl, raw] of RAW) {
    const m = path.match(/^((?:play|lumen|concept)\/[0-9x]+)-(?:(plus|pro|max|ultra)-)?(black|white)$/);
    const famKey = m ? m[1] : path, tier = m?.[2] || 'std', color = m?.[3] || (/white/i.test(raw.Cases || '') ? 'white' : 'black');
    const F = FAMILIES[famKey]; if (!F) continue;
    const specs = Object.fromEntries(Object.entries(raw).map(([k, v]) => [SPEC_LABEL[k] || k, tidy(v).replace(/Concept Design - Level (I+)/, 'Custom hardline loop · Level $1')]).sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0])));
    const build = {
      cpu: cpuPart(raw.CPU)?.id, mobo: moboPart(raw.Motherboard)?.id, ram: ramPart(raw.RAM)?.id, gpu: gpuPart(raw.GPU)?.id,
      storage: ssdPart(raw.SSD)?.id, cooling: coolPart(raw.Cooling || (raw.Radiators ? 'Concept Design - Level I' : ''))?.id,
      psu: psuPart(raw['Power supply'])?.id, case: casePart(raw.Cases)?.id, os: 'win11-pro',
    };
    const fam = fams.get(famKey) || { ...F, src: famKey, variants: [] };
    fam.variants.push({ tier, color, priceIncl, price: Math.round(priceIncl / 1.05), specs, build, sku: `SKH-${F.id.toUpperCase()}-${tier.toUpperCase()}-${color === 'white' ? 'WHT' : 'BLK'}` });
    fams.set(famKey, fam);
  }
  for (const f of fams.values()) {
    f.default = f.variants[0];   // the reference list puts the recommended variant first
    f.tiers = TIER_ORDER.filter(t => f.variants.some(v => v.tier === t));
    f.colors = ['black', 'white'].filter(c => f.variants.some(v => v.color === c));
  }
  return [...fams.values()];
})();

export const variantOf = (fam, tier, color) => fam.variants.find(v => v.tier === tier && v.color === color)
  || fam.variants.find(v => v.tier === tier) || fam.variants.find(v => v.color === color) || fam.default;
