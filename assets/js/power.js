// Power specs — the stage on graphics-card, processor, memory, SSD and hard-drive pages, between the buy panel and
// the films. A new product in one of these categories gets it automatically: everything comes from its own specs.
//   left    quick specs: the handful of numbers people compare (count up as the stage arrives)
//   centre  the REAL product turning in 360°: the maker's straight-on photo on a solid cut to the card's true outline
//           and real thickness (outline traced by tools/catalog/spin_faces.py). Drag to turn it, scroll turns it too,
//           it idles on a slow turntable. Cards without a straight-on photo float and tilt on their real photo;
//           processors tilt on their real photo (the maker's box shot) like memory and drives.
//   right   benchmark bars against the cards / chips around it, plus "value": how much performance the price buys.
// Graphics and processor figures are GILTRO estimates compiled from published reviews; memory, SSD and hard-drive bars
// are the makers' rated numbers (speed, timings, MB/s). The page says which, under the bars.
// Every bar opens that product from the same model line where one exists (an ASUS TUF 4060 Ti opens the ASUS TUF
// 5090), and the new page lands on this stage, at the same height on screen.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js/+esm';
import { buildObject } from './pc3d.js?v=5b6f982e54';
import { $, $$, t, esc, money, reduceMotion } from './ui.js?v=5b6f982e54';
import { PRODUCTS, lineOfId } from './catalog.js?v=5b6f982e54';

// ── Performance (estimates) ─────────────────────────────────────────────────────────────────────────────────────
// Graphics: relative gaming performance at 1440p, GeForce RTX 5090 = 100.
export const GPU_PERF = {
  'RTX PRO 6000': 104, 'RTX 5090': 100, 'RTX 4090': 82, 'RTX 6000 Ada': 80, 'RTX 5080': 66, 'RTX 4080 SUPER': 62, 'RTX 4080': 61, 'RX 7900 XTX': 60,
  'RTX 5070 Ti': 58, 'RX 9070 XT': 57, 'RTX 5000 Ada': 55, 'RTX 4070 Ti SUPER': 52, 'RX 7900 XT': 52, 'RX 9070': 50, 'RTX 4070 Ti': 48, 'RTX 5070': 47,
  'RTX 4070 SUPER': 44, 'RX 9070 GRE': 43, 'RX 7800 XT': 40, 'RTX 4070': 39, 'RTX 3080': 38, 'RX 7700 XT': 34, 'RTX 5060 Ti': 33, 'RX 9060 XT': 32,
  'RTX 4060 Ti': 29, 'RTX 4000 Ada': 28, 'RTX 3060 Ti': 27, 'RTX 5060': 27, 'RX 9060': 25, 'RX 7600 XT': 23, 'RTX 4060': 23, 'RX 7600': 22,
  'RTX 5050': 19, 'RTX 3060': 19, 'RTX 2000 Ada': 15, 'RTX 3050': 12,
};
// Processors: [gaming (Ryzen 7 9800X3D = 100), multi-core (Ryzen 9 9950X = 100)], keyed by model number.
export const CPU_PERF = {
  5600: [58, 25], '5600X': [60, 26], 7600: [71, 33], '7600X': [73, 35], '8600G': [60, 31], 9600: [74, 37], '9600X': [76, 39], '5700X': [61, 35],
  '5700X3D': [71, 32], '5800X3D': [74, 35], 7700: [74, 45], '7700X': [76, 47], '7800X3D': [89, 43], '8700G': [64, 39], '9700X': [79, 50], '9800X3D': [100, 55],
  '5900X': [63, 50], '5950X': [63, 62], 7900: [74, 64], '7900X': [76, 70], '7900X3D': [82, 67], '7950X': [77, 92], '7950X3D': [88, 86], '9900X': [79, 78],
  '9900X3D': [85, 76], '9950X': [80, 100], '9950X3D': [98, 98], '7960X': [70, 140], '7970X': [70, 183], '9970X': [76, 200],
  '12400F': [60, 28], '13400F': [64, 38], '13600K': [74, 57], '14400F': [66, 40], '14600K': [76, 57], '14600KF': [76, 57], '12700K': [70, 54], '14700F': [77, 80],
  '14700K': [80, 84], '14700KF': [80, 84], '13900K': [80, 92], '14900K': [82, 95], '14900KF': [82, 95], 225: [64, 42], '245K': [70, 59], '245KF': [70, 59],
  265: [72, 78], '265K': [74, 85], '265KF': [74, 85], 285: [74, 88], '285K': [77, 100],
};
export const cpuKey = p => p.name.match(/([A-Za-z0-9-]+)\s+(?:Desktop\s+)?Processor/)?.[1].replace(/^i\d-/, '') || null;
const cpuLabel = p => p.name.replace(/^(AMD|Intel)\s+/, '').replace(/\s+(Desktop\s+)?Processor.*$/, '');
export const hasPower = p => {
  if (p.kind === 'gpu') return GPU_PERF[p.attrs?.chip] != null;
  if (p.kind === 'cpu') return CPU_PERF[cpuKey(p)] != null;
  if (!KINDS[p.kind]) return false;
  try { return quick(p).length >= 3 && rowsFor(p, MODES(p)[0][0]).length >= 2; } catch { return false; }
};
// memory, SSDs and hard drives: what the stage reads from a product's own specs
const KINDS = { ram: 'memory', storage: 'storage', hdd: 'hdd' };
const ramOk = p => p.attrs?.speed > 0 && p.attrs?.cl > 0 && p.attrs?.type;
const ramLat = p => (p.attrs.cl * 2000) / p.attrs.speed;                                   // first-word latency, ns
const ramChannels = p => Math.min(2, p.attrs?.sticks || 2);
const ramBw = p => (p.attrs.speed * 8 * ramChannels(p)) / 1000;                              // GB/s at the rated speed
const ssdRead = p => num(icRow(p, 'Read speed')), ssdWrite = p => num(icRow(p, 'Write speed'));
const ssdPortable = p => /usb|external/i.test(`${p.attrs?.interface} ${p.attrs?.form}`) || /portable/i.test(p.name);
const hddRate = p => num(icRow(p, 'HDD sustained transfer rate', 'HDD average transfer rate'));
const tbOf = p => p.attrs?.capacity || null;                                                 // SSD and HDD capacity, in TB
const capTxt = tb => (tb >= 1 ? `${+tb.toFixed(2)} TB` : `${Math.round(tb * 1000)} GB`);
// "Samsung 870 EVO 1TB 2.5-inch SATA III Internal SSD" → "Samsung 870 EVO"; "Kingston 2T FURY RENEGADE G5 M.2 …" → "Kingston FURY RENEGADE G5"
// Samsung lists some drives by part code only ("Samsung MZ-V9P2T0 2 TB …" is a 990 PRO)
const SAMSUNG_CODE = { 'MZ-V9P': '990 PRO', 'MZ-VAP': '9100 PRO', 'MZ-V9E': '990 EVO', 'MZ-V9S': '990 EVO Plus', 'MZ-V8P': '980 PRO', 'MZ-V8V': '980',
  'MZ-77E': '870 EVO', 'MZ-77Q': '870 QVO', 'MZ-7TE': '840 EVO', 'MZ-7PD': '840 PRO' };
