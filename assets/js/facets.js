// Shop filters, one set per category — written as a buyer would look for things (Microless-style groups, tuned for
// this store). Every value comes from data the product already carries: its attributes, its spec rows and the
// manufacturer's spec sheet (Icecat). A group appears only when it has at least two values to choose from.
//   { id, label, get(p) -> value | [values], order?: [...] | 'num' | 'desc', swatch?: true, kinds?: [...] }
import { t } from './ui.js?v=cd735fffea';
import { PRODUCTS } from './catalog.js?v=cd735fffea';

const ic = (p, ...names) => { for (const g of p.icecat?.specs || []) for (const [k, v] of g.rows || []) if (names.includes(k)) return String(v); return null; };
const num = s => { const m = String(s ?? '').replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; };
const yes = s => /^yes\b/i.test(String(s || ''));
const nm = p => `${p.name} ${p.mpn || ''}`;
const range = (v, steps, unit = '') => {   // steps: [[max, label], …, [Infinity, label]]
  if (v == null) return null; for (const [max, label] of steps) if (v <= max) return label.replace('{u}', unit); return null; };
const colourOf = p => {
  const c = p.attrs?.color || ic(p, 'Product colour') || '';
  const s = `${c} ${p.name}`;
  if (/white|snow|ice\b|frost/i.test(s) && !/black/i.test(c)) return 'White';
  if (/black/i.test(c)) return 'Black';
  const first = c.split(/[,/]/)[0].trim();
  return first ? first[0].toUpperCase() + first.slice(1).toLowerCase() : null;
};
// a model shown as one card with colour swatches (p.cv) counts under every colour it comes in
export const editionColour = (p, v) => colourOf({ ...p, ...v, attrs: { ...(v.attrs || p.attrs), color: v.color } });
const COLOUR = { id: 'Colour', label: 'Colour', get: p => (p.cv ? [...new Set(p.cv.map(v => editionColour(p, v)))] : colourOf(p)), swatch: true };
export const SWATCH = { Black: '#0E0F11', White: '#F2F0EA', Grey: '#8A8F96', Gray: '#8A8F96', Graphite: '#4A4F56', Silver: '#C9CBCE', Red: '#C8333A', Blue: '#2F6FD6',
  Pink: '#E8A0B4', Green: '#4CAF6A', Orange: '#E8833A', Purple: '#8A5CD6', Yellow: '#E8C547', Brown: '#7A5538', Gold: '#C5A46D', Turquoise: '#3FC1C9', Beige: '#D8C8A8' };

// ── per-kind building blocks ──────────────────────────────────────────────────────────────────────────────────────
const gpuSeries = c => { const m = String(c || ''); return /RTX\s?50/.test(m) ? 'GeForce RTX 50 Series' : /RTX\s?40/.test(m) ? 'GeForce RTX 40 Series' : /RTX\s?30/.test(m) ? 'GeForce RTX 30 Series'
  : /RX\s?90/.test(m) ? 'Radeon RX 9000 Series' : /RX\s?7\d/.test(m) ? 'Radeon RX 7000 Series' : /RX\s?6\d/.test(m) ? 'Radeon RX 6000 Series' : /ARC/i.test(m) ? 'Intel Arc' : /PRO|ADA/i.test(m) ? 'Professional' : null; };
// "RTX 5060 / Ti": one choice for a GPU and every version of it (Ti, SUPER, XT, XTX, GRE) — pick it and you see each 5060
// and 5060 Ti, never a 5070. The versions listed come from what the catalogue actually sells.
const gpuBase = c => String(c || '').replace(/\s+(Ti SUPER|Ti|SUPER|XTX|XT|GRE)$/i, '');
let GPU_FAMS = null;
const gpuFamily = c => {
  if (!c) return null;
  if (!GPU_FAMS) {
    const m = new Map();
    for (const x of PRODUCTS) { const ch = x.kind === 'gpu' && x.attrs?.chip; if (!ch) continue; const b = gpuBase(ch), sfx = ch.slice(b.length).trim(); (m.get(b) || m.set(b, new Set()).get(b)).add(sfx); }
    const order = ['', 'SUPER', 'Ti', 'Ti SUPER', 'XT', 'XTX', 'GRE'];
    GPU_FAMS = new Map([...m].map(([b, set]) => [b, [b, ...[...set].filter(Boolean).sort((x, y) => order.indexOf(x) - order.indexOf(y))].join(' / ')]));
  }
  return GPU_FAMS.get(gpuBase(c)) || c;
};
// newest and fastest gaming GPUs first; workstation cards (RTX PRO / Ada) after them
const GAMING_FIRST = (a, b) => (/PRO|Ada/.test(a) - /PRO|Ada/.test(b)) || (GPU_RANK(b) - GPU_RANK(a));
const GPU_RANK = c => { const m = String(c || ''); const n = num(m.replace(/^\D+/, '')) || 0; return (/PRO|Ada/i.test(m) ? 9e4 : 0) + (/RTX|RX/.test(m) ? n : 0) + (/Ti|XT/.test(m) ? 5 : 0) + (/SUPER|XTX/.test(m) ? 3 : 0); };
const RES_NAME = { '1920 x 1080': 'Full HD 1920 × 1080', '1920 x 1200': 'WUXGA 1920 × 1200', '2560 x 1440': 'QHD 2560 × 1440', '2560 x 1600': 'WQXGA 2560 × 1600', '3440 x 1440': 'UWQHD 3440 × 1440',
  '3840 x 2160': '4K UHD 3840 × 2160', '5120 x 1440': 'DQHD 5120 × 1440', '5120 x 2160': '5K2K 5120 × 2160', '5120 x 2880': '5K 5120 × 2880', '7680 x 2160': '8K2K 7680 × 2160', '2560 x 1080': 'UW-FHD 2560 × 1080' };
