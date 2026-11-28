// Product families: what "the same kind of product" means in each category (owner, 2026-11-28: "each GPU family together —
// click and you find all the 5060s, in all colours; the same for every item; never put unrelated items together").
// The shop groups its listing by family and offers each family as one click; product pages only suggest the same family.
// Every family is read from the product's own data (chip, series, chipset, capacity, wattage …), never guessed.
const s = v => String(v ?? '');
const capLabel = tb => (tb == null ? null : tb >= 1 ? `${+(+tb).toFixed(2)} TB` : `${Math.round(tb * 1000)} GB`);

// GeForce RTX 5060 and 5060 Ti are one family ("all the 5060s"), like the site's own PC finder; Radeon and RTX PRO likewise
function gpu(p) {
  const c = s(p.attrs?.chip || p.chip || p.name).replace(/^(NVIDIA|AMD)\s+/i, '').replace(/^(GeForce|Radeon)\s+/i, '');
  let m;
  if ((m = c.match(/RTX\s?PRO\s?(\d{3,4})/i))) return { key: `rtx-pro-${m[1]}`, label: `RTX PRO ${m[1]}`, rank: 300 + +m[1] / 1000 };
  if ((m = c.match(/RTX\s?(\d{4})\s?Ada|RTX\s?A?(\d{4})/i)) && /Ada|RTX\s?A\d/i.test(c)) return { key: 'rtx-ada', label: 'RTX Ada / A-series', rank: 290 };
  if ((m = c.match(/RTX\s?(\d{4})/i))) return { key: `rtx-${m[1]}`, label: `GeForce RTX ${m[1]} series`, rank: 100 + (10000 - +m[1]) / 100 };
  if ((m = c.match(/RX\s?(\d{4})/i))) return { key: `rx-${m[1]}`, label: `Radeon RX ${m[1]} series`, rank: 200 + (10000 - +m[1]) / 100 };
  if ((m = c.match(/Arc\s?(\w+)/i))) return { key: `arc-${m[1].toLowerCase()}`, label: `Intel Arc ${m[1].toUpperCase()}`, rank: 280 };
  return null;
}
function cpu(p) {
  const m = s(p.name).match(/(Core Ultra [3579]|Core i[3579]|Ryzen Threadripper(?: PRO)?|Threadripper(?: PRO)?|Ryzen [3579])/i);
  if (!m) return null;
  const label = m[1].replace(/^Ryzen Threadripper/i, 'Threadripper');
  const order = ['Ryzen 9', 'Ryzen 7', 'Ryzen 5', 'Ryzen 3', 'Core Ultra 9', 'Core Ultra 7', 'Core Ultra 5', 'Core i9', 'Core i7', 'Core i5', 'Core i3', 'Threadripper PRO', 'Threadripper'];
  const i = order.findIndex(x => x.toLowerCase() === label.toLowerCase());
  return { key: label.toLowerCase().replace(/\s+/g, '-'), label: `${/Core/.test(label) ? 'Intel' : 'AMD'} ${label}`, rank: i < 0 ? 99 : i };
}
const BY_KIND = {
  gpu,
  cpu,
  mobo: p => p.attrs?.chipset && { key: `chipset-${s(p.attrs.chipset).toLowerCase()}`, label: `${p.attrs.chipset} chipset`, rank: s(p.attrs.chipset) },
  ram: p => p.attrs?.capacity && { key: `${s(p.attrs.type).toLowerCase()}-${p.attrs.capacity}`, label: `${p.attrs.type || ''} ${p.attrs.capacity} GB`.trim(), rank: `${p.attrs.type === 'DDR5' ? 0 : 1}-${String(p.attrs.capacity).padStart(4, '0')}` },
  storage: p => p.attrs?.capacity && { key: `cap-${p.attrs.capacity}`, label: capLabel(p.attrs.capacity), rank: +p.attrs.capacity },
  hdd: p => p.attrs?.capacity && { key: `cap-${p.attrs.capacity}`, label: `${p.attrs.capacity} TB`, rank: +p.attrs.capacity },
  psu: p => p.attrs?.watt && { key: `w-${p.attrs.watt}`, label: `${p.attrs.watt} W`, rank: +p.attrs.watt },
  // liquid coolers by radiator; the size may only be in the model name ("Coreliquid E240"), else "Liquid coolers" — never a maker
  cooler: p => {
    const liquid = p.attrs?.type === 'aio' || /liquid|aio\b/i.test(s(p.name));
    const rad = p.attrs?.rad || +(s(p.name).match(/(?:^|[\s\-A-Z])(120|140|240|280|360|420|480)(?:\s?mm)?\b/) || [])[1] || null;
    if (liquid) return rad ? { key: `aio-${rad}`, label: `${rad} mm liquid`, rank: +rad } : { key: 'aio', label: 'Liquid coolers', rank: 999 };
    return p.attrs?.type === 'air' || /air|tower/i.test(s(p.name)) ? { key: 'air', label: 'Air coolers', rank: 0 } : null;
  },
  fan: p => p.attrs?.size && { key: `fan-${p.attrs.size}`, label: `${p.attrs.size} mm fans`, rank: +p.attrs.size },
  // monitors are grouped by the shape and sharpness of the screen, never by maker (owner, 2026-11-28: a "Samsung" chip sat
  // among the resolutions because the 57" 7680 x 2160 Neo G9 matched no rule). Width : height decides ultrawide first.
  monitor: p => {
    const m = s(p.attrs?.resolution).match(/(\d{3,5})\s*[x×]\s*(\d{3,4})/i);
    let w = m ? +m[1] : 0, h = m ? +m[2] : 0;
    if (!h) {                                         // no resolution in the data: read the name ("27\" 4K UHD 240Hz")
      const n = s(p.name);
      [w, h] = /dual uhd|dqhd|32:9/i.test(n) ? [5120, 1440] : /uwqhd|wqhd 21:9|21:9|ultrawide/i.test(n) ? [3440, 1440]
        : /\b(4k|uhd|2160p)\b/i.test(n) ? [3840, 2160] : /\b(qhd|wqhd|1440p)\b/i.test(n) ? [2560, 1440] : /\b(fhd|full hd|1080p)\b/i.test(n) ? [1920, 1080] : [0, 0];
    }
    const k = !h ? ['other', 'Other resolutions', 9] : w / h >= 2.3 ? ['uw', 'Ultrawide', 1] : h >= 2160 ? ['4k', '4K UHD', 0]
      : h >= 1440 ? ['qhd', 'QHD 1440p', 2] : h >= 1080 ? ['fhd', 'Full HD 1080p', 3] : ['other', 'Other resolutions', 9];
    return { key: k[0], label: k[1], rank: k[2] }; },
};
const BY_BRAND = p => p.brand && { key: `brand-${s(p.brand).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, label: p.brand, rank: s(p.brand).toLowerCase() };
// The site's own sample parts keep their facts in the spec table ("Chipset: B760M", "Capacity: 4 TB", "Wattage: 1000 W",
// "Radiator: 360 mm"): read them the same way as the imported catalogue, so they join the same chips and never fall back
// to a maker chip among the specs (owner, 2026-11-28).
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
function fromSpecs(p) {
  const sp = p.specs || {}, cap = s(sp.Capacity), type = s(sp.Type || p.type);
  return {
    chip: sp.GPU || p.chip, type: /liquid|aio/i.test(type) ? 'aio' : /air/i.test(type) ? 'air' : p.type,
    chipset: s(sp.Chipset || p.chipset).replace(/^(Intel|AMD)\s+/i, '').replace(/^([ABHQXZW]\d{3}E?)M$/i, '$1') || null,
    capacity: /TB/i.test(cap) ? num(cap) : /GB/i.test(cap) ? num(cap) / 1000 : p.capacity,
    watt: num(sp.Wattage) || p.watt, rad: num(sp.Radiator) || p.rad, resolution: sp.Resolution, size: num(sp.Size),
  };
}
// categories whose families are their makers (cases, chairs, keyboards …): the brand is the family
export function familyOf(p) {
  if (!p || p.kind === 'pc' || p.family || p.build || p.cat === 'luxury-phones') return null;
  const kind = p.kind || { gpu: 'gpu', cpu: 'cpu', mobo: 'mobo', ram: 'ram', storage: 'storage', psu: 'psu', cooling: 'cooler' }[p.part?.cat];
  const f = BY_KIND[kind]?.({ ...p, attrs: p.attrs || p.part && fromSpecs(p) || {} });
  return f || (p.imported || p.part ? BY_BRAND(p) : null);
}
export const familyKey = p => familyOf(p)?.key || null;
// ordering of families inside a category (numbers before text, flagships first for graphics cards and processors)
export function familyCmp(a, b) {
  const x = a?.rank ?? 'zz', y = b?.rank ?? 'zz';
  return typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en', { numeric: true });
}