const driveModel = p => (p.brand === 'Samsung' && SAMSUNG_CODE[String(p.name).match(/\bMZ-\w{3}/)?.[0]] ? `Samsung ${SAMSUNG_CODE[p.name.match(/\bMZ-\w{3}/)[0]]}` : null) || String(p.name).replace(/\b\d+(\.\d+)?\s?(TB|GB|T|G)\b/gi, ' ')
  .split(/,|\s(?:PCIe|PCI Express|NVMe|M\.2|2\.5|Internal|internal|SSD|Solid|SATA|Serial|Portable|External|with|up to|Hard Drive|Enterprise|NAS|Surveillance|Desktop)\b/i)[0]
  .replace(/\s+/g, ' ').trim() || p.name;

// ── Quick specs ─────────────────────────────────────────────────────────────────────────────────────────────────
const icRow = (p, ...names) => { for (const n of names) for (const g of p.maker?.specs || []) for (const [k, v] of g.rows) if (k === n && v) return String(v); return null; };
const num = s => { const m = String(s ?? '').replace(/,/g, '').match(/\d+(\.\d+)?/); return m ? +m[0] : null; };
function quick(p) {
  const a = p.attrs || {}, out = [];
  const add = (label, value, unit = '', sub = '') => { if (value != null && value !== '' && !(typeof value === 'number' && Number.isNaN(value))) out.push({ label, value, unit, sub }); };
  if (p.kind === 'gpu') {
    add(icRow(p, 'CUDA cores') ? t('pw.cuda', 'CUDA cores') : t('pw.stream', 'Stream processors'), num(icRow(p, 'CUDA cores', 'Stream processors')));
    add(t('pw.vram', 'Video memory'), a.vram, 'GB', icRow(p, 'Graphics card memory type') || '');
    add(t('pw.boost', 'Boost clock'), num(icRow(p, 'Processor boost clock speed (OC mode)', 'Processor boost clock speed', 'Processor boost clock speed (Gaming mode)')), 'MHz');
    add(t('pw.bus', 'Memory bus'), num(icRow(p, 'Memory bus')), t('pw.bit', 'bit'));
    add(t('pw.power', 'Board power'), a.power, 'W');
    add(t('pw.psu', 'Recommended PSU'), num(icRow(p, 'Minimum system power supply')), 'W');
    add(t('pw.length', 'Length'), a.length, 'mm');
    add(t('pw.slots', 'Slot width'), a.slots, t('pw.slotU', 'slots'));
  } else if (p.kind === 'ram') {
    if (!ramOk(p)) return out;
    const expo = icRow(p, 'AMD Extended Profiles for Overclocking (EXPO)'), xmp = icRow(p, 'Intel Extreme Memory Profile (XMP)');
    const prof = /^yes/i.test(expo || '') || /EXPO/i.test(p.name) ? 'AMD EXPO' : /^yes/i.test(xmp || '') || /XMP/i.test(p.name) ? 'Intel XMP' : '';
    add(t('pw.kit', 'Kit capacity'), a.capacity, 'GB', a.sticks > 1 ? `${a.sticks} × ${a.capacity / a.sticks} GB` : t('pw.oneMod', '1 module'));
    add(t('pw.speed', 'Speed'), a.speed, 'MT/s', [a.type, prof].filter(Boolean).join(' · '));
    add(t('pw.cas', 'CAS latency'), a.cl, '', t('pw.cycles', 'clock cycles'));
    add(t('pw.lat', 'First-word latency'), Math.round(ramLat(p) * 10) / 10, 'ns', t('pw.latSub', 'lower is faster'));
    add(t('pw.bw', 'Bandwidth'), Math.round(ramBw(p)), 'GB/s', ramChannels(p) > 1 ? t('pw.dual', 'dual channel') : t('pw.single', 'single channel'));
    add(t('pw.volt', 'Voltage'), num(icRow(p, 'Memory voltage')), 'V');
  } else if (p.kind === 'storage') {
    const tb = tbOf(p), r = ssdRead(p), w = ssdWrite(p);
    if (tb) add(t('pw.cap', 'Capacity'), tb >= 1 ? tb : Math.round(tb * 1000), tb >= 1 ? 'TB' : 'GB', a.form || '');
    add(t('pw.read', 'Read speed'), r, 'MB/s', t('pw.seq', 'sequential'));
    add(t('pw.write', 'Write speed'), w, 'MB/s', t('pw.seq', 'sequential'));
    add(t('pw.iface', 'Interface'), a.gen ? `PCIe ${a.gen}.0` : a.interface, '', a.gen ? 'NVMe' : '');
    add(t('pw.tbw', 'Endurance'), num(icRow(p, 'TBW rating')), 'TBW', t('pw.tbwSub', 'terabytes written'));
    const iops = num(icRow(p, 'Random read (4KB)')); add(t('pw.iops', 'Random read'), iops ? Math.round(iops / 1000) : null, 'K IOPS', '4 KB');
    const mtbf = num(icRow(p, 'Mean time between failures (MTBF)')); add(t('pw.mtbf', 'Reliability (MTBF)'), mtbf ? mtbf / 1e6 : null, t('pw.mh', 'M hours'));
  } else if (p.kind === 'hdd') {
    add(t('pw.cap', 'Capacity'), a.capacity, 'TB', a.form ? `${a.form} · ${a.interface || 'SATA'}` : '');
    add(t('pw.rpm', 'Spindle speed'), a.rpm || num(icRow(p, 'HDD speed')), 'RPM');
    add(t('pw.rate', 'Sustained transfer'), hddRate(p), 'MB/s');
    add(t('pw.cache', 'Cache'), num(icRow(p, 'Storage drive buffer size')), 'MB');
    const mtbf = num(icRow(p, 'Mean time between failures (MTBF)')); add(t('pw.mtbf', 'Reliability (MTBF)'), mtbf ? mtbf / 1e6 : null, t('pw.mh', 'M hours'));
    add(t('pw.work', 'Workload rating'), num(icRow(p, 'Workload rate limit')), t('pw.tby', 'TB / year'));
    add(t('pw.use', 'Designed for'), a.use);
  } else {
    add(t('pw.cores', 'Cores'), a.cores); add(t('pw.threads', 'Threads'), a.threads); add(t('pw.boostG', 'Max boost'), a.boost, 'GHz');
    add(t('pw.tdp', 'Max power'), a.power, 'W'); add(t('pw.socket', 'Socket'), a.socket); add(t('pw.mem', 'Memory'), a.memory);
  }
  return out.slice(0, 6);
}
const fmtNum = (v, dec) => Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const decOf = v => (String(v).split('.')[1] || '').length;

