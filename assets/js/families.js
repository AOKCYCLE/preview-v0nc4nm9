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
  cooler: p => (p.attrs?.type === 'aio' && p.attrs?.rad ? { key: `aio-${p.attrs.rad}`, label: `${p.attrs.rad} mm liquid`, rank: +p.attrs.rad }
    : p.attrs?.type === 'air' || /air|tower/i.test(s(p.name)) ? { key: 'air', label: 'Air coolers', rank: 0 } : null),
  fan: p => p.attrs?.size && { key: `fan-${p.attrs.size}`, label: `${p.attrs.size} mm fans`, rank: +p.attrs.size },
  monitor: p => { const r = s(p.attrs?.resolution); const k = /3840|4096/.test(r) ? ['4k', '4K UHD', 0] : /3440|5120 x 1440|2560 x 1080/.test(r) ? ['uw', 'Ultrawide', 1] : /2560/.test(r) ? ['qhd', 'QHD 1440p', 2] : /1920/.test(r) ? ['fhd', 'Full HD 1080p', 3] : null;
    return k && { key: k[0], label: k[1], rank: k[2] }; },
};
const BY_BRAND = p => p.brand && { key: `brand-${s(p.brand).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, label: p.brand, rank: s(p.brand).toLowerCase() };
// categories whose families are their makers (cases, chairs, keyboards …): the brand is the family
export function familyOf(p) {
  if (!p || p.kind === 'pc' || p.family || p.build || p.cat === 'luxury-phones') return null;
  const kind = p.kind || { gpu: 'gpu', cpu: 'cpu', mobo: 'mobo', ram: 'ram', storage: 'storage', psu: 'psu', cooling: 'cooler' }[p.part?.cat];
  const f = BY_KIND[kind]?.({ ...p, attrs: p.attrs || p.part && { chip: p.chip, chipset: p.chipset, capacity: p.capacity, type: p.type, watt: p.watt, rad: p.rad } || {} });
  return f || (p.imported || p.part ? BY_BRAND(p) : null);
}
export const familyKey = p => familyOf(p)?.key || null;
// ordering of families inside a category (numbers before text, flagships first for graphics cards and processors)
export function familyCmp(a, b) {
  const x = a?.rank ?? 'zz', y = b?.rank ?? 'zz';
  return typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en', { numeric: true });
}