const resOf = s => { const m = String(s || '').match(/(\d{3,4})\s*[x×]\s*(\d{3,4})/); if (!m) return null; const k = `${m[1]} x ${m[2]}`; return RES_NAME[k] || `${m[1]} × ${m[2]}`; };
const RES_ORDER = Object.values(RES_NAME);
const switchType = s => { const v = String(s || ''); return /magnet|hall|hfx|rapid|analog/i.test(v) ? 'Magnetic (Hall effect)' : /optical/i.test(v) ? 'Optical' : /low.?profile/i.test(v) ? 'Low-profile'
  : /red|linear|yellow|silver|black|speed|nx red|lumi/i.test(v) ? 'Linear' : /brown|tactile|snow|white|clear|purple|nx brown/i.test(v) ? 'Tactile' : /blue|click|green|nx blue/i.test(v) ? 'Clicky' : v ? 'Mechanical' : null; };

const PC = [   // gaming PCs & workstations: every variant counts (a family is available with any of its tiers' parts)
  { id: 'Graphics', label: 'Graphics card', order: 'desc', get: p => vars(p).map(s => (s.Graphics || '').match(/(RTX\s?PRO\s?\d+|RTX\s?\d{4}(\s?Ti)?(\s?SUPER)?|RX\s?\d{4}(\s?XTX|\s?XT)?)/i)?.[1]?.replace(/\s+/g, ' ')).filter(Boolean) },
  { id: 'Processor brand', label: 'Processor brand', get: p => vars(p).map(s => (/intel/i.test(s.Processor) ? 'Intel' : /amd|ryzen/i.test(s.Processor) ? 'AMD' : null)).filter(Boolean) },
  { id: 'Memory size', label: 'Memory', order: 'num', get: p => vars(p).map(s => { const g = num((s.Memory || '').match(/(\d+)\s?GB/i)?.[1]); return g ? `${g} GB` : null; }).filter(Boolean) },
  { id: 'Storage size', label: 'Storage', order: 'num', get: p => vars(p).map(s => { const m = (s.Storage || '').match(/(\d+(\.\d+)?)\s?(tb|gb)/i); return m ? (m[3].toLowerCase() === 'tb' ? `${m[1]} TB` : `${m[1]} GB`) : null; }).filter(Boolean) },
  { id: 'Cooling', label: 'Cooling', get: p => vars(p).map(s => (/\b(240|280|360|420)\b|liquid|aio|loop|lc\b/i.test(s.Cooling || '') ? 'Liquid cooling' : s.Cooling ? 'Air cooling' : null)).filter(Boolean) },
  { id: 'Colour', label: 'Colour', swatch: true, get: p => (p.family?.colors || [p.color]).filter(Boolean).map(c => c[0].toUpperCase() + c.slice(1)) },
];
const vars = p => (p.family?.variants?.length ? p.family.variants.map(v => v.specs || {}) : [p.specs || {}]);