// ── Benchmark rows ──────────────────────────────────────────────────────────────────────────────────────────────
// A ladder people can read: the flagship, the next real step up, this one, the next step down and a clearly cheaper
// tier. Near-twins (within 6 %) are skipped so every bar says something; short ladders fill with the closest others.
function ladder(list, me) {
  const up = list.filter(r => r.idx > me.idx * 1.06), down = list.filter(r => r.idx < me.idx * .94), pick = new Set([me]);
  if (up.length) { pick.add(up[up.length - 1]); pick.add(up[0]); }
  if (down.length) { pick.add(down[0]); pick.add(down.find(r => r.idx <= me.idx * .68) || down[down.length - 1]); }
  const rest = list.filter(r => !pick.has(r)).sort((a, b) => Math.abs(a.idx - me.idx) - Math.abs(b.idx - me.idx));
  while (pick.size < 5 && rest.length) pick.add(rest.shift());
  return [...pick].sort((a, b) => b.idx - a.idx);
}
const PRO = /Ada|PRO/;
const pct = r => (Math.abs(r) < .005 ? '±0%' : `${r > 0 ? '+' : '−'}${Math.round(Math.abs(r) * 100)}%`);

// Every edition in the catalogue (colour editions included), once per page view.
let EDITIONS = null;
const editions = () => (EDITIONS ||= PRODUCTS.flatMap(x => (x.cv ? x.cv.map(v => ({ ...x, ...v })) : [x])).filter(x => x.id));
// The product a bar opens: from the same model line when one exists (an ASUS TUF 4060 Ti opens the ASUS TUF 5090),
// then the same maker, then the closest spec (capacity, kit, colour, OC edition), then the lower price.
function pickFor(p, list) {
  const line = lineOfId(p.id), a = p.attrs || {};
  const fit = x => (line && lineOfId(x.id) === line ? 16 : 0) + (x.brand === p.brand ? 8 : 0) + (x.price != null ? 4 : 0)
    + (x.attrs?.capacity === a.capacity ? 2 : 0) + (x.attrs?.sticks === a.sticks ? 1 : 0) + (x.color === p.color ? 1 : 0)
    + (/\bOC\b/i.test(x.name) === /\bOC\b/i.test(p.name) ? .5 : 0);
  return list.reduce((b, x) => (!b || fit(x) > fit(b) || (fit(x) === fit(b) && (x.price ?? Infinity) < (b.price ?? Infinity)) ? x : b), null);
}
const go = x => (x ? `product.html?id=${encodeURIComponent(x.id)}#power` : null);
// one bar per key (a chip, a speed class, a drive model): the product it opens, the lowest price it starts from
function bars(p, list, keyOf, extra) {
  const groups = new Map();
  for (const x of list) { const k = keyOf(x); if (k == null) continue; (groups.get(k) || groups.set(k, []).get(k)).push(x); }
  const mine = keyOf(p);
  return [...groups].map(([k, xs]) => {
    const prices = xs.map(x => x.price).filter(v => v != null), pick = k === mine ? p : pickFor(p, xs);
    return { key: k, price: k === mine ? p.price ?? null : prices.length ? Math.min(...prices) : null, me: k === mine, href: k === mine ? null : go(pick), ...extra(k, xs, pick) };
  });
}

