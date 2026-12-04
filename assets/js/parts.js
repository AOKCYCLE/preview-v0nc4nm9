import { retail } from './pricing.js?v=fa0ed293f0';
import { REMOTE, API_BASE } from './config.js?v=fa0ed293f0';
// Component database for the configurator AND the component catalog.
// Specs are public manufacturer data (approximate); prices are SAMPLE AED net values.
// In production this comes from the PIM / supplier feed, not a JS file.

export const STEPS = [
  { id: 'cpu',     en: 'Processor',       ar: 'المعالج' },
  { id: 'mobo',    en: 'Motherboard',     ar: 'اللوحة الأم' },
  { id: 'ram',     en: 'Memory',          ar: 'الذاكرة' },
  { id: 'gpu',     en: 'Graphics card',   ar: 'كرت الشاشة' },
  { id: 'storage', en: 'Storage',         ar: 'التخزين' },
  { id: 'cooling', en: 'Cooling',         ar: 'التبريد' },
  { id: 'psu',     en: 'Power supply',    ar: 'مزود الطاقة' },
  { id: 'case',    en: 'Chassis',         ar: 'الهيكل' },
  { id: 'os',      en: 'Operating system',ar: 'نظام التشغيل' },
];

export const PARTS = {
  cpu: [
    { id: 'r5-9600x',   brand: 'AMD',   name: 'Ryzen 5 9600X',            socket: 'AM5',     cores: 6,  threads: 12, boost: 5.4, power: 88,  price: 849 },
    { id: 'r7-9700x',   brand: 'AMD',   name: 'Ryzen 7 9700X',            socket: 'AM5',     cores: 8,  threads: 16, boost: 5.5, power: 88,  price: 1149 },
    { id: 'r7-9800x3d', brand: 'AMD',   name: 'Ryzen 7 9800X3D',          socket: 'AM5',     cores: 8,  threads: 16, boost: 5.2, power: 162, price: 1899, tags: ['best'] },
    { id: 'r9-9950x',   brand: 'AMD',   name: 'Ryzen 9 9950X',            socket: 'AM5',     cores: 16, threads: 32, boost: 5.7, power: 230, price: 2349 },
    { id: 'r9-9950x3d', brand: 'AMD',   name: 'Ryzen 9 9950X3D',          socket: 'AM5',     cores: 16, threads: 32, boost: 5.7, power: 230, price: 2899 },
    { id: 'cu5-245k',   brand: 'Intel', name: 'Core Ultra 5 245K',        socket: 'LGA1851', cores: 14, threads: 14, boost: 5.2, power: 159, price: 1049 },
    { id: 'cu7-265k',   brand: 'Intel', name: 'Core Ultra 7 265K',        socket: 'LGA1851', cores: 20, threads: 20, boost: 5.5, power: 250, price: 1399 },
    { id: 'cu9-285k',   brand: 'Intel', name: 'Core Ultra 9 285K',        socket: 'LGA1851', cores: 24, threads: 24, boost: 5.7, power: 250, price: 2199 },
    { id: 'tr-9970x',   brand: 'AMD',   name: 'Ryzen Threadripper 9970X', socket: 'sTR5',    cores: 32, threads: 64, boost: 5.4, power: 350, price: 9999 },
  ],
  mobo: [
    { id: 'b850-tomahawk', brand: 'MSI',      name: 'MAG B850 Tomahawk WiFi',        socket: 'AM5',     chipset: 'B850',  form: 'ATX',   mem: 'DDR5',       slots: 4, maxMem: 256,  m2: 4, gen5: true,  price: 1049 },
    { id: 'x870e-strix',   brand: 'ASUS',     name: 'ROG Strix X870E-E Gaming WiFi', socket: 'AM5',     chipset: 'X870E', form: 'ATX',   mem: 'DDR5',       slots: 4, maxMem: 256,  m2: 5, gen5: true,  price: 2149 },
    { id: 'b850i-strix',   brand: 'ASUS',     name: 'ROG Strix B850-I Gaming WiFi',  socket: 'AM5',     chipset: 'B850',  form: 'ITX',   mem: 'DDR5',       slots: 2, maxMem: 128,  m2: 2, gen5: true,  price: 1299 },
    { id: 'z890-tomahawk', brand: 'MSI',      name: 'MAG Z890 Tomahawk WiFi',        socket: 'LGA1851', chipset: 'Z890',  form: 'ATX',   mem: 'DDR5',       slots: 4, maxMem: 256,  m2: 4, gen5: true,  price: 1349 },
    { id: 'z890-hero',     brand: 'ASUS',     name: 'ROG Maximus Z890 Hero',         socket: 'LGA1851', chipset: 'Z890',  form: 'ATX',   mem: 'DDR5',       slots: 4, maxMem: 256,  m2: 6, gen5: true,  price: 2799 },
    { id: 'b860m-aorus',   brand: 'GIGABYTE', name: 'B860M AORUS Elite WiFi6E',      socket: 'LGA1851', chipset: 'B860',  form: 'mATX',  mem: 'DDR5',       slots: 4, maxMem: 256,  m2: 3, gen5: false, price: 799 },
    { id: 'trx50-sage',    brand: 'ASUS',     name: 'Pro WS TRX50-SAGE WiFi',        socket: 'sTR5',    chipset: 'TRX50', form: 'E-ATX', mem: 'DDR5 RDIMM', slots: 4, maxMem: 1024, m2: 3, gen5: true,  price: 3899 },
  ],
  ram: [
    { id: 'ddr5-32-6000',   brand: 'G.SKILL',  name: 'Trident Z5 RGB 32 GB (2×16) DDR5-6000 CL30',  type: 'DDR5',       sticks: 2, capacity: 32,  speed: 6000, price: 449 },
    { id: 'ddr5-64-6000',   brand: 'CORSAIR',  name: 'Dominator Titanium 64 GB (2×32) DDR5-6000',   type: 'DDR5',       sticks: 2, capacity: 64,  speed: 6000, price: 849, tags: ['best'] },
    { id: 'ddr5-96-6400',   brand: 'G.SKILL',  name: 'Trident Z5 RGB 96 GB (2×48) DDR5-6400',       type: 'DDR5',       sticks: 2, capacity: 96,  speed: 6400, price: 1299 },
    { id: 'ddr5-128-5600',  brand: 'Kingston', name: 'FURY Beast RGB 128 GB (4×32) DDR5-5600',      type: 'DDR5',       sticks: 4, capacity: 128, speed: 5600, price: 1649 },
    { id: 'ddr5-192-5600',  brand: 'CORSAIR',  name: 'Vengeance RGB 192 GB (4×48) DDR5-5600',       type: 'DDR5',       sticks: 4, capacity: 192, speed: 5600, price: 2499 },
    { id: 'rdimm-256-6400', brand: 'Kingston', name: 'Server Premier 256 GB (4×64) DDR5-6400 ECC RDIMM', type: 'DDR5 RDIMM', sticks: 4, capacity: 256, speed: 6400, price: 7999 },
  ],
  gpu: [
    { id: 'rtx5060ti',   brand: 'MSI',      name: 'GeForce RTX 5060 Ti 16 GB',       chip: 'RTX 5060 Ti',  vram: 16, length: 250, slots: 2, power: 180, price: 1899 },
    { id: 'rtx5070',     brand: 'GIGABYTE', name: 'GeForce RTX 5070 12 GB',          chip: 'RTX 5070',     vram: 12, length: 270, slots: 2.5, power: 250, price: 2399 },
    { id: 'rtx5070ti',   brand: 'ASUS',     name: 'TUF GeForce RTX 5070 Ti 16 GB',   chip: 'RTX 5070 Ti',  vram: 16, length: 305, slots: 3, power: 300, price: 3599, tags: ['best'] },
    { id: 'rtx5080',     brand: 'MSI',      name: 'GeForce RTX 5080 16 GB Gaming Trio', chip: 'RTX 5080',  vram: 16, length: 330, slots: 3, power: 360, price: 5299 },
    { id: 'rtx5090',     brand: 'ASUS',     name: 'ROG Astral GeForce RTX 5090 32 GB', chip: 'RTX 5090',   vram: 32, length: 357, slots: 3.5, power: 575, price: 10499, tags: ['new'] },
    { id: 'rx9070xt',    brand: 'Sapphire', name: 'NITRO+ Radeon RX 9070 XT 16 GB',  chip: 'RX 9070 XT',   vram: 16, length: 320, slots: 3, power: 304, price: 2799 },
    { id: 'rx9070',      brand: 'PowerColor', name: 'Red Devil Radeon RX 9070 16 GB', chip: 'RX 9070',     vram: 16, length: 300, slots: 3, power: 220, price: 2399, was: 2599, tags: ['offer'] },
    { id: 'rtxpro6000',  brand: 'NVIDIA',   name: 'RTX PRO 6000 Blackwell 96 GB',    chip: 'RTX PRO 6000', vram: 96, length: 304, slots: 2, power: 600, price: 36999 },
  ],
  storage: [
    { id: '990evo-1tb',  brand: 'Samsung', name: '990 EVO Plus 1 TB NVMe SSD',  gen: 4, capacity: 1, price: 329 },
    { id: '990pro-2tb',  brand: 'Samsung', name: '990 PRO 2 TB NVMe SSD',       gen: 4, capacity: 2, price: 749, tags: ['best'] },
    { id: 'sn850x-4tb',  brand: 'WD',      name: 'WD_BLACK SN850X 4 TB NVMe SSD', gen: 4, capacity: 4, price: 1249 },
    { id: 't705-2tb',    brand: 'Crucial', name: 'T705 2 TB PCIe 5.0 NVMe SSD', gen: 5, capacity: 2, price: 1149, was: 1299, tags: ['offer'] },
    { id: '9100pro-4tb', brand: 'Samsung', name: '9100 PRO 4 TB PCIe 5.0 NVMe SSD', gen: 5, capacity: 4, price: 2099, tags: ['new'] },
  ],
  cooling: [
    { id: 'air-l9',    brand: 'Noctua',      name: 'NH-L9x65 low-profile air cooler', type: 'air', height: 65,  rating: 95,  sockets: ['AM5', 'LGA1851'], price: 249 },
    { id: 'air-d15',   brand: 'Noctua',      name: 'NH-D15 G2 dual-tower air cooler', type: 'air', height: 168, rating: 250, sockets: ['AM5', 'LGA1851'], price: 649 },
    { id: 'aio-240',   brand: 'Lian Li',     name: 'Galahad II Trinity 240 mm AIO',   type: 'aio', rad: 240,    rating: 220, sockets: ['AM5', 'LGA1851'], price: 449 },
    { id: 'aio-360b',  brand: 'ARCTIC',      name: 'Liquid Freezer III Pro 360 AIO',  type: 'aio', rad: 360,    rating: 300, sockets: ['AM5', 'LGA1851'], price: 449 },
    { id: 'aio-360',   brand: 'ASUS',        name: 'ROG Ryujin III 360 ARGB AIO',     type: 'aio', rad: 360,    rating: 300, sockets: ['AM5', 'LGA1851'], price: 1099 },
    { id: 'aio-420',   brand: 'ARCTIC',      name: 'Liquid Freezer III Pro 420 AIO',  type: 'aio', rad: 420,    rating: 330, sockets: ['AM5', 'LGA1851'], price: 549 },
    { id: 'aio-tr360', brand: 'SilverStone', name: 'XE360-TR5 360 mm AIO (sTR5)',      type: 'aio', rad: 360,    rating: 400, sockets: ['sTR5'], price: 1199 },
  ],
  psu: [
    { id: 'psu-750g',   brand: 'MSI',      name: 'MAG A750GL 750 W 80+ Gold',             watt: 750,  form: 'ATX', price: 399 },
    { id: 'psu-850g',   brand: 'CORSAIR',  name: 'RM850x 850 W 80+ Gold ATX 3.1',         watt: 850,  form: 'ATX', price: 549, tags: ['best'] },
    { id: 'psu-1000p',  brand: 'Seasonic', name: 'Vertex PX-1000 1000 W 80+ Platinum',    watt: 1000, form: 'ATX', price: 899 },
    { id: 'psu-1200p',  brand: 'ASUS',     name: 'ROG Thor 1200 W 80+ Platinum III',      watt: 1200, form: 'ATX', price: 1199 },
    { id: 'psu-1600t',  brand: 'CORSAIR',  name: 'AX1600i 1600 W 80+ Titanium',           watt: 1600, form: 'ATX', price: 2099 },
    { id: 'psu-850sfx', brand: 'CORSAIR',  name: 'SF850 850 W 80+ Platinum SFX',          watt: 850,  form: 'SFX', price: 849 },
  ],
  // House chassis — the 3D model is this case. finish maps to the 3D material set.
  case: [
    { id: 'obelisk-obsidian',  brand: 'house', name: 'Obelisk Mid · Obsidian',        forms: ['ATX', 'mATX', 'ITX'],   maxGpu: 400, maxCooler: 170, rads: [240, 280, 360],      psu: ['ATX', 'SFX'], finish: 'obsidian',  price: 649 },
    { id: 'obelisk-alabaster', brand: 'house', name: 'Obelisk Mid · Alabaster',       forms: ['ATX', 'mATX', 'ITX'],   maxGpu: 400, maxCooler: 170, rads: [240, 280, 360],      psu: ['ATX', 'SFX'], finish: 'alabaster', price: 649 },
    { id: 'obelisk-sand',      brand: 'house', name: 'Obelisk Mid · Sand Gold Edition', forms: ['ATX', 'mATX', 'ITX'], maxGpu: 400, maxCooler: 170, rads: [240, 280, 360],      psu: ['ATX', 'SFX'], finish: 'sand',      price: 899, tags: ['new'] },
    { id: 'sanctum-xl',        brand: 'house', name: 'Sanctum XL · Obsidian',         forms: ['E-ATX', 'ATX', 'mATX'], maxGpu: 460, maxCooler: 185, rads: [240, 280, 360, 420], psu: ['ATX'],        finish: 'obsidian',  price: 1099 },
    { id: 'canopic-itx',       brand: 'house', name: 'Canopic ITX · Obsidian',        forms: ['ITX'],                  maxGpu: 335, maxCooler: 70,  rads: [240],                psu: ['SFX'],        finish: 'obsidian',  price: 749 },
  ],
  os: [
    { id: 'win11-home', brand: 'Microsoft', name: 'Windows 11 Home', price: 549 },
    { id: 'win11-pro',  brand: 'Microsoft', name: 'Windows 11 Pro',  price: 799 },
    { id: 'ubuntu',     brand: 'Canonical', name: 'Ubuntu 24.04 LTS', price: 0 },
    { id: 'no-os',      brand: '—',         name: 'No operating system', price: 0 },
  ],
};