const DEFS = {
  'gaming-pcs': PC,
  workstations: PC,
  'luxury-phones': [
    { id: 'Model', label: 'Model', get: p => p.device || p.name.split('·')[0].trim() },
    { id: 'Collection', label: 'Collection', get: p => p.collection },
    { id: 'Storage size', label: 'Storage', order: 'num', get: p => (p.storage || []).map(x => x.s) },
    { id: 'Edition', label: 'Edition', get: p => (p.limited ? 'Numbered limited edition' : 'Atelier edition') },
  ],
  laptops: [
    { id: 'Laptop type', label: 'Laptop type', get: p => p.attrs?.type },
    { id: 'Screen size', label: 'Screen size', order: 'num', get: p => (p.attrs?.screen ? `${p.attrs.screen}"` : null) },
    { id: 'Graphics', label: 'Graphics', order: 'desc', get: p => p.attrs?.gpu?.replace(/\s*Laptop.*$/i, '') },
    { id: 'Processor brand', label: 'Processor brand', get: p => (/intel/i.test(p.attrs?.cpu) ? 'Intel' : /amd|ryzen/i.test(p.attrs?.cpu) ? 'AMD' : null) },
    { id: 'Processor', label: 'Processor', get: p => p.attrs?.cpu?.replace(/^(AMD|Intel)\s+/i, '') },
    { id: 'Memory size', label: 'Memory', order: 'num', get: p => (p.attrs?.ram ? `${p.attrs.ram} GB` : null) },
    { id: 'Storage size', label: 'Storage', order: 'num', get: p => (p.attrs?.ssd ? `${p.attrs.ssd} TB SSD` : null) },
    { id: 'Refresh rate', label: 'Refresh rate', order: 'num', get: p => { const h = num((p.attrs?.display || '').match(/(\d{2,3})\s?Hz/i)?.[1]); return h ? `${h} Hz` : null; } },
    { id: 'Resolution', label: 'Resolution', order: RES_ORDER, get: p => resOf(p.attrs?.display) },
    { id: 'Panel type', label: 'Panel type', get: p => p.attrs?.panel },
  ],
  'graphics-cards': [
    { id: 'GPU maker', label: 'GPU maker', get: p => p.attrs?.vendor },
    { id: 'GPU model', label: 'GPU model', order: GAMING_FIRST, get: p => gpuFamily(p.attrs?.chip) },
    { id: 'Graphics chip', label: 'Exact chip', order: GAMING_FIRST, get: p => p.attrs?.chip },
    { id: 'Generation', label: 'Generation', get: p => gpuSeries(p.attrs?.chip) },
    { id: 'Video memory', label: 'Video memory', order: 'num', get: p => (p.attrs?.vram ? `${p.attrs.vram} GB` : null) },
    { id: 'Memory type', label: 'Memory type', get: p => ic(p, 'Graphics card memory type') },
    { id: 'Card length', label: 'Card length', order: ['Up to 250 mm', '250 – 300 mm', '300 – 340 mm', 'Over 340 mm'],
      get: p => range(p.attrs?.length, [[250, 'Up to 250 mm'], [300, '250 – 300 mm'], [340, '300 – 340 mm'], [Infinity, 'Over 340 mm']]) },
    { id: 'Slot width', label: 'Slot width', order: ['2 slot', '2.5 slot', '3 slot', '3.5+ slot'], get: p => { const w = p.attrs?.slots; if (!w) return null;
      const r = Math.ceil(w * 2 - .2) / 2; return r >= 3.5 ? '3.5+ slot' : r <= 2 ? '2 slot' : `${r} slot`; } },
    { id: 'Recommended PSU', label: 'Recommended PSU', order: ['550 W', '650 W', '750 W', '850 W', '1000 W and up'], get: p => { const w = num(ic(p, 'Minimum system power supply')); if (!w) return null;
      const step = [550, 650, 750, 850].find(x => w <= x); return step ? `${step} W` : '1000 W and up'; } },
    { id: 'Power connector', label: 'Power connector', get: p => { const s = ic(p, 'Supplementary power connectors') || ''; return /16|12v-?2x6|12vhpwr/i.test(s) ? '16-pin (12V-2x6)' : /3\s?x\s?8|8\s?\+\s?8\s?\+\s?8/i.test(s) ? '3 × 8-pin' : /2\s?x\s?8|8\s?\+\s?8/i.test(s) ? '2 × 8-pin' : /8/.test(s) ? '1 × 8-pin' : null; } },
    { id: 'Edition', label: 'Edition', get: p => (/\bOC\b|-O\d+G/i.test(nm(p)) ? 'Factory overclocked (OC)' : 'Standard') },
    COLOUR,
  ],
  processors: [
    { id: 'Socket', label: 'Socket', get: p => p.attrs?.socket },
    { id: 'Series', label: 'Series', get: p => p.attrs?.generation },
    { id: 'Cores', label: 'Cores', order: 'num', get: p => (p.attrs?.cores ? `${p.attrs.cores} cores` : null) },
    { id: 'Gaming cache', label: 'Gaming cache', get: p => (/X3D/i.test(p.name) ? 'AMD 3D V-Cache' : null) },
    { id: 'Integrated graphics', label: 'Integrated graphics', get: p => (p.attrs?.igpu === false || /\bF\b|-\d+F\b|\d+KF\b/.test(p.name) ? 'No (needs a graphics card)' : 'Yes') },
    { id: 'Unlocked', label: 'Overclocking', get: p => (/\d+K\b|\d+KF\b|Ryzen/i.test(p.name) ? 'Unlocked' : 'Locked') },
    { id: 'Cooler', label: 'Cooler in box', get: p => (/with .*cool|wraith|box cooler/i.test(p.name) ? 'Cooler included' : 'No cooler') },
  ],
  motherboards: [
    { id: 'Platform', label: 'Platform', get: p => (/AM\d/.test(p.attrs?.socket) ? 'AMD' : /LGA/.test(p.attrs?.socket) ? 'Intel' : null) },
    { id: 'Socket', label: 'Socket', get: p => p.attrs?.socket },
    { id: 'Chipset', label: 'Chipset', get: p => p.attrs?.chipset },
    { id: 'Form factor', label: 'Form factor', order: ['E-ATX', 'ATX', 'mATX', 'ITX'], get: p => p.attrs?.form },
    { id: 'Memory type', label: 'Memory type', get: p => p.attrs?.mem },
    { id: 'Wi-Fi', label: 'Wi-Fi', order: ['Wi-Fi 7', 'Wi-Fi 6E', 'Wi-Fi 6', 'No Wi-Fi'], get: p => { const w = ic(p, 'Top Wi-Fi standard') || ''; return /7|be/i.test(w) ? 'Wi-Fi 7' : /6e/i.test(w) ? 'Wi-Fi 6E' : /6|ax/i.test(w) ? 'Wi-Fi 6' : p.attrs?.wifi ? 'Wi-Fi 6' : 'No Wi-Fi'; } },
    { id: 'M.2 slots', label: 'M.2 slots', order: 'num', get: p => (p.attrs?.m2 ? `${p.attrs.m2 >= 5 ? '5+' : p.attrs.m2} × M.2` : null) },
    { id: 'PCIe 5.0', label: 'PCIe 5.0', get: p => (p.attrs?.gen5 === true ? 'PCIe 5.0 ready' : p.attrs?.gen5 === false ? 'PCIe 4.0' : null) },
    { id: 'Memory slots', label: 'Memory slots', order: 'num', get: p => (p.attrs?.slots ? `${p.attrs.slots} slots` : null) },
    COLOUR,
  ],
  memory: [
    { id: 'Memory type', label: 'Memory type', get: p => p.attrs?.type },
    { id: 'Kit capacity', label: 'Kit capacity', order: 'num', get: p => (p.attrs?.capacity ? `${p.attrs.capacity} GB` : null) },
    { id: 'Modules', label: 'Modules', order: 'num', get: p => (p.attrs?.sticks ? (p.attrs.sticks === 1 ? '1 module' : `${p.attrs.sticks}-module kit`) : null) },
    { id: 'Speed', label: 'Speed', order: 'num', get: p => (p.attrs?.speed ? `${p.attrs.speed} MT/s` : null) },
    { id: 'CAS latency', label: 'CAS latency', order: 'num', get: p => (p.attrs?.cl ? `CL${p.attrs.cl}` : null) },
    { id: 'Profile', label: 'Overclock profile', get: p => [yes(ic(p, 'Intel Extreme Memory Profile (XMP)')) && 'Intel XMP', yes(ic(p, 'AMD Extended Profiles for Overclocking (EXPO)')) && 'AMD EXPO'].filter(Boolean) },
    { id: 'Lighting', label: 'Lighting', get: p => (p.attrs?.rgb ? 'RGB' : 'No lighting') },
    COLOUR,
  ],
  storage: [
    { id: 'Capacity', label: 'Capacity', order: 'num', get: p => { const c = p.attrs?.capacity; return c ? (c < 1 ? `${Math.round(c * 1000)} GB` : `${c} TB`) : null; } },
    { id: 'Interface', label: 'Interface', get: p => p.attrs?.interface },
    { id: 'PCIe generation', label: 'PCIe generation', order: 'num', get: p => (p.attrs?.gen ? `PCIe Gen ${p.attrs.gen}` : null) },
    { id: 'Read speed', label: 'Read speed', order: ['Up to 3,500 MB/s', '3,500 – 7,000 MB/s', '7,000 – 10,000 MB/s', 'Over 10,000 MB/s'],
      get: p => range(num(ic(p, 'Read speed')), [[3500, 'Up to 3,500 MB/s'], [7000, '3,500 – 7,000 MB/s'], [10000, '7,000 – 10,000 MB/s'], [Infinity, 'Over 10,000 MB/s']]) },
    { id: 'Form factor', label: 'Form factor', get: p => p.attrs?.form },
    { id: 'Heatsink', label: 'Heatsink', get: p => (/heatsink/i.test(p.name) ? 'With heatsink (PS5-ready)' : null) },
    { id: 'Use', label: 'Use', get: p => (/portable|external|usb/i.test(`${p.name} ${p.attrs?.interface}`) ? 'Portable' : 'Internal') },
  ],
  hdd: [
    { id: 'Capacity', label: 'Capacity', order: 'num', get: p => (p.attrs?.capacity ? `${p.attrs.capacity} TB` : null) },
    { id: 'Designed for', label: 'Designed for', order: ['Desktop', 'Gaming', 'NAS', 'Surveillance', 'Enterprise'], get: p => p.attrs?.use },
    { id: 'Series', label: 'Series', get: p => p.attrs?.line },
    { id: 'Spindle speed', label: 'Spindle speed', order: 'num', get: p => (p.attrs?.rpm ? `${p.attrs.rpm} RPM` : null) },
    { id: 'Cache', label: 'Cache', order: 'num', get: p => (p.attrs?.cache ? `${p.attrs.cache} MB` : null) },
  ],
  'power-supplies': [
    { id: 'Wattage', label: 'Wattage', order: 'num', get: p => (p.attrs?.watt ? `${p.attrs.watt} W` : null) },
    { id: '80 PLUS', label: '80 PLUS rating', order: ['Titanium', 'Platinum', 'Gold', 'Silver', 'Bronze'], get: p => p.attrs?.efficiency },
    { id: 'Modular', label: 'Cables', order: ['Full', 'Semi', 'No'], get: p => ({ Full: 'Fully modular', Semi: 'Semi-modular', No: 'Fixed cables' }[p.attrs?.modular]) },
    { id: 'ATX 3.1', label: 'Standard', get: p => (p.attrs?.atx3 ? 'ATX 3.1 · PCIe 5.1 (16-pin)' : 'ATX 2.x') },
    { id: 'Form factor', label: 'Form factor', get: p => p.attrs?.form },
    COLOUR,
  ],
  cases: [
    { id: 'Case size', label: 'Case size', get: p => { const f = `${ic(p, 'Form factor') || ''} ${p.name}`; return /full/i.test(f) ? 'Full tower' : /mini|itx|small/i.test(f) && !/mid/i.test(f) ? 'Mini / small form factor' : /micro|matx|m-atx/i.test(f) && !/mid/i.test(f) ? 'Micro tower' : 'Mid tower'; } },
    { id: 'Motherboard support', label: 'Motherboard support', order: ['E-ATX', 'ATX', 'mATX', 'ITX'], get: p => p.attrs?.forms || [] },
    { id: 'Graphics card clearance', label: 'Graphics card clearance', order: ['Up to 330 mm', '330 – 380 mm', '380 – 420 mm', 'Over 420 mm'],
      get: p => range(p.attrs?.maxGpu, [[330, 'Up to 330 mm'], [380, '330 – 380 mm'], [420, '380 – 420 mm'], [Infinity, 'Over 420 mm']]) },
    { id: 'Radiator support', label: 'Radiator support', order: 'num', get: p => (p.attrs?.rads || []).map(r => `${r} mm`) },
    { id: 'Glass', label: 'Side panel', get: p => (/panoramic|pano|dual.?chamber|aquarium|o11|vision/i.test(p.name) ? 'Panoramic glass' : yes(ic(p, 'Side window')) || /tempered|glass/i.test(p.name) ? 'Tempered glass' : null) },
    COLOUR,
  ],
  cooling: [
    { id: 'Cooler type', label: 'Cooler type', get: p => (p.attrs?.type === 'aio' ? 'Liquid (all-in-one)' : p.attrs?.type === 'air' ? 'Air cooler' : null) },
    { id: 'Radiator', label: 'Radiator size', order: 'num', get: p => (p.attrs?.rad ? `${p.attrs.rad} mm` : null) },
    { id: 'Socket', label: 'Socket support', get: p => p.attrs?.sockets || [] },
    { id: 'Display', label: 'Pump display', get: p => (/lcd|screen|display|vision|elite/i.test(p.name) && p.attrs?.type === 'aio' ? 'LCD screen' : null) },
    { id: 'Lighting', label: 'Lighting', get: p => (/a?rgb/i.test(p.name) ? 'ARGB' : 'No lighting') },
    { id: 'Cooler height', label: 'Cooler height', order: ['Up to 150 mm', '150 – 160 mm', 'Over 160 mm'], get: p => range(p.attrs?.height, [[150, 'Up to 150 mm'], [160, '150 – 160 mm'], [Infinity, 'Over 160 mm']]) },
    COLOUR,
  ],
  'case-fans': [
    { id: 'Fan size', label: 'Fan size', order: 'num', get: p => (p.attrs?.size ? `${p.attrs.size} mm` : null) },
    { id: 'Pack', label: 'Pack', order: 'num', get: p => (p.attrs?.qty ? (p.attrs.qty === 1 ? 'Single fan' : `${p.attrs.qty}-pack`) : null) },
    { id: 'Lighting', label: 'Lighting', get: p => (p.attrs?.rgb ? 'ARGB' : 'No lighting') },
    { id: 'PWM', label: 'Speed control', get: p => (yes(ic(p, 'Pulse-width modulation (PWM) support')) || /pwm/i.test(p.name) ? 'PWM' : null) },
    { id: 'Reverse', label: 'Blade', get: p => (/reverse/i.test(p.name) ? 'Reverse blade' : null) },
    COLOUR,
  ],
  monitors: [
    { id: 'Screen size', label: 'Screen size', order: ['Up to 24.9"', '25 – 27.9"', '28 – 32.9"', '34 – 39.9"', '40" and up'],
      get: p => range(p.attrs?.size, [[24.9, 'Up to 24.9"'], [27.9, '25 – 27.9"'], [32.9, '28 – 32.9"'], [39.9, '34 – 39.9"'], [Infinity, '40" and up']]) },
    { id: 'Resolution', label: 'Resolution', order: RES_ORDER, get: p => resOf(p.attrs?.resolution) },
    { id: 'Refresh rate', label: 'Refresh rate', order: 'num', get: p => (p.attrs?.refresh ? `${p.attrs.refresh} Hz` : null) },
    { id: 'Panel type', label: 'Panel type', get: p => p.attrs?.panel },
    { id: 'Response time', label: 'Response time', order: ['0.03 ms (OLED)', '0.5 ms', '1 ms', '2 – 5 ms'], get: p => { const r = num(ic(p, 'Response time')); return r == null ? null : r <= .1 ? '0.03 ms (OLED)' : r <= .5 ? '0.5 ms' : r <= 1 ? '1 ms' : '2 – 5 ms'; } },
    { id: 'Adaptive sync', label: 'Adaptive sync', get: p => [yes(ic(p, 'NVIDIA G-SYNC')) && 'NVIDIA G-SYNC', yes(ic(p, 'AMD FreeSync')) && 'AMD FreeSync'].filter(Boolean) },
    { id: 'HDR', label: 'HDR', get: p => { const h = ic(p, 'High Dynamic Range (HDR) technology') || ''; const m = h.match(/True Black \d+|DisplayHDR \d+/i); return m ? m[0].replace(/^displayhdr/i, 'DisplayHDR') : /hdr/i.test(h) ? 'HDR10' : null; } },
    { id: 'Aspect ratio', label: 'Aspect ratio', get: p => { const a = ic(p, 'Native aspect ratio'); return a ? ({ '16:9': '16:9 Standard', '16:10': '16:10', '21:9': '21:9 Ultrawide', '32:9': '32:9 Super ultrawide' }[a] || a) : null; } },
    { id: 'Curved', label: 'Curved', get: p => (p.attrs?.curved ? 'Curved' : 'Flat') },
  ],
  'gaming-chairs': [
    { id: 'Upholstery', label: 'Upholstery', get: p => { const m = `${p.attrs?.material || ''} ${ic(p, 'Seat material') || ''}`; return /mesh/i.test(m) ? 'Mesh' : /fabric|textile|cloth|velvet/i.test(m) ? 'Fabric' : /pu|polyurethane|synthetic|faux/i.test(m) ? 'PU leather' : /leather/i.test(m) ? 'Leather' : null; } },
    { id: 'Max user weight', label: 'Max user weight', order: ['Up to 120 kg', '120 – 150 kg', 'Over 150 kg'], get: p => range(p.attrs?.maxWeight, [[120, 'Up to 120 kg'], [150, '120 – 150 kg'], [Infinity, 'Over 150 kg']]) },
    { id: 'Armrests', label: 'Armrests', order: ['4D', '3D', '2D', '1D'], get: p => (String(ic(p, 'Armrest adjustment type', 'Armrest type') || p.attrs?.arms || '').match(/\b([1-4])D\b/i)?.[1] || '').replace(/^(\d)$/, '$1D') || null },
    { id: 'Lumbar', label: 'Lumbar support', get: p => (yes(ic(p, 'Lumbar pillow', 'Lumbar support')) ? 'Lumbar pillow' : null) },
    COLOUR,
  ],
  mice: [
    { id: 'Connection', label: 'Connection', notKinds: ['headset'], get: p => p.attrs?.connect },   // headsets get the fuller Connectivity group
    { id: 'Battery life', label: 'Battery life', kinds: ['headset', 'mouse'], order: ['Up to 30 h', '30 – 60 h', '60 – 100 h', 'Over 100 h'], get: p => range(p.attrs?.battery || num(ic(p, 'Battery life (max)', 'Continuous audio playback time')), [[30, 'Up to 30 h'], [60, '30 – 60 h'], [100, '60 – 100 h'], [Infinity, 'Over 100 h']]) },
    { id: 'Weight', label: 'Weight', kinds: ['mouse'], order: ['Ultralight (under 60 g)', '60 – 80 g', '80 – 100 g', 'Over 100 g'], get: p => range(p.attrs?.weight || num(ic(p, 'Weight')), [[59, 'Ultralight (under 60 g)'], [80, '60 – 80 g'], [100, '80 – 100 g'], [Infinity, 'Over 100 g']]) },
    { id: 'Sensor', label: 'Sensor resolution', kinds: ['mouse'], order: ['Up to 16,000 DPI', '16,000 – 26,000 DPI', 'Over 26,000 DPI'], get: p => range(p.attrs?.dpi || num(ic(p, 'Movement resolution')), [[16000, 'Up to 16,000 DPI'], [26000, '16,000 – 26,000 DPI'], [Infinity, 'Over 26,000 DPI']]) },
    { id: 'Polling rate', label: 'Polling rate', kinds: ['mouse'], order: 'num', get: p => { const r = num(ic(p, 'Polling rate')); return r ? `${r.toLocaleString('en-US')} Hz` : null; } },
    { id: 'Buttons', label: 'Buttons', kinds: ['mouse'], order: ['Up to 6', '7 – 10', 'MMO (11 and more)'], get: p => range(p.attrs?.buttons || num(ic(p, 'Buttons quantity')), [[6, 'Up to 6'], [10, '7 – 10'], [Infinity, 'MMO (11 and more)']]) },
    COLOUR,
  ],
  keyboards: [
    { id: 'Connection', label: 'Connection', notKinds: ['headset'], get: p => p.attrs?.connect },   // headsets get the fuller Connectivity group
    { id: 'Form factor', label: 'Form factor', kinds: ['keyboard'], order: ['Full-size', 'TKL', '75%', '65%', '60%'], get: p => p.attrs?.form },
    { id: 'Switch type', label: 'Switch type', kinds: ['keyboard'], get: p => switchType(p.attrs?.switches || ic(p, 'Keyboard key switch')) },
    { id: 'Backlight', label: 'Backlight', kinds: ['keyboard'], get: p => { const b = `${ic(p, 'Backlight colour') || ''} ${ic(p, 'Backlight type') || ''}`; return /rgb|multi/i.test(b) || /rgb/i.test(p.name) ? 'RGB' : yes(ic(p, 'Backlight')) ? 'Single colour' : null; } },
    { id: 'Layout', label: 'Layout', kinds: ['keyboard', 'combo'], get: p => { const l = String(p.attrs?.layout || ''); return /arab/i.test(l) ? 'Arabic / English' : /us|qwerty|english/i.test(l) ? 'US English' : /uk/i.test(l) ? 'UK English' : null; } },
    { id: 'Wrist rest', label: 'Wrist rest', kinds: ['keyboard'], get: p => (yes(ic(p, 'Wrist rest')) ? 'Wrist rest included' : null) },
    COLOUR,
  ],
  headsets: [
    { id: 'Headphone type', label: 'Headphone type', kinds: ['headset'], get: p => ({ Circumaural: 'Over-ear', 'Supra-aural': 'On-ear', Intraaural: 'In-ear', 'In-ear': 'In-ear' }[ic(p, 'Ear coupling')] || (ic(p, 'Ear coupling') ? 'Over-ear' : null)) },
    { id: 'Connectivity', label: 'Connectivity', kinds: ['headset'], get: p => { const c = ic(p, 'Connectivity technology') || '', out = [];
      const bt = yes(ic(p, 'Bluetooth')), rf = /wireless/i.test(c) || p.attrs?.connect === 'Wireless';
      if (rf && bt) out.push('Dual-mode (2.4 GHz + Bluetooth)'); else if (rf) out.push('2.4 GHz wireless'); else if (bt) out.push('Bluetooth');
      const usb = ic(p, 'USB connector') || ''; if (/type-c|usb-c/i.test(usb)) out.push('USB-C'); else if (yes(ic(p, 'USB connectivity'))) out.push('USB-A');
      if (yes(ic(p, '3.5 mm connector'))) out.push('3.5 mm audio jack'); return out; } },
    { id: 'Noise cancellation', label: 'Noise cancellation', kinds: ['headset'], get: p => (p.attrs?.anc || yes(ic(p, 'Active Noise Cancelling (ANC)')) ? 'Active noise cancelling (ANC)' : 'Passive isolation') },
    { id: 'Microphone', label: 'Microphone type', kinds: ['headset'], get: p => { const m = `${ic(p, 'Microphone type') || p.attrs?.mic || ''} ${ic(p, 'Detachable microphone') || ''}`; return /detach/i.test(m) || yes(ic(p, 'Detachable microphone')) ? 'Detachable boom' : /boom|flip|retract/i.test(m) ? 'Boom microphone' : /built|in-line|inline|array/i.test(m) ? 'Built-in microphone' : null; } },
    { id: 'Driver size', label: 'Driver size', kinds: ['headset'], order: ['Under 40 mm', '40 – 50 mm', 'Over 50 mm'], get: p => range(p.attrs?.driver, [[39, 'Under 40 mm'], [50, '40 – 50 mm'], [Infinity, 'Over 50 mm']]) },
    { id: 'Battery life', label: 'Battery life', kinds: ['headset', 'mouse'], order: ['Up to 30 h', '30 – 60 h', '60 – 100 h', 'Over 100 h'], get: p => range(p.attrs?.battery || num(ic(p, 'Battery life (max)', 'Continuous audio playback time')), [[30, 'Up to 30 h'], [60, '30 – 60 h'], [100, '60 – 100 h'], [Infinity, 'Over 100 h']]) },
    { id: 'Platform', label: 'Works with', kinds: ['headset'], get: p => (p.attrs?.platform || '').split(', ').filter(Boolean) },
    COLOUR,
  ],
  'keyboard-mouse-sets': [
    { id: 'Connection', label: 'Connection', notKinds: ['headset'], get: p => p.attrs?.connect },   // headsets get the fuller Connectivity group
    { id: 'Layout', label: 'Layout', kinds: ['keyboard', 'combo'], get: p => { const l = String(p.attrs?.layout || ''); return /arab/i.test(l) ? 'Arabic / English' : /us|qwerty|english/i.test(l) ? 'US English' : /uk/i.test(l) ? 'UK English' : null; } },
    COLOUR,
  ],
  'pc-accessories': [{ id: 'Type', label: 'Type', get: p => p.attrs?.part || p.filters?.Type }, COLOUR],
  'liquid-cooling': [{ id: 'Type', label: 'Type', get: p => p.attrs?.part || p.filters?.Type }, { id: 'Socket', label: 'Socket', get: p => p.attrs?.socket }, COLOUR],
  'thermal-paste': [{ id: 'Amount', label: 'Amount', order: 'num', get: p => (p.attrs?.grams ? `${p.attrs.grams} g` : null) }],
};