function gpuRows(p, mode) {
  const list = editions().filter(x => x.kind === 'gpu' && GPU_PERF[x.attrs?.chip] != null && (x.price != null || x.id === p.id));
  const all = bars(p, list, x => x.attrs.chip, k => ({ label: k, idx: GPU_PERF[k] }));
  if (!all.some(r => r.me)) all.push({ key: p.attrs.chip, label: p.attrs.chip, idx: GPU_PERF[p.attrs.chip], price: p.price ?? null, me: true });
  const me = all.find(r => r.me);
  // workstation cards are compared with workstation cards, gaming cards with gaming cards
  const rows = ladder(all.filter(r => r.me || PRO.test(r.key) === PRO.test(me.key)).sort((a, b) => b.idx - a.idx), me);
  return score(rows, me, mode === 'value' ? r => (r.price ? r.idx / r.price : 0) : r => r.idx, mode);
}
function cpuRows(p, mode) {
  const m = mode === 'multi' ? 1 : 0, fam = k => k.replace(/KF$/, 'K');   // a KF is the K without graphics: one bar for the pair
  const list = editions().filter(x => x.kind === 'cpu' && CPU_PERF[cpuKey(x)] != null
    && !(/Threadripper/.test(x.name) && !/Threadripper/.test(p.name)));   // a desktop chip is not measured against 32-core workstations
  const all = bars(p, list, x => fam(cpuKey(x)), (k, xs, pick) => ({ label: k === fam(cpuKey(p)) ? cpuLabel(p) : cpuLabel(pick), idx: CPU_PERF[k === fam(cpuKey(p)) ? cpuKey(p) : cpuKey(pick)][m] }));
  const me = all.find(r => r.me), rows = ladder(all.sort((a, b) => b.idx - a.idx), me);
  return score(rows, me, r => r.idx, mode);
}
// memory: one bar per speed class of the same memory type ("DDR5-6000 CL30"), from the kit's rated profile
function ramRows(p, mode) {
  const type = p.attrs.type, list = editions().filter(x => x.kind === 'ram' && ramOk(x) && x.attrs.type === type && (x.price != null || x.id === p.id));
  const gen = String(type).split(' ')[0];
  const all = bars(p, list, x => `${x.attrs.speed}|${x.attrs.cl}`, (k, xs) => { const [s, cl] = k.split('|').map(Number), x = { attrs: { speed: s, cl, sticks: 2 } };
    return { label: `${gen}-${s} CL${cl}`, idx: mode === 'lat' ? 1 / ramLat(x) : ramBw(x), lat: ramLat(x), bw: ramBw(x) }; });
  const me = all.find(r => r.me), rows = ladder(all.sort((a, b) => b.idx - a.idx), me);
  return score(rows, me, r => r.idx, mode, r => (mode === 'lat' ? `${r.lat.toFixed(1)} ns` : `${Math.round(r.bw)} GB/s`));
}
// SSDs: one bar per drive model (internal drives with internal drives), at this capacity where the model comes in it
function ssdRows(p, mode) {
  const port = ssdPortable(p), tb = tbOf(p);
  const list = editions().filter(x => x.kind === 'storage' && ssdPortable(x) === port && ssdRead(x) && (x.price != null || x.id === p.id));
  const all = bars(p, list, x => driveModel(x).toUpperCase(), (k, xs, pick) => {
    const at = xs.filter(x => tbOf(x) === tb), use = k === driveModel(p).toUpperCase() ? p : (at.length ? at : xs).reduce((a, b) => (ssdRead(b) > ssdRead(a) ? b : a));
    const cheap = xs.filter(x => x.price && tbOf(x)).reduce((a, b) => (!a || b.price / tbOf(b) < a.price / tbOf(a) ? b : a), null);
    return { label: driveModel(use), idx: mode === 'write' ? ssdWrite(use) || 0 : mode === 'value' ? (cheap ? tbOf(cheap) * 1000 / cheap.price : 0) : ssdRead(use), mbs: mode === 'write' ? ssdWrite(use) : ssdRead(use), perTb: cheap ? cheap.price / tbOf(cheap) : null };
  });
  const me = all.find(r => r.me); if (mode === 'value' && p.price && tb) { me.idx = tb * 1000 / p.price; me.perTb = p.price / tb; }
  const rows = ladder(all.filter(r => r.idx > 0 || r.me).sort((a, b) => b.idx - a.idx), me);
  return score(rows, me, r => r.idx, mode, r => (mode === 'value' ? (r.perTb ? t('pw.perTb', '{x} / TB', { x: money(r.perTb) }) : '—') : r.mbs ? `${r.mbs.toLocaleString('en-US')} MB/s` : '—'));
}
// hard drives: one bar per line (BarraCuda, IronWolf, Exos…), at this capacity where the line comes in it
function hddRows(p, mode) {
  const list = editions().filter(x => x.kind === 'hdd' && (x.price != null || x.id === p.id));
  const all = bars(p, list, x => x.attrs?.line || driveModel(x), (k, xs) => {
    const at = xs.filter(x => x.attrs?.capacity === p.attrs?.capacity && hddRate(x)), use = k === (p.attrs?.line || driveModel(p)) ? p : (at[0] || xs.filter(hddRate).sort((a, b) => hddRate(b) - hddRate(a))[0] || xs[0]);
    const cheap = xs.filter(x => x.price && x.attrs?.capacity).reduce((a, b) => (!a || b.price / b.attrs.capacity < a.price / a.attrs.capacity ? b : a), null);
    return { label: `${p.brand} ${k}`, idx: mode === 'value' ? (cheap ? cheap.attrs.capacity / cheap.price : 0) : hddRate(use) || 0, mbs: hddRate(use), perTb: cheap ? cheap.price / cheap.attrs.capacity : null };
  });
  const me = all.find(r => r.me); if (mode === 'value' && p.price && p.attrs?.capacity) { me.idx = p.attrs.capacity / p.price; me.perTb = p.price / p.attrs.capacity; }
  const rows = ladder(all.filter(r => r.idx > 0 || r.me).sort((a, b) => b.idx - a.idx), me);
  return score(rows, me, r => r.idx, mode, r => (mode === 'value' ? (r.perTb ? t('pw.perTb', '{x} / TB', { x: money(r.perTb) }) : '—') : r.mbs ? `${r.mbs} MB/s` : '—'));
}
// bar lengths against the longest; the label shows the difference to this one, the price, or the maker's number
function score(rows, me, val, mode, show) {
  const top = Math.max(...rows.map(val)) || 1, best = mode === 'value' ? rows.reduce((a, b) => (val(b) > val(a) ? b : a)) : null;
  return rows.map(r => ({ ...r, w: Math.max(.04, val(r) / top), best: r === best,
    val: show ? show(r) : mode === 'value' ? (r.price ? `${r.me ? '' : t('pw.from', 'from') + ' '}${money(r.price)}` : '—') : r.me ? t('pw.this', 'This one') : pct(r.idx / me.idx - 1) }));
}
const rowsFor = (p, mode) => ({ gpu: gpuRows, cpu: cpuRows, ram: ramRows, storage: ssdRows, hdd: hddRows }[p.kind](p, mode));
const MODES = p => ({
  gpu: [['perf', t('pw.perf', 'Performance')], ['value', t('pw.value', 'Value')]],
  cpu: [['game', t('pw.gaming', 'Gaming')], ['multi', t('pw.multi', 'Multi-core')]],
  ram: [['bw', t('pw.bw', 'Bandwidth')], ['lat', t('pw.latency', 'Latency')]],
  storage: [['read', t('pw.readS', 'Read')], ['write', t('pw.writeS', 'Write')], ['value', t('pw.value', 'Value')]],
  hdd: [['rate', t('pw.speedS', 'Speed')], ['value', t('pw.value', 'Value')]],
}[p.kind]);
const EST = () => ' ' + t('pw.est', 'GILTRO estimate from published reviews — measured results follow our in-house testing.');
const RATED = () => ' ' + t('pw.rated', 'Rated figures from each maker’s spec sheet.');
const noteFor = (p, mode) => ({
  gpu: () => (mode === 'value' ? t('pw.noteValue', 'Bar length: performance for the price. Other cards show the lowest price we list.')
    : t('pw.noteGpu', 'Relative gaming performance at 1440p (RTX 5090 = 100).')) + EST(),
  cpu: () => (mode === 'multi' ? t('pw.noteMulti', 'Relative multi-core performance for rendering, compiling and encoding (Ryzen 9 9950X = 100).')
    : t('pw.noteGame', 'Relative gaming performance with a top graphics card (Ryzen 7 9800X3D = 100).')) + EST(),
  ram: () => (mode === 'lat' ? t('pw.noteLat', 'First-word latency, CAS latency × 2000 ÷ speed: the shorter the wait, the longer the bar.')
    : t('pw.noteBw', 'Dual-channel bandwidth at the kit’s rated speed (speed × 16 bytes).')) + ' ' + t('pw.noteRam', 'Every {type} speed we list, at its XMP / EXPO profile.', { type: p.attrs.type }) + RATED(),
  storage: () => (mode === 'value' ? t('pw.noteTb', 'Bar length: storage for the price. Other drives show their lowest price per terabyte.')
    : t('pw.noteSsd', 'Sequential {what} speed of each drive model, at {cap} where the model comes in that size.', { what: mode === 'write' ? t('pw.writeW', 'write') : t('pw.readW', 'read'), cap: capTxt(tbOf(p) || 1) })) + RATED(),
  hdd: () => (mode === 'value' ? t('pw.noteTb', 'Bar length: storage for the price. Other drives show their lowest price per terabyte.')
    : t('pw.noteHdd', 'Sustained transfer rate of each drive line, at {cap} where the line comes in that size.', { cap: capTxt(p.attrs?.capacity || 1) })) + RATED(),
}[p.kind]());