// ── Imported component catalogue (data/catalog/components.json, built by tools/catalog/import_catalog.py) ──
// Every imported product becomes a configurator option here, so the shop and the PC builder use the same data.
async function loadCatalog() {
  // The back office serves the live catalogue (prices, stock, visibility and new products from the admin); a static copy
  // of the site falls back to the bundled file.
  if (REMOTE) {
    try {
      const r = await fetch(API_BASE + 'store/catalog', { cache: 'no-cache', credentials: 'same-origin' });
      if (r.ok) return await r.json();
    } catch { /* fall back to the file */ }
  }
  try {
    const r = await fetch(new URL('../../data/catalog/components.json?v=fa0ed293f0', import.meta.url), { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } catch (err) {
    console.warn('Component catalogue not loaded — the builder falls back to the sample parts.', err);
    return { products: [] };
  }
}
export const CATALOG = await loadCatalog();

// Repeated products (owner, 2026-11-28: "delete any product repeated … leave the best one"). Graphics cards are where
// the maker lists one card several times: "Dual RX7600-O8G", "-O8G-V2" and "-O8G-EVO" are the same card, same specs,
// same price. Two cards of one brand whose names match once the part code (its chip and memory are already in the
// name) and the OC / EVO / V2 tags are left out, with the same specs and price, are one product; the best one stays
// (a real photo first, then the fuller description, then the factory-overclocked edition, then the older listing) and
// the others leave the shop, the builder and search. Their old links open the one that stays (REPEAT_OF).
// Only graphics cards: in other categories the code is the model itself (B650-A ≠ B650E-F, ZOWIE EC3 ≠ U2), and BTF
// cards (connectors on the back) are a different card.
export const REPEAT_OF = {};
// repeats removed for good on 2026-11-30 (owner: "any repetitive product delete it"; data/catalog/removed.json): the
// same item had two listings. Their old links open the listing that stayed.
Object.assign(REPEAT_OF, {
  'chair-cougar-cgr-eli-glb': 'chair-cougar-3meliglb-0001',
  'keyboard-asus-90mp0346-bkea01': 'keyboard-asus-90mp0346-bkfa00',
  'gpu-asus-90yv0lw1-m0na00': 'gpu-asus-asus-rog-astral-geforce-rtx-5090-32gb-gddr7-oc-edition-graph',
  'storage-samsung-mz-vap4t0b-am': 'storage-samsung-mz-vap4t0bw',
  'storage-samsung-mz-vap8t0b-am': 'storage-samsung-mz-vap8t0bw',
  'storage-seagate-zp1024gv3a002-10pk': 'storage-seagate-zp1024gv3a002',
  'psu-asus-rog-loki-850p-sfx-l-white-gaming': 'psu-asus-90ye00n2-b0na00',
  // repeated listings deleted for good on 2026-12-04 (owner: "delete any archived product permanently")
  'gpu-asus-90yv0ih2-m0na00': 'gpu-asus-90yv0ih1-m0na00',
  'gpu-asus-90yv0ld0-m0na00': 'gpu-asus-90yv0ih1-m0na00',
  'gpu-asus-90yv0lv5-m0na00': 'gpu-asus-90yv0lv4-m0na00',
  'gpu-asus-90yv0lwb-m0na00': 'gpu-asus-90yv0lwa-m0na00',
  'gpu-asus-90yv0lx1-m0na00': 'gpu-asus-90yv0lx4-m0na00',
  'gpu-asus-90yv0ly1-m0na00': 'gpu-asus-90yv0ly0-m0na00',
  'gpu-asus-90yv0lz1-m0na00': 'gpu-asus-90yv0lz0-m0na00',
  'gpu-asus-90yv0m81-m0na00': 'gpu-asus-90yv0m80-m0na00',
  'gpu-asus-90yv0m91-m0na00': 'gpu-asus-90yv0m90-m0na00',
  'gpu-asus-90yv0md0-m0na00': 'gpu-asus-90yv0md1-m0na00',
  'gpu-asus-90yv0mh1-m0na00': 'gpu-asus-90yv0mh0-m0na00',
  'gpu-asus-90yv0mh7-m0na00': 'gpu-asus-90yv0mh6-m0na00',
  'gpu-asus-90yv0n01-m0na00': 'gpu-asus-90yv0n00-m0na00',
  'gpu-asus-90yv0n15-m0na00': 'gpu-asus-90yv0ps0-m0na00',
  'gpu-asus-90yv0n31-m0na00': 'gpu-asus-90yv0n30-m0na00',
  'gpu-asus-90yv0n73-m0na00': 'gpu-asus-90yv0n72-m0na00',
  'gpu-asus-asus-dual-geforce-rtx-5060-ti-16gb-gddr7-oc-edition-graphics': 'gpu-asus-90yv0mh0-m0na00',
  'gpu-asus-asus-dual-geforce-rtx-5060-ti-8gb-gddr7-oc-edition-graphics-': 'gpu-asus-90yv0mp2-m0na00',
  'gpu-asus-asus-prime-radeon-rx-9070-oc-edition-16gb-gddr6-graphics-car': 'gpu-asus-90yv0mq0-m0na00',
  'gpu-asus-asus-tuf-gaming-geforce-rtx-5070-12gb-gddr7-oc-edition-graph': 'gpu-asus-90yv0lz0-m0na00',
  'gpu-asus-asus-tuf-gaming-geforce-rtx-5090-32gb-gddr7-oc-edition-graph': 'gpu-asus-90yv0ly0-m0na00',
  'gpu-gigabyte-gv-n5050wf2ocv2-8gd': 'gpu-gigabyte-gv-n5050wf2oc-8gd',
  'psu-asus-90ye00s2-b0za00': 'psu-asus-90ye00s2-b0da00',
  'psu-asus-90ye00s3-b0za00': 'psu-asus-90ye00s3-b0da00',
  'psu-asus-90ye00u0-b0nb00': 'psu-asus-90ye00u0-b0na00',
  'psu-asus-90ye00u1-b0na00': 'psu-asus-90ye00u1-b0nb00',
  'psu-asus-90ye00z1-b0na00': 'psu-asus-90ye00z1-b0aa00',
});
(() => {
  const SKIP = new Set(['ean', 'mpn', 'sku', 'length', 'weight', 'depth', 'code', 'part']);
  const key = p => [p.brand, /\bBTF\b/i.test(p.name),
    String(p.name).toLowerCase().replace(/\b[a-z0-9]*(?:rtx|rx|gtx|arc)[a-z0-9]*\d[a-z0-9]*(?:-[a-z0-9]+)+\b/g, ' ').replace(/\b(oc|evo|v\d)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(),
    JSON.stringify(Object.entries(p.attrs || {}).filter(([k]) => !SKIP.has(k)).sort()), p.price ?? ''].join('|');
  const score = p => (p.image && !p.image.placeholder ? 8 : 0) + (String(p.description || '').length > 200 ? 2 : 0) + (/-O\d+G|\bOC\b/i.test(p.name) ? 1 : 0) - (p.number || 0) / 1e6;
  const groups = new Map();
  for (const p of CATALOG.products) if (p.kind === 'gpu') { const k = key(p); (groups.get(k) || groups.set(k, []).get(k)).push(p); }
  for (const g of groups.values()) if (g.length > 1) {
    const [best, ...rest] = g.sort((a, b) => score(b) - score(a));
    rest.forEach(p => { REPEAT_OF[p.id] = best.id; });
  }
  // the same card listed twice: once from the maker's data feed (with its part number) and once from an older
  // hand-entered page without one ("ASUS TUF Gaming GeForce RTX 5090 32GB GDDR7 OC Edition"): brand, chip, memory,
  // OC or not, colour and series words all match → the listing with the part number stays
  const CODE = /\b[a-z0-9]*(?:rtx|rx|gtx|arc)[a-z0-9]*\d[a-z0-9]*(?:-[a-z0-9]+)+\b/g;
  const GENERIC = /\b(nvidia|amd|intel|geforce|radeon|graphics|card|edition|gddr\d+x?|\d+\s?gb|\d+g|oc|soc|gaming|white|black)\b/g;
  const twin = p => { const a = p.attrs || {}, chipW = String(a.chip || '').toLowerCase().split(/\s+/);
    // a part code keeps its edition words ("-COD-BO7", "-LC") — only the chip, memory and plain tags drop out
    const words = String(p.name).toLowerCase().replace(CODE, m => ' ' + m.split('-').filter(s => !/(rtx|rx|gtx|arc)\d|^o?\d+g$|^(gaming|white|black|evo|v\d|a|oc)$/.test(s)).join(' ') + ' ').replace(GENERIC, ' ').split(/[^a-z0-9!]+/).filter(w => w && !chipW.includes(w) && w !== String(p.brand).toLowerCase());
    return [p.brand, a.chip, a.vram, /-O\d+G|\bS?OC\b/i.test(p.name), /white/i.test(p.name + ' ' + (a.color || '')), /\bBTF\b/i.test(p.name), [...new Set(words)].sort().join(' ')].join('|'); };
  const byTwin = new Map();
  for (const p of CATALOG.products) if (p.kind === 'gpu' && !REPEAT_OF[p.id]) { const k = twin(p); (byTwin.get(k) || byTwin.set(k, []).get(k)).push(p); }
  for (const g of byTwin.values()) {
    const withPart = g.filter(p => p.mpn).sort((a, b) => score(b) - score(a)); if (!withPart.length) continue;
    g.filter(p => !p.mpn).forEach(p => { REPEAT_OF[p.id] = withPart[0].id; });
  }
  // the same product under two region plug codes (ASUS 90YE00S2-B0DA00 / -B0ZA00, any category): same base part number,
  // specs and price -> one product; the best listing stays
  const region = p => { const m = String(p.mpn || '').match(/^([A-Z0-9]{6,})-B0[A-Z]{2}\d\d$/i); return m && [p.brand, m[1].toUpperCase(), JSON.stringify(Object.entries(p.attrs || {}).filter(([k]) => !SKIP.has(k)).sort()), p.price ?? ''].join('|'); };
  const byRegion = new Map();
  for (const p of CATALOG.products) if (!REPEAT_OF[p.id]) { const k = region(p); if (k) (byRegion.get(k) || byRegion.set(k, []).get(k)).push(p); }
  for (const g of byRegion.values()) if (g.length > 1) { const [best, ...rest] = g.sort((a, b) => score(b) - score(a)); rest.forEach(p => { REPEAT_OF[p.id] = best.id; }); }
  CATALOG.products = CATALOG.products.filter(p => !REPEAT_OF[p.id]);
})();
export const EXTRA_KINDS = { fan: 'Case fans', loop: 'Liquid cooling', paste: 'Thermal paste', accessory: 'Accessories' };
PARTS.extras = [];
const STEP_OF = { cpu: 'cpu', mobo: 'mobo', ram: 'ram', gpu: 'gpu', storage: 'storage', cooler: 'cooling', psu: 'psu', case: 'case',
  fan: 'extras', loop: 'extras', paste: 'extras', accessory: 'extras' };
for (const p of CATALOG.products) {
  const step = STEP_OF[p.kind];
  if (!step || !p.configurator || p.price == null) continue;
  const a = p.attrs || {};
  const n = v => (v === undefined ? null : v);
  const base = { id: p.id, brand: p.brand, name: p.name, price: p.price, src: 'catalog', image: p.image, stock: p.stock || 'in', review: p.review || [] };
  // a shop price from the back office (the owner's price or a promotion) replaces the mark-up rule; builds keep the net
  if (p.shop_price != null) Object.assign(base, { net: p.price, price: p.shop_price, was: p.was ?? null });
  const map = {
    cpu: () => ({ socket: a.socket, cores: a.cores, threads: a.threads, boost: a.boost, power: n(a.power), memory: a.memory, generation: a.generation }),
    mobo: () => ({ socket: a.socket, chipset: a.chipset, form: a.form, mem: a.mem, slots: n(a.slots), maxMem: n(a.maxMem), m2: n(a.m2), gen5: n(a.gen5) }),
    ram: () => ({ type: a.type, sticks: a.sticks, capacity: a.capacity, speed: a.speed }),
    gpu: () => ({ chip: a.chip, vram: a.vram, length: n(a.length), slots: a.slots || 2, power: n(a.power) }),
    storage: () => ({ gen: n(a.gen), capacity: a.capacity, iface: a.interface || 'NVMe', form: a.form }),
    cooling: () => ({ type: a.type, height: n(a.height), rad: n(a.rad), rating: a.rating || 150, sockets: a.sockets || [] }),
    psu: () => ({ watt: a.watt, form: a.form || 'ATX', efficiency: a.efficiency }),
    case: () => ({ forms: a.forms || [], maxGpu: n(a.maxGpu), maxCooler: n(a.maxCooler), rads: a.rads || [], psu: a.psu || ['ATX'],
      finish: /white|snow/i.test(a.color || p.name) ? 'alabaster' : 'obsidian' }),
    extras: () => ({ kind: p.kind, group: EXTRA_KINDS[p.kind], size: a.size, qty: a.qty, part: a.part }),
  };
  PARTS[step].push({ ...base, ...map[step]() });
}

// Sample parts that are the same product as an imported one are folded into it (old ids keep working as aliases).
const ALIAS = {};
const SAMPLE_SAME_AS = {
  mobo: { 'x870e-strix': 'ROG STRIX X870E-E GAMING', 'b850i-strix': 'ROG STRIX B850-I GAMING', 'z890-tomahawk': 'MAG Z890 TOMAHAWK WIFI',
    'z890-hero': 'ROG MAXIMUS Z890 HERO', 'b860m-aorus': 'B860M AORUS ELITE WIFI6E', 'trx50-sage': 'Pro WS TRX50-SAGE WIFI' },
  ram: { 'ddr5-32-6000': 'Trident Z5 RGB DDR5 32GB (2x16GB) 6000MT/s CL30' },
  cooling: { 'air-l9': 'NH-L9x65', 'air-d15': 'NH-D15 G2', 'aio-240': 'GALAHAD II Trinity 240', 'aio-360': 'ROG RYUJIN III 360' },
  psu: { 'psu-750g': 'MAG A750GL', 'psu-850g': 'RM850x', 'psu-1200p': 'ROG THOR 1200W', 'psu-1600t': 'AX1600i' },
};
const up = s => String(s || '').toUpperCase();
const GPU_LINE = /(ROG ASTRAL|TUF|PRIME|DUAL|GAMING TRIO|VENTUS|SUPRIM|WINDFORCE|EAGLE|AORUS|GAMING OC|FOUNDERS|NITRO\+|RED DEVIL)/;
const SSD_LINE = /(990 PRO|990 EVO PLUS|9100 PRO|870 EVO|SN850X|T705|FURY RENEGADE|NV3|KC3000|MP600 PRO LPX|MP700 PRO)/;
export function signature(cat, p) {
  const s = up(p.name), b = up(p.brand);
  if (cat === 'cpu') { const m = s.match(/\b(\d{4,5}X3D|\d{4,5}[A-Z]{0,2}|2[2-9]5[KF]{0,2})\b/); return m ? `${b}|${m[1]}` : null; }
  // the colour, a back-connector (BTF, needs its own board) and a liquid-cooled (LC) card are other products: until
  // 2026-12-03 the black ROG ASTRAL RTX 5090 and TUF RTX 5070 Ti of the house PCs folded into the white or BTF card
  if (cat === 'gpu') { const l = s.match(GPU_LINE)?.[1], tag = [/WHITE|\bWHT\b|\bICE\b/.test(s) && 'W', /BTF/.test(s) && 'B', /-LC-|\bLC\b/.test(s) && 'L'].filter(Boolean).join('');
    return l && p.chip ? `${b}|${up(p.chip)}|${p.vram}|${l}|${tag}` : null; }
  if (cat === 'storage') { const l = s.match(SSD_LINE)?.[1]; return l ? `${l}|${p.capacity}|${/HEATSINK/.test(s)}` : null; }
  return null;
}
export function foldDuplicates() {
  for (const cat of Object.keys(PARTS)) {
    const imported = PARTS[cat].filter(p => p.src === 'catalog');
    if (!imported.length) continue;
    const bySig = new Map(imported.map(p => [signature(cat, p), p]).filter(([k]) => k));
    PARTS[cat] = PARTS[cat].filter(p => {
      if (p.src === 'catalog') return true;
      const hint = SAMPLE_SAME_AS[cat]?.[p.id];
      const sig = signature(cat, p);
      const twin = hint ? imported.find(x => up(x.name).includes(up(hint))) : sig && bySig.get(sig);
      if (!twin) return true;
      (ALIAS[cat] ||= {})[p.id] = twin.id;
      return false;
    });
  }
  return ALIAS;
}
export const canonical = (cat, id) => ALIAS[cat]?.[id] || id;
export const part = (cat, id) => { const c = canonical(cat, id); return PARTS[cat]?.find(p => p.id === c); };
export const canonicalBuild = b => Object.fromEntries(Object.entries(b).map(([k, id]) => [k, canonical(k, id)]));
export const fullName = p => (p ? (p.src === 'catalog' ? p.name : `${p.brand === 'house' || p.brand === '—' ? '' : p.brand + ' '}${p.name}`.trim()) : '');
export const needsVerify = p => !!p?.review?.some(r => r.startsWith('specs to verify'));

// One-line spec summary for option cards / catalog cards.
const tbc = (v, unit = '') => (v == null ? 'TBC' : `${v}${unit}`);
export function partSpec(cat, p) {
  switch (cat) {
    case 'cpu': return `${p.cores}C / ${p.threads}T · up to ${p.boost} GHz · ${p.socket}`;
    case 'mobo': return `${p.socket} · ${p.chipset} · ${p.form} · ${p.mem}`;
    case 'ram': return `${p.capacity} GB · ${p.sticks} stick${p.sticks > 1 ? 's' : ''} · ${p.speed} MT/s · ${p.type}`;
    case 'gpu': return `${p.vram} GB · ${tbc(p.length, ' mm')} · ${tbc(p.power, ' W')}`;
    case 'storage': return `${p.capacity} TB · ${p.iface === 'SATA' ? 'SATA 2.5"' : `PCIe ${p.gen ?? '?'}.0 NVMe`}`;
    case 'cooling': return p.type === 'aio' ? `${p.rad} mm radiator · ~${p.rating} W class` : `${tbc(p.height, ' mm')} tall · ~${p.rating} W class`;
    case 'psu': return `${p.watt} W · ${p.form}${p.efficiency ? ` · 80+ ${p.efficiency}` : ''}`;
    case 'case': return `${p.forms.join(' / ')} · GPU ≤ ${tbc(p.maxGpu, ' mm')} · rad ≤ ${p.rads.length ? Math.max(...p.rads) + ' mm' : 'none'}`;
    case 'extras': return [p.group, p.size && `${p.size} mm`, p.qty > 1 && `${p.qty}-pack`, p.part].filter(Boolean).join(' · ');
    default: return '';
  }
}

// ── Compatibility engine ────────────────────────────────────────────────────
// Returns { errors, warnings, power }. Errors block checkout; warnings don't. When a spec needed for a check is
// missing we never claim compatibility: that check becomes a 'verify' warning naming what must be confirmed.
const CORE = ['cpu', 'mobo', 'ram', 'gpu', 'storage', 'cooling', 'psu', 'case'];
export function checkBuild(b) {
  const P = Object.fromEntries(Object.entries(b).filter(([k]) => CORE.includes(k)).map(([k, id]) => [k, part(k, id)]));
  const errors = [], warnings = [];
  const verify = (step, what) => warnings.push({ code: 'verify', step, params: { what }, fix: [] });
  const cheapest = (cat, ok, n = 2) => PARTS[cat].filter(p => p.price != null && ok(p)).sort((a, c) => a.price - c.price).slice(0, n).map(p => ({ cat, id: p.id }));
  const { cpu, mobo, ram, gpu, storage, cooling, psu, case: kase } = P;

  if (cpu && mobo && cpu.socket !== mobo.socket)
    errors.push({ code: 'socket', step: 'mobo', params: { cpu: fullName(cpu), a: cpu.socket, b: mobo.socket },
      fix: cheapest('mobo', m => m.socket === cpu.socket && (!kase || kase.forms.includes(m.form))) });

  const ramOk = r => mobo && r.type === mobo.mem && (mobo.slots == null || r.sticks <= mobo.slots) && (mobo.maxMem == null || r.capacity <= mobo.maxMem);
  if (ram && mobo && ram.type !== mobo.mem)
    errors.push({ code: 'memtype', step: 'ram', params: { a: ram.type, b: mobo.mem }, fix: cheapest('ram', ramOk) });
  else if (ram && mobo && mobo.slots != null && ram.sticks > mobo.slots)
    errors.push({ code: 'memslots', step: 'ram', params: { a: ram.sticks, b: mobo.slots }, fix: cheapest('ram', ramOk) });
  else if (ram && mobo && mobo.maxMem != null && ram.capacity > mobo.maxMem)
    errors.push({ code: 'memmax', step: 'ram', params: { a: ram.capacity, b: mobo.maxMem }, fix: cheapest('ram', ramOk) });
  else if (ram && mobo && (mobo.slots == null || mobo.maxMem == null)) verify('ram', 'memory slots / maximum capacity of the motherboard');

  if (mobo && kase && !kase.forms.includes(mobo.form))
    errors.push({ code: 'form', step: 'case', params: { a: mobo.form, b: fullName(kase) }, fix: cheapest('case', c => c.forms.includes(mobo.form)) });

  if (gpu && kase && gpu.length != null && kase.maxGpu != null && gpu.length > kase.maxGpu)
    errors.push({ code: 'gpulen', step: 'gpu', params: { a: gpu.length, b: kase.maxGpu },
      fix: [...cheapest('case', c => c.maxGpu != null && c.maxGpu >= gpu.length && (!mobo || c.forms.includes(mobo.form)), 1),
            ...cheapest('gpu', g => g.length != null && g.length <= kase.maxGpu && g.price >= gpu.price * 0.4, 1)] });
  else if (gpu && kase && (gpu.length == null || kase.maxGpu == null)) verify('gpu', 'graphics card length vs case clearance');

  // Prefer coolers rated for the CPU's package power; fall back to anything that physically fits.
  const fit = c => fitsCase(c, kase) === true;
  const coolOk = c => (!cpu || c.sockets.includes(cpu.socket)) && fit(c);
  const coolStrong = c => coolOk(c) && (!cpu || cpu.power == null || c.rating >= cpu.power);
  const coolFix = () => cheapest('cooling', PARTS.cooling.some(coolStrong) ? coolStrong : coolOk);
  const caseFit = cooling && kase ? fitsCase(cooling, kase) : true;
  if (cooling && cpu && !cooling.sockets.includes(cpu.socket))
    errors.push({ code: 'coolsock', step: 'cooling', params: { a: cpu.socket }, fix: coolFix() });
  else if (cooling && kase && caseFit === false)
    errors.push({ code: cooling.type === 'aio' ? (kase.rads.length ? 'radfit' : 'norad') : 'coolheight', step: 'cooling',
      params: { a: cooling.type === 'aio' ? cooling.rad : cooling.height, b: cooling.type === 'aio' ? Math.max(0, ...kase.rads) : kase.maxCooler },
      fix: coolFix() });
  else if (cooling && kase && caseFit == null) verify('cooling', cooling.type === 'aio' ? 'radiator size support in the case' : 'CPU cooler height vs case clearance');
  else if (cooling && cpu && cpu.power != null && cooling.rating < cpu.power)
    warnings.push({ code: 'coolweak', step: 'cooling', params: { a: cooling.rating, b: cpu.power },
      fix: cheapest('cooling', c => c.sockets.includes(cpu.socket) && c.rating >= cpu.power && fit(c)) });

  if (psu && kase && !kase.psu.includes(psu.form)) {
    const adapter = psu.form.startsWith('SFX') && kase.psu.includes('ATX');
    (adapter ? warnings : errors).push({ code: adapter ? 'psuadapter' : 'psuform', step: 'psu', params: { a: psu.form, b: kase.psu.join('/') },
      fix: cheapest('psu', p => kase.psu.includes(p.form)) });
  }

  const est = (cpu?.power || 0) + (gpu?.power || 0) + 75;
  const rec = Math.ceil((est * 1.3) / 50) * 50;
  const psuFits = p => !kase || kase.psu.includes(p.form);
  if (psu && psu.watt < est)
    errors.push({ code: 'psulow', step: 'psu', params: { a: psu.watt, b: est }, fix: cheapest('psu', p => p.watt >= rec && psuFits(p)) });
  else if (psu && psu.watt < rec)
    warnings.push({ code: 'psurec', step: 'psu', params: { a: psu.watt, b: rec }, fix: cheapest('psu', p => p.watt >= rec && psuFits(p)) });
  if (psu && ((cpu && cpu.power == null) || (gpu && gpu.power == null))) verify('psu', 'power draw of the CPU / graphics card');

  if (storage && mobo && storage.gen === 5 && mobo.gen5 === false)
    warnings.push({ code: 'gen5', step: 'storage', params: { b: fullName(mobo) }, fix: [] });
  else if (storage && mobo && storage.gen === 5 && mobo.gen5 == null) verify('storage', 'PCIe 5.0 M.2 support on the motherboard');

  return { errors, warnings, power: { est, rec } };
}

// true = fits, false = does not fit, null = unknown (a spec is missing)
export function fitsCase(c, kase) {
  if (!kase) return true;
  if (c.type === 'aio') return c.rad == null ? null : kase.rads.includes(c.rad);
  return c.height == null || kase.maxCooler == null ? null : c.height <= kase.maxCooler;
}

// Is a single option compatible with the rest of the build? Used to dim options with a reason.
export function optionIssue(build, cat, id) {
  const before = new Set(checkBuild(build).errors.map(e => e.code));
  const after = checkBuild({ ...build, [cat]: id }).errors;
  return after.find(e => !before.has(e.code)) || after.find(e => e.step === cat) || null;
}

// Shop prices for parts (owner, 2026-11-28: "the configurator should go up when I change the GPU or any item — everything
// connected"): every part carries the same marked-up price as in the shop (pricing.js), so swapping a part in the builder
// moves the total by the shop difference. `net` keeps the original price: GILTRO's own build prices are made from it and
// do not change. Called once by catalog.js, after the lineup has added its parts.
let retailed = false;
export function applyRetail() {
  if (retailed) return; retailed = true;
  for (const [k, list] of Object.entries(PARTS)) {
    if (k === 'os') continue;                              // software is not a catalogue product
    for (const p of list) if (p.price != null && p.net == null) { p.net = p.price; p.price = retail(p.price, k === 'gpu' ? 'gpu' : k, p.chip || p.name); }
  }
}
export function buildPrice(b, extras = {}, net = false) {
  const pr = x => (net ? x?.net ?? x?.price : x?.price) || 0;
  return Object.entries(b).reduce((s, [k, id]) => s + pr(part(k, id)), 0)
    + Object.entries(extras).reduce((s, [id, q]) => s + pr(part('extras', id)) * q, 0);
}

// 3D model parameters derived from a build.
// The 3D model follows the real parts (owner, 2026-11-30): the case's size class and every part's own colour, read from
// the part (a white graphics card, memory, cooler or power supply says so in its name). pc3d uses these only for an
// "exact" build (the configurator); the home page and product cards keep their house look.
const toneOf = p => (p && /\bwhite\b|\bwht\b|\bwh\b|snow|frost|alabaster/i.test(`${p.name} ${p.id}`) ? 'white' : 'black');
export function caseSize(k) {
  if (!k) return 'mid';
  const n = String(k.name || ''), f = k.forms || [];
  // what the maker calls it comes first ("Midi Tower" is mid even when it takes an E-ATX board) …
  if (/full[\s-]?tower|super[\s-]?tower|big[\s-]?tower|\bxl\b/i.test(n)) return 'large';
  if (/mid[i]?[\s-]?tower/i.test(n)) return 'mid';
  if (/mini[\s-]?itx|\bitx\b|\bsff\b|small form/i.test(n) && !f.includes('ATX')) return 'small';
  if (/micro[\s-]?(atx|tower)|\bm-?atx\b|mini[\s-]?tower/i.test(n)) return 'compact';
  // … then the boards it takes: ITX only = small, no ATX = compact, E-ATX with room for the longest cards = large
  if (f.length && f.every(x => x === 'ITX')) return 'small';
  if (f.length && !f.includes('ATX') && !f.includes('E-ATX')) return 'compact';
  if (f.includes('E-ATX') && (k.maxGpu || 0) >= 455) return 'large';
  return 'mid';
}
// the drive's size on its label in the 3D model ("2 TB", "500 GB")
const capLabel = c => (c == null ? 'SSD' : c >= 1 ? `${+c.toFixed(2)} TB` : `${Math.round(c * 1000)} GB`);
export function buildTo3D(b) {
  const gpu = part('gpu', b.gpu), cool = part('cooling', b.cooling), ram = part('ram', b.ram), kase = part('case', b.case), psu = part('psu', b.psu), ssd = part('storage', b.storage);
  return {
    // a workstation's two to four graphics cards (a part with n > 1) and the drive the buyer chose (owner, 2026-11-30:
    // "every configurator follows the 3D")
    gpuCount: gpu?.n || 1, storageKind: ssd?.iface === 'SATA' ? 'sata' : 'nvme', storageLabel: capLabel(ssd?.capacity),
    finish: kase?.finish || 'obsidian',
    gpuLength: Math.min(4.0, (gpu?.length || 310) / 100),
    gpuSlots: gpu?.slots || 3,
    cooler: cool?.type || 'aio',
    radiator: cool?.rad || 360,
    coolerHeight: Math.min(1.75, (cool?.height || 168) / 100),
    ramSticks: ram?.sticks || 2,
    size: caseSize(kase), gpuTone: toneOf(gpu), ramTone: toneOf(ram), coolTone: toneOf(cool), psuTone: toneOf(psu), psuWatt: psu?.watt || 0,
  };
}