export const facetsFor = cat => DEFS[cat] || [];
// cached per product: facet id -> array of values
const cache = new WeakMap();
export function valuesOf(p, def) {
  let m = cache.get(p); if (!m) cache.set(p, (m = {}));
  if (!(def.id in m)) { let v; try { v = def.get(p); } catch { v = null; } m[def.id] = [].concat(v ?? []).filter(x => x != null && x !== '').map(String); }
  return m[def.id];
}
export const facetLabel = def => t('fc.' + def.id, def.label);
// value labels: technical values (RTX 5090, 16 GB) stay as they are; words get translated where a translation exists
export const valueLabel = v => t('fv.' + v, v);
export function sortValues(def, entries) {
  const o = def.order, natural = (a, b) => a[0].localeCompare(b[0], undefined, { numeric: true });
  if (Array.isArray(o)) return entries.sort((a, b) => ((o.indexOf(a[0]) + 1 || 99) - (o.indexOf(b[0]) + 1 || 99)) || natural(a, b));
  if (typeof o === 'function') return entries.sort((a, b) => o(a[0], b[0]));
  if (o === 'num') return entries.sort((a, b) => (num(a[0]) ?? 1e9) - (num(b[0]) ?? 1e9) || natural(a, b));
  if (o === 'desc') return entries.sort((a, b) => GPU_RANK(b[0]) - GPU_RANK(a[0]) || natural(b, a));
  return entries.sort((a, b) => b[1] - a[1] || natural(a, b));   // most common first
}