function rowsHTML(rows) {
  return rows.map((r, i) => {
    const inner = `<span class="pw-name">${esc(r.label)}${r.best ? `<em>${t('pw.best', 'Best value')}</em>` : ''}</span>
      <span class="pw-track"><i data-w="${r.w.toFixed(3)}" style="--d:${i}"></i></span><span class="pw-val">${r.val}</span>`;
    return `<li class="pw-row${r.me ? ' me' : ''}">${r.href ? `<a href="${r.href}" data-pw-go>${inner}</a>` : `<div aria-current="true">${inner}</div>`}</li>`;
  }).join('');
}

// ── HTML ────────────────────────────────────────────────────────────────────────────────────────────────────────
const TITLE = { gpu: p => p.attrs.chip, ram: (p, model) => `${model} ${String(p.attrs.type).split(' ')[0]}-${p.attrs.speed}`, storage: p => driveModel(p), hdd: p => `${p.brand} ${p.attrs?.line || driveModel(p)}` };
const COMPARE = { gpu: ['graphics-cards', 'pw.cmpGpu', 'Compare graphics cards'], cpu: ['processors', 'pw.cmpCpu', 'Compare processors'], ram: ['memory', 'pw.cmpRam', 'Compare memory'],
  storage: ['storage', 'pw.cmpSsd', 'Compare SSDs'], hdd: ['hdd', 'pw.cmpHdd', 'Compare hard drives'] };
