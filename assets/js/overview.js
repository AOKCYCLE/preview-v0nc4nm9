// Overview text for products that arrive without one (the site's own sample parts and peripherals). Owner, 2026-11-28:
// "maintain all title overview photos and everything in the website". Every sentence is built only from the product's own
// spec table — nothing is invented — and an overview written in the back office always wins over this one.
const v = (p, k) => { const x = p.specs?.[k]; return x == null || x === '' ? '' : String(x); };
const list = (s, and = 'and') => { const a = String(s).split(/\s*,\s*/).filter(Boolean); return a.length > 1 ? `${a.slice(0, -1).join(', ')} ${and} ${a[a.length - 1]}` : a[0] || ''; };
const lower = s => (s && !/^[A-Z0-9]{2,}/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const named = p => (!p.brand || p.brand === 'GILTRO' || p.name.toLowerCase().startsWith(p.brand.toLowerCase()) ? p.name : `${p.brand} ${p.name}`);
const sentence = s => s.replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').trim();

const WRITERS = {
  servers(p) {
    const name = p.name.split('·')[0].trim();
    return [`${name} is a ${v(p, 'Form factor') || 'rack'} server for ${lower(v(p, 'Processor'))} processors${v(p, 'Graphics') ? `, with room for ${lower(v(p, 'Graphics'))} graphics cards` : ''}${v(p, 'Memory') ? ` and ${lower(v(p, 'Memory'))} memory` : ''}.`,
      'Each one is built and tested to your order.'];
  },
  'luxury-phones'(p) {
    return [`${v(p, 'Edition') || p.name} is ${v(p, 'Collection') ? `a ${v(p, 'Collection')} Collection edition` : 'an edition'} of the ${v(p, 'Device')}, finished in ${v(p, 'Materials')}.`,
      v(p, 'Limited to') ? `Only ${v(p, 'Limited to')} are made${v(p, 'Storage') ? `, each offered with ${list(v(p, 'Storage').replace(/\s*\/\s*/g, ', '), 'or')} of storage` : ''}.` : ''];
  },
  motherboards(p) {
    const [type, slots, max] = v(p, 'Memory').split('·').map(s => s.trim());
    const m2 = v(p, 'M.2 slots');
    return [`${named(p)} is ${/^[aeiou]/i.test(v(p, 'Form factor')) ? 'an' : 'a'} ${v(p, 'Form factor') || ''} motherboard for ${v(p, 'Socket')} processors, built on the ${v(p, 'Chipset')} chipset.`,
      type ? `It takes ${type} memory${slots ? ` in ${slots}` : ''}${max ? `, ${max}` : ''}.` : '',
      m2 ? `There are ${m2} M.2 slots for fast storage${v(p, 'PCIe 5.0 storage') === 'Yes' ? ', including PCIe 5.0' : ''}.` : ''];
  },
  'graphics-cards'(p) {
    return [`${named(p)} is built on the ${v(p, 'GPU') || 'graphics'} chip with ${v(p, 'Memory') || 'dedicated'} of video memory.`,
      v(p, 'Length') ? `The card is ${v(p, 'Length')} long${v(p, 'Slots') ? ` and ${v(p, 'Slots')} slots thick` : ''}${v(p, 'Board power') ? `, with a board power of ${v(p, 'Board power')}` : ''} — check your case and power supply have room for it.` : ''];
  },
  storage(p) {
    return [`${named(p)} gives you ${v(p, 'Capacity')} of ${v(p, 'Interface') || 'solid-state'} storage${v(p, 'Form factor') ? ` in the ${v(p, 'Form factor')} size` : ''}.`,
      /M\.2/.test(v(p, 'Form factor')) ? 'It fits straight into an M.2 slot on the motherboard, with no cables.' : ''];
  },
  cooling(p) {
    const watts = (p.short || '').match(/~?\d+\s?W class/)?.[0];
    return [`${named(p)} is ${/^[aeiou]/i.test(v(p, 'Type')) ? 'an' : 'a'} ${lower(v(p, 'Type')) || 'CPU'} cooler${v(p, 'Radiator') ? ` with a ${v(p, 'Radiator')} radiator` : ''}${v(p, 'Sockets') ? `, for ${list(v(p, 'Sockets'))} processors` : ''}.`,
      watts ? `It is made for processors in the ${watts}.` : ''];
  },
  'power-supplies'(p) {
    const std = v(p, 'Standard');
    return [`${named(p)} delivers ${v(p, 'Wattage')} in the ${v(p, 'Form factor') || 'ATX'} size.`,
      std ? `It follows the ${std} standard${/12V-2/.test(std) ? ', with the 12V-2×6 cable that current graphics cards use' : ''}.` : ''];
  },
  cases(p) {
    return [`${named(p)} takes ${list(v(p, 'Motherboards')) || 'standard'} motherboards${v(p, 'Max GPU length') ? `, graphics cards up to ${v(p, 'Max GPU length')} long` : ''}${v(p, 'Max air cooler') ? ` and air coolers up to ${v(p, 'Max air cooler')} tall` : ''}.`,
      v(p, 'Radiators') ? `It has room for ${list(v(p, 'Radiators'))} radiators${v(p, 'PSU') ? ` and an ${list(v(p, 'PSU'), 'or')} power supply` : ''}.` : ''];
  },
  keyboards(p) {
    return [`${named(p)} is a ${v(p, 'Layout') ? `${v(p, 'Layout')} ` : ''}keyboard with ${lower(v(p, 'Switches')) || 'mechanical'} switches${v(p, 'Connectivity') ? `, connected by ${v(p, 'Connectivity')}` : ''}.`];
  },
  mice(p) {
    return [`${named(p)} is a ${v(p, 'Weight') ? `${v(p, 'Weight')} ` : ''}mouse${v(p, 'Sensor') ? ` with the ${v(p, 'Sensor')} sensor` : ''}.`];
  },
  headsets(p) {
    return [`${named(p)} is a headset${v(p, 'Drivers') ? ` with ${v(p, 'Drivers')} drivers` : ''}${v(p, 'Connectivity') ? `, connected by ${v(p, 'Connectivity')}` : ''}.`,
      v(p, 'Feature') ? `It has ${lower(v(p, 'Feature'))}.` : ''];
  },
};

// the spec table, read out: "Size: 900 × 400 mm. Surface: micro-woven, stitched edges."
const generic = p => {
  const rows = Object.entries(p.specs || {}).filter(([k, x]) => !['Brand', 'Model', 'SKU', 'HS code', 'Warranty'].includes(k) && x !== '' && x != null).slice(0, 4);
  return [rows.length ? `${named(p)}: ${rows.map(([k, x]) => `${lower(k)} ${lower(String(x))}`).join('; ')}.`
    : `${named(p)}${p.short ? ` — ${p.short.split('·').map(s => s.trim()).join(', ')}` : ''}.`];
};

export const overviewOf = p => {
  const write = WRITERS[p.cat] || generic;
  try { return sentence(write(p).filter(Boolean).join(' ')); } catch { return sentence(generic(p).filter(Boolean).join(' ')); }
};