export function powerHTML(p, model) {
  const q = quick(p), modes = MODES(p), title = TITLE[p.kind]?.(p, model) || model, [cmpCat, cmpKey, cmpEn] = COMPARE[p.kind];
  return `<section class="pw" data-pw data-no-reveal aria-labelledby="pw-title">
    <header class="pw-head"><p class="eyebrow">${t('pw.eyebrow', 'Power specs')}</p>
      <h2 class="h-2 ink" id="pw-title">${t('pw.title', '{name}, in numbers.', { name: esc(title) })}</h2></header>
    <div class="pw-grid">
      <div class="pw-quick">
        <p class="pw-h">${t('pw.quick', 'Quick specs')}</p>
        <dl class="pw-tiles">${q.map(x => `<div><dt>${esc(x.label)}</dt><dd>${typeof x.value === 'number'
          ? `<b data-pw-num="${x.value}">${fmtNum(x.value, decOf(x.value))}</b>` : `<b class="txt">${esc(x.value)}</b>`}${x.unit ? `<small>${esc(x.unit)}</small>` : ''}${x.sub ? `<span>${esc(x.sub)}</span>` : ''}</dd></div>`).join('')}</dl>
        <button type="button" class="pw-more" data-pw-all><span aria-hidden="true">+</span> ${t('pw.all', 'View all specs')}</button>
      </div>
      <div class="pw-stage" data-pw-stage data-mode="spin">
        <div class="pw-glow" aria-hidden="true"></div>
        <canvas data-pw-canvas tabindex="0" aria-label="${esc(p.name)} — ${t('pw.aria', '360° view. Drag or use the arrow keys to turn it.')}"></canvas>
        <div class="pw-floor" data-pw-floor aria-hidden="true"></div>
        <div class="pw-dial" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><circle class="arc" cx="20" cy="20" r="17" pathLength="360" data-pw-arc/></svg><b data-pw-deg>0°</b></div>
        <p class="pw-hint" data-pw-hint>${t('pw.drag', 'Drag to turn · 360°')}</p>
      </div>
      <div class="pw-bench">
        <div class="pw-bench-h"><p class="pw-h">${t('pw.bench', 'Benchmark')}</p>
          <div class="pw-seg" role="tablist" aria-label="${t('pw.bench', 'Benchmark')}">${modes.map(([k, l], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-pw-mode="${k}">${esc(l)}</button>`).join('')}</div></div>
        <ol class="pw-bars" data-pw-bars>${rowsHTML(rowsFor(p, modes[0][0]))}</ol>
        <p class="pw-note" data-pw-note>${esc(noteFor(p, modes[0][0]))}</p>
        <a class="pw-more" href="shop.html?cat=${cmpCat}"><span aria-hidden="true">+</span> ${t(cmpKey, cmpEn)}</a>
      </div>
    </div>
  </section>`;
}

// ── Real-product solid ──────────────────────────────────────────────────────────────────────────────────────────
let SPIN = null;
const spinData = () => (SPIN ||= fetch(new URL('../../data/catalog/spin.json?v=5b6f982e54', import.meta.url)).then(r => (r.ok ? r.json() : {})).then(j => j.products || {}).catch(() => ({})));
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

// the face photo, cropped to the product and laid on the shroud colour (gaps between fan blades read as depth)
function faceTexture(img, box, aniso, base = '#0c0e11') {
  const iw = img.naturalWidth, ih = img.naturalHeight, [x0, y0, x1, y1] = box;
  const sx = x0 * iw, sy = y0 * ih, sw = (x1 - x0) * iw, sh = (y1 - y0) * ih, k = Math.min(1, 2048 / sw);
  const cv = document.createElement('canvas'); cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
  const g = cv.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = aniso; return tex;
}
// back of the card when the maker shows no straight-on back: a brushed dark backplate (no logos — nothing invented)
function backplateTexture(w, h) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.max(64, Math.round(1024 * h / w));
  const g = cv.getContext('2d'), H = cv.height;
  const grad = g.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, '#30343b'); grad.addColorStop(1, '#1d2025'); g.fillStyle = grad; g.fillRect(0, 0, 1024, H);
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .018})`; g.fillRect(0, Math.random() * H, 1024, 1); }
  g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 3; g.strokeRect(14, 14, 1024 - 28, H - 28);
  g.fillStyle = 'rgba(0,0,0,.35)'; const vx = 1024 * .74; for (let y = H * .22; y < H * .78; y += 22) g.fillRect(vx, y, 1024 * .16, 9);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
async function cardSolid(spin, thick, aniso) {
  const img = await loadImg(spin.front);
  const tex = faceTexture(img, spin.fbox, aniso);
  const W = 3, H = W / spin.ar, D = Math.min(1.1, Math.max(.16, W * thick)), bev = Math.min(.016, D * .08);
  const shape = new THREE.Shape(spin.outline.map(([u, v]) => new THREE.Vector2((u - .5) * W, (.5 - v) * H)));
  const sides = new THREE.ExtrudeGeometry(shape, { depth: D - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * .7, bevelSegments: 2, curveSegments: 1 });
  sides.translate(0, 0, -(D - 2 * bev) / 2);
  const shroud = new THREE.MeshStandardMaterial({ color: 0x2a2e35, metalness: .55, roughness: .36 });
  const face = new THREE.ShapeGeometry(shape);
  const pos = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / W + .5, pos.getY(i) / H + .5);
  const frontMat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .2, roughness: .55, metalness: .08, toneMapped: false });
  let backTex;
  if (spin.back) {   // the maker's own back photo: seen from behind, its left is the front's right
    const bimg = await loadImg(spin.back).catch(() => null);
    if (bimg) { backTex = faceTexture(bimg, spin.bbox, aniso); backTex.wrapS = THREE.RepeatWrapping; backTex.repeat.x = -1; }
  }
  const backMat = backTex ? new THREE.MeshStandardMaterial({ map: backTex, emissive: 0xffffff, emissiveMap: backTex, emissiveIntensity: .2, roughness: .55, metalness: .08, toneMapped: false, side: THREE.BackSide })
    : new THREE.MeshStandardMaterial({ map: backplateTexture(W, H), roughness: .3, metalness: .55, side: THREE.BackSide });
  const g = new THREE.Group();
  const front = new THREE.Mesh(face, frontMat); front.position.z = D / 2 + .001;
  const back = new THREE.Mesh(face, backMat); back.position.z = -D / 2 - .001;
  g.add(new THREE.Mesh(sides, [new THREE.MeshBasicMaterial({ visible: false }), shroud]), front, back);
  return { object: g, pitch: .1, rh: Math.hypot(W / 2, D / 2), rv: H / 2, dispose() { sides.dispose(); face.dispose(); tex.dispose(); backTex?.dispose(); [shroud, frontMat, backMat].forEach(m => { m.map?.dispose(); m.dispose(); }); } };
}
// a card with no straight-on photo: its real photo, floating and tilting (never pretending to turn all the way)
// a maker's full-frame studio shot (the AMD boxes on their dark stage): its edges fade out, so the backdrop melts into
// the page and only the product stands on the stage, not a framed picture
function featherMask() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const r = g.createRadialGradient(128, 128, 40, 128, 128, 132); r.addColorStop(0, '#fff'); r.addColorStop(.62, '#fff'); r.addColorStop(1, '#000');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}
async function photoPlane(src, aniso, stage = false) {
  const img = await loadImg(src);
  const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = aniso; tex.needsUpdate = true;
  const W = 3, H = W * img.naturalHeight / img.naturalWidth;
  const mask = stage ? featherMask() : null;
  const geo = new THREE.PlaneGeometry(W, H), mat = new THREE.MeshBasicMaterial({ map: tex, alphaMap: mask, transparent: true, alphaTest: stage ? 0 : .02, depthWrite: !stage, side: THREE.DoubleSide, toneMapped: false });
  const m = new THREE.Mesh(geo, mat), g = new THREE.Group(); g.add(m);
  return { object: g, pitch: .04, rh: W / 2, rv: H / 2, dispose() { geo.dispose(); tex.dispose(); mask?.dispose(); mat.dispose(); } };
}
function modelSolid(spec) {
  const { object, pose, dispose } = buildObject(spec);
  const g = new THREE.Group(); g.add(object); g.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(g), size = bb.getSize(new THREE.Vector3());
  object.position.sub(bb.getCenter(new THREE.Vector3()));
  const k = 1.55 / Math.hypot(size.x / 2, size.z / 2); g.scale.setScalar(k);   // same footprint as a card, whatever the model
  return { object: g, pitch: Math.min(.62, pose.pitch || .3), rh: 1.55, rv: size.y * k / 2, dispose };
}

// ── Stage ───────────────────────────────────────────────────────────────────────────────────────────────────────
function stage(root, source) {
  const canvas = $('[data-pw-canvas]', root), wrap = $('[data-pw-stage]', root), floor = $('[data-pw-floor]', root);
  const arc = $('[data-pw-arc]', root), deg = $('[data-pw-deg]', root);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .8; pm.dispose();
  const cam = new THREE.PerspectiveCamera(24, 1, .1, 100);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.3), rim = new THREE.DirectionalLight(0xe9e4da, 1.2); key.position.set(-3.5, 4, 6); rim.position.set(4.5, 1.5, -5);
  const head = new THREE.DirectionalLight(0xffffff, .85);   // travels with the camera: whatever faces you is lit
  scene.add(key, rim, head, new THREE.AmbientLight(0xffffff, .3));
  const pivot = new THREE.Group(); scene.add(pivot);
  const tilt = source.mode === 'tilt', aniso = renderer.capabilities.getMaxAnisotropy();
  wrap.dataset.mode = source.mode;
  let built = null, pitch = .1, alive = true, visible = false, started = false, intro = reduceMotion ? 1 : 0;
  let auto = 0, drag = 0, vel = 0, dragging = false, lastX = 0, idleAt = 0, scrollYaw = 0, scrollTo = 0, t0 = performance.now();

  (source.mode === 'spin' ? cardSolid(source.spin, source.thick, aniso) : tilt ? photoPlane(source.src, aniso, source.stage) : Promise.resolve(modelSolid(source.spec)))
    .then(b => { if (!alive) return b.dispose(); built = b; pivot.add(b.object); pitch = b.pitch; fit(); wrap.classList.add('ready'); })
    .catch(e => { console.warn('power stage', e); wrap.classList.add('ready', 'failed'); });

  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    // the turning object never leaves the frame: its widest swing around the vertical axis (rh) fits the width, and its
    // height seen from the camera's pitch (rv, plus the top of the swing) fits the height
    if (!built) return;
    const vf = THREE.MathUtils.degToRad(cam.fov) / 2, hf = Math.atan(Math.tan(vf) * cam.aspect);
    const rv = built.rv * Math.cos(pitch) + built.rh * Math.sin(pitch);
    const dist = Math.max(built.rh / Math.sin(hf), rv / Math.sin(vf) + built.rh * .25) * (tilt ? 1.12 : 1.06);
    cam.position.set(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist); cam.lookAt(0, 0, 0); head.position.copy(cam.position);
  }
  const ro = new ResizeObserver(fit); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !started) { started = true; t0 = performance.now(); } }, { threshold: .15 });
  io.observe(canvas);

  // input: drag (pointer), arrow keys, page scroll
  const down = e => { dragging = true; lastX = e.clientX; vel = 0; canvas.setPointerCapture?.(e.pointerId); wrap.classList.add('grab'); };
  const move = e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; const d = dx * .0095; drag += d; vel = d; idleAt = performance.now(); };
  const up = () => { if (!dragging) return; dragging = false; idleAt = performance.now(); wrap.classList.remove('grab'); };
  const keys = e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); vel = (e.key === 'ArrowRight' ? 1 : -1) * .06; idleAt = performance.now(); };
  canvas.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', keys);
  const onScroll = () => { const r = root.getBoundingClientRect(), prog = (innerHeight - r.top) / (innerHeight + r.height); scrollTo = (Math.min(1, Math.max(0, prog)) - .5) * Math.PI * (tilt ? .35 : 1.1); };
  if (!reduceMotion) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); scrollYaw = scrollTo; }

  let last = performance.now();
  (function loop(now) {
    if (!alive) return; requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!visible || !built) return;
    const time = (now - t0) / 1000;
    if (!reduceMotion && started) intro = Math.min(1, intro + dt / 1.8);
    const e = 1 - (1 - intro) ** 3;
    if (!dragging) { drag += vel; vel *= .93; }
    if (!reduceMotion && !dragging && now - idleAt > 1600) auto += dt * (Math.PI * 2 / 26);   // one slow turn every 26 s
    scrollYaw += (scrollTo - scrollYaw) * .08;
    let yaw = (1 - e) * -1.35 + auto + drag + scrollYaw;
    if (tilt) yaw = Math.sin(yaw) * .38;   // a photo can only lean, so it sways instead of turning
    pivot.rotation.y = yaw; pivot.scale.setScalar(.86 + .14 * e);
    pivot.position.y = reduceMotion ? 0 : Math.sin(time * .9) * .035;
    const turn = ((yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (floor) floor.style.transform = `translateX(-50%) scaleX(${(.42 + .58 * Math.abs(Math.cos(yaw))).toFixed(3)})`;
    if (arc) arc.style.strokeDashoffset = (360 - turn * 180 / Math.PI).toFixed(1);
    if (deg) deg.textContent = `${Math.round(turn * 180 / Math.PI)}°`;
    renderer.render(scene, cam);
  })(last);

  return { dispose() {
    alive = false; ro.disconnect(); io.disconnect(); built?.dispose(); renderer.dispose();
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('scroll', onScroll);
  } };
}

// ── Landing (a benchmark bar opened this page) ─────────────────────────────────────────────────────────────────
// The stage is put back exactly where it was on screen before the click, and the same view (Value, Latency…) is
// open. It holds that spot while the page above it settles (photos, fonts), until the reader scrolls.
function land(root, p, setMode) {
  let at = null; try { at = JSON.parse(sessionStorage.getItem('pw-land') || 'null'); sessionStorage.removeItem('pw-land'); } catch {}
  const fresh = at && Date.now() - at.at < 15000;
  if (fresh && at.kind === p.kind && at.mode && at.mode !== MODES(p)[0][0]) setMode(at.mode);
  // (no element carries id="power", so the browser's own jump to #power never fights this one)
  const y = fresh ? Math.max(-innerHeight, Math.min(at.y, innerHeight * .6)) : Math.min(96, innerHeight * .1);
  history.replaceState(history.state, '', location.pathname + location.search);   // a later option pick re-renders without jumping
  // a native jump (smooth scroll follows native scrolls when it is idle); its cached page height is refreshed first,
  // or it would clamp the jump to the page as it was before this product rendered
  let live = true;
  const put = () => {
    if (!live || !document.contains(root)) return;
    const to = Math.max(0, root.getBoundingClientRect().top + scrollY - y);
    if (Math.abs(scrollY - to) >= 1) { window.__lenis?.resize?.(); scrollTo(0, to); }
    requestAnimationFrame(put);
  };
  const stop = () => { live = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(ev => removeEventListener(ev, stop)); };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(ev => addEventListener(ev, stop, { passive: true }));
  put(); setTimeout(stop, 2500);
}

// ── Mount ───────────────────────────────────────────────────────────────────────────────────────────────────────
let active = null;
export async function mountPower(p, { spec } = {}) {
  active?.dispose(); active = null;
  const root = $('[data-pw]'); if (!root) return;
  // bars + numbers play once, as the stage arrives
  const paint = (animate = true) => $$('.pw-track i', root).forEach(i => { if (!animate) i.style.transition = 'none'; i.style.transform = `scaleX(${i.dataset.w})`; });
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; io.disconnect(); root.classList.add('in'); paint(!reduceMotion);
    $$('[data-pw-num]', root).forEach(b => {
      const to = +b.dataset.pwNum, dec = decOf(b.dataset.pwNum); if (reduceMotion) return;
      const s = performance.now(), d = 1400;
      const step = now => { const k = Math.min(1, (now - s) / d), v = to * (1 - (1 - k) ** 4); b.textContent = fmtNum(k < 1 ? v : to, dec); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); setTimeout(() => { b.textContent = fmtNum(to, dec); }, d + 120);
    });
  }, { threshold: .25 });
  io.observe(root);
  const setMode = k => {
    const m = $(`[data-pw-mode="${k}"]`, root); if (!m) return;
    $$('[data-pw-mode]', root).forEach(b => b.setAttribute('aria-selected', b === m));
    const bars = $('[data-pw-bars]', root); bars.innerHTML = rowsHTML(rowsFor(p, k)); $('[data-pw-note]', root).textContent = noteFor(p, k);
    void bars.offsetWidth; if (root.classList.contains('in')) paint(!reduceMotion);
  };
  root.addEventListener('click', e => {
    const m = e.target.closest('[data-pw-mode]');
    if (m) return setMode(m.dataset.pwMode);
    if (e.target.closest('[data-pw-go]')) {   // the next page opens on this stage, at the same height, in the same view
      const mode = $('[data-pw-mode][aria-selected="true"]', root)?.dataset.pwMode;
      try { sessionStorage.setItem('pw-land', JSON.stringify({ y: Math.round(root.getBoundingClientRect().top), mode, kind: p.kind, at: Date.now() })); } catch {}
      return;
    }
    if (e.target.closest('[data-pw-all]')) {
      const d = $('details[data-acc="full"]') || $('details[data-acc="specs"]'); if (!d) return;
      d.open = true; d.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  });
  if (location.hash === '#power') land(root, p, setMode);
  // what turns on the stage: graphics cards their real photo as a solid (or tilting), memory and drives their real
  // photo tilting, processors their real photo too (the 3D model only for a product without one)
  let source;
  if (p.kind === 'gpu') {
    const s = (await spinData())[p.id];
    const thick = (p.attrs?.slots || 2.5) * 20.32 / (p.attrs?.length || 300);
    source = s ? { mode: 'spin', spin: s, thick } : p.gallery?.[0] ? { mode: 'tilt', src: p.gallery[0] } : spec ? { mode: 'model', spec } : null;
  // processors too (owner, 2026-11-28: "should be real product images like the GPUs"): their real photo, not the model
  } else if ((KINDS[p.kind] || p.kind === 'cpu') && p.gallery?.[0]) source = { mode: 'tilt', src: p.gallery[0], stage: !!p.media?.stage };
  else if (spec) source = { mode: 'model', spec };
  else if (p.media?.kind === 'img' && !p.media.placeholder) source = { mode: 'tilt', src: p.media.src };
  if (!source || !document.contains(root)) return;
  if (source.mode === 'tilt') { const h = $('[data-pw-hint]', root); if (h) h.textContent = t('pw.tilt', 'Drag to tilt'); }
  // the stage's 3D starts only when you scroll near it (speed), never with the page
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; near.disconnect(); if (!document.contains(root)) return;
    try { active = stage(root, source); } catch (err) { console.warn('power stage unavailable', err); $('[data-pw-stage]', root)?.classList.add('failed'); }
  }, { rootMargin: '400px 0px' });
  near.observe(root);
}
