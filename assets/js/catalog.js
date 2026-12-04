// SAMPLE catalog. Real data (8,000+ SKUs) comes from the PIM / supplier feeds — see ARCHITECTURE.md.
// Prices are AED excluding VAT. Product facts are public manufacturer specs; verify before launch.
import { PARTS, part, partSpec, buildPrice, buildTo3D, CATALOG, foldDuplicates, fullName, applyRetail, REPEAT_OF } from './parts.js?v=9e986638a5';
import { retail, shelfNet, shelfCat } from './pricing.js?v=9e986638a5';
const shortCpu = c => fullName(c).split(',')[0].replace(/ Desktop Processor| Processor/, '').replace(/^(AMD|Intel) /, '').replace('Ryzen Threadripper', 'Threadripper');
import { ASSEMBLY_FEE, WARRANTY_YEARS, BRAND, REMOTE } from './config.js?v=9e986638a5';
// Every item carries the GILTRO warranty (1 year) by default, whatever the brand offers; 2- and 3-year extensions
// are GILTRO's own add-on (warranty.js).
const WTY_TXT = WARRANTY_YEARS === 1 ? '1 year' : `${WARRANTY_YEARS} years`;
import { LINEUP, TIERS, variantOf, SERIES_BAND, SERIES_CASE, SERIES_ORDER, SERIES_REP, bandOf, LINEUP_MOVED } from './lineup.js?v=9e986638a5';
import LUX from './partner-phones.js?v=9e986638a5';
import PC_RANGE from './pc-range-data.js?v=9e986638a5';
import RANGE_LIVE from './range-prices.js?v=9e986638a5';   // the range's live shelf prices (2026-11-29 repricing)
import AGENT_RANGE from './agent-range-data.js?v=9e986638a5';   // Seshat, the AI agent computers (tools/catalog/agent_range.py)
import { overviewOf } from './overview.js?v=9e986638a5';
import { AK_SERIES, AK_MODELS } from './ak-range.js?v=9e986638a5';   // GILTRO AK workstations (owner, 2026-11-29)
import { AKR_MODELS, AKR_FAMILIES, AKR_SYSTEMS, AKR_LEAD, osOf as srvOs, CHASSIS as SRV_CHASSIS, CPUS as SRV_CPUS, DIMMS as SRV_DIMMS, GPUS as SRV_GPUS, DRIVES as SRV_DRIVES, find as srvFind, check as srvCheck } from './server-parts.js?v=9e986638a5';   // AK R servers
export { TIERS, variantOf };
// Sample/lineup parts that duplicate an imported product are folded into it before anything is listed.
export const ALIASES = foldDuplicates();
applyRetail();   // parts carry the shop price from here on (pricing.js); builds keep their net-based prices
// Real manufacturer photos cut out of their white studio background (tools/catalog/cutouts.py).
const ASM = await fetch(new URL('../../data/catalog/assembly.json?v=9e986638a5', import.meta.url)).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
export const CUT = ASM.products || {};
// Every photo in three sizes (owner, 2026-11-29: "all the images 4K crispy"): stem → [page width, page height(, 4K
// width)]; ui.js srcsetOf turns it into a srcset (card copy · page copy · 4K zoom copy), so pages stay fast.
export const PX = ASM.px || {};
// GILTRO luxury phones: 7 studio views per phone and colour (tools/catalog/luxury_phones.py, owner 2026-12-02)
const LUXP = await fetch(new URL('../../data/catalog/luxury-photos.json?v=9e986638a5', import.meta.url)).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
Object.assign(PX, LUXP.px || {});
const luxPhoto = (id, colour, alt) => { const set = LUXP.items?.[id]?.[colour]; if (!set?.length) return null;
  const angles = set.map(a => ({ kind: 'img', stage: true, src: a.src, alt: `${alt} · ${a.cap}`, cap: a.cap, w: a.w, h: a.h }));
  return { ...angles[0], alt, angles }; };
// Real case photos for the house PCs, workstations and servers (tools/catalog/house_photos.py). Cards show the photo;
// product pages show only that case's real angles (no film or 3D of another case). A colour with no photo keeps 3D.
const HOUSE = await fetch(new URL('../../data/catalog/house-photos.json?v=9e986638a5', import.meta.url)).then(r => (r.ok ? r.json() : {})).then(j => j.pcs || {}).catch(() => ({}));
// The built-PC photo of every case a PC stands in, and the home page's six finishes (tools/catalog/pc_photos.py;
// owner, 2026-11-28: "a clean built PC in every card, lit fans, the same style for all — nothing 3D")
const PC_PHOTO = await fetch(new URL('../../data/catalog/pc-photos.json?v=9e986638a5', import.meta.url)).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
const photoMedia = (ph, alt) => ph && { kind: 'img', src: ph.src, alt, cut: true, w: ph.w, h: ph.h };
export const lookPhoto = name => photoMedia(PC_PHOTO._looks?.[name], name);
// The chassis named in a house PC's specs is the case in its photos, so text and picture always agree.
// a colour photo may carry its own case and "exact" (the owner's own photo of the build: no look-alike case name)
const photoOf = (id, colour) => HOUSE[id]?.photos?.[/white/i.test(colour || '') ? 'White' : 'Black'];
const houseCase = (id, specs, colour) => { const p = colour ? photoOf(id, colour) : null, c = p && 'case' in p ? p.case : HOUSE[id]?.case;
  if (c && specs && HOUSE[id]?.photos) specs.Chassis = c; return specs; };
const housePhoto = (id, colour) => {
  const h = HOUSE[id], c = h?.photos?.[/white/i.test(colour || '') ? 'White' : 'Black'];
  if (!c) return null;
  // every angle of the SAME case (owner, 2026-11-28: "all the pictures should be the same case from different sides")
  const angles = (c.gallery?.length ? c.gallery : [c.src]).map((src, i) => ({ kind: 'img', src, alt: h.case, cut: true, w: c.dims?.[i]?.[0] || (i ? 0 : c.w), h: c.dims?.[i]?.[1] || (i ? 0 : c.h) }));
  // the first angle is shown large (product page, home showcase): the full-resolution cut-out when there is one
  if (c.hi) angles[0] = { ...angles[0], src: c.hi.src, w: c.hi.w, h: c.hi.h };
  const cn = 'case' in c ? c.case : h.case, ex = 'exact' in c ? c.exact : h.exact;
  return { kind: 'img', src: c.src, alt: cn, cut: true, w: c.w, h: c.h, edge: c.edge, dark: c.lum != null && c.lum < 58, caseName: cn, exactCase: ex, angles, hi: c.hi || null };
};

export const CATEGORIES = [
  { id: 'gaming-pcs',     en: 'Gaming PCs',        ar: 'أجهزة الألعاب',        group: 'systems',     hs: '8471.41', media: { kind: 'pc', accent: 'gold', glyph: 'ankh' } },
  { id: 'workstations',   en: 'Workstations',      ar: 'محطات العمل',          group: 'systems',     hs: '8471.41', media: { kind: 'pc', finish: 'alabaster', accent: 'lapis', glyph: 'moon' } },
  { id: 'servers',        en: 'Servers & AI',      ar: 'الخوادم والذكاء الاصطناعي', group: 'systems', hs: '8471.50', media: { kind: 'server', u: 4 } },
  // Laptops removed from the shop (owner, 2026-11-28). Their rows stay in data/catalog (hidden: a product whose category
  // is not listed here never reaches the site); put this line back to bring them back:
  // { id: 'laptops', en: 'Laptops', ar: 'الحواسيب المحمولة', group: 'devices', hs: '8471.30', media: { kind: 'svg', art: 'laptop' } },
  { id: 'luxury-phones',  en: 'Luxury phones',     ar: 'هواتف فاخرة',          group: 'devices',     hs: '8517.13', media: { kind: 'phone', c1: '#f1d9a0', c2: '#7a5a26', lux: 'eye' } },
  { id: 'graphics-cards', en: 'Graphics cards',    ar: 'كروت الشاشة',          group: 'components',  hs: '8473.30', media: { kind: 'gpu' } },
  { id: 'processors',     en: 'Processors',        ar: 'المعالجات',            group: 'components',  hs: '8542.31', media: { kind: 'cpu' } },
  { id: 'motherboards',   en: 'Motherboards',      ar: 'اللوحات الأم',         group: 'components',  hs: '8473.30', media: { kind: 'mobo' } },
  { id: 'memory',         en: 'Memory',            ar: 'الذاكرة',              group: 'components',  hs: '8473.30', media: { kind: 'ram', sticks: 2 } },
  { id: 'storage',        en: 'SSDs',              ar: 'أقراص SSD',            group: 'components',  hs: '8523.51', media: { kind: 'ssd' } },
  { id: 'hdd',            en: 'Hard drives (HDD)', ar: 'الأقراص الصلبة',       group: 'components',  hs: '8471.70', media: { kind: 'img', src: 'assets/img/placeholders/hdd.svg', placeholder: true } },
  { id: 'cooling',        en: 'CPU coolers',       ar: 'مبردات المعالج',       group: 'components',  hs: '8414.59', media: { kind: 'aio', rad: 360 } },
  { id: 'liquid-cooling', en: 'Liquid cooling',    ar: 'التبريد المائي',       group: 'components',  hs: '8419.50', media: { kind: 'img', src: 'assets/img/placeholders/liquid-cooling.svg', placeholder: true } },
  { id: 'case-fans',      en: 'Case fans',         ar: 'مراوح الهيكل',         group: 'components',  hs: '8414.59', media: { kind: 'img', src: 'assets/img/placeholders/case-fans.svg', placeholder: true } },
  { id: 'thermal-paste',  en: 'Thermal paste',     ar: 'المعجون الحراري',      group: 'components',  hs: '3824.99', media: { kind: 'img', src: 'assets/img/placeholders/thermal-paste.svg', placeholder: true } },
  { id: 'power-supplies', en: 'Power supplies',    ar: 'مزودات الطاقة',        group: 'components',  hs: '8504.40', media: { kind: 'psu' } },
  { id: 'cases',          en: 'Cases',             ar: 'الهياكل',              group: 'components',  hs: '8473.30', media: { kind: 'case' } },
  { id: 'pc-accessories', en: 'PC accessories',    ar: 'ملحقات الكمبيوتر',     group: 'components',  hs: '8473.30', media: { kind: 'img', src: 'assets/img/placeholders/pc-accessories.svg', placeholder: true } },
  { id: 'monitors',       en: 'Monitors',          ar: 'الشاشات',              group: 'peripherals', hs: '8528.52', media: { kind: 'svg', art: 'monitor' } },
  // mice, keyboards, headsets and sets each have their own page and filters (owner, 2026-11-27)
  { id: 'mice',           en: 'Mice',              ar: 'الفأرات',               group: 'peripherals', hs: '8471.60', media: { kind: 'svg', art: 'mouse' } },
  { id: 'keyboards',      en: 'Keyboards',         ar: 'لوحات المفاتيح',        group: 'peripherals', hs: '8471.60', media: { kind: 'svg', art: 'keyboard' } },
  { id: 'headsets',       en: 'Headsets',          ar: 'سماعات الرأس',          group: 'peripherals', hs: '8518.30', media: { kind: 'svg', art: 'headset' } },
  // keyboard + mouse sets are not sold: keyboards and mice are sold on their own (owner, 2026-11-28)
  // { id: 'keyboard-mouse-sets', en: 'Keyboard & mouse sets', ar: 'أطقم لوحة المفاتيح والفأرة', group: 'peripherals', hs: '8471.60', media: { kind: 'svg', art: 'keyboard' } },
  { id: 'gaming-chairs',  en: 'Gaming chairs',     ar: 'كراسي الألعاب',         group: 'peripherals', hs: '9401.31', media: { kind: 'svg', art: 'mat' } },
  { id: 'accessories',    en: 'Accessories',       ar: 'الإكسسوارات',          group: 'peripherals', hs: '3926.90', media: { kind: 'svg', art: 'mat' } },
];

export const GROUPS = {
  systems:     { en: 'Systems',     ar: 'الأنظمة' },
  devices:     { en: 'Devices',     ar: 'الأجهزة' },
  components:  { en: 'Components',  ar: 'القطع' },
  peripherals: { en: 'Peripherals', ar: 'الملحقات' },
};

// Categories from the back office: names (EN/AR), order, visibility, new categories and sub-categories. A hidden category
// takes its products off the shop. Without the back office the list above stays as it is.
if (REMOTE?.categories?.length) {
  const known = new Map(CATEGORIES.map(c => [c.id, c]));
  const next = REMOTE.categories.filter(rc => rc.visible).map(rc => Object.assign(known.get(rc.id) || { id: rc.id, media: rc.media || { kind: 'img', src: 'assets/img/placeholders/pc-accessories.svg', placeholder: true } },
    { en: rc.en, ar: rc.ar || known.get(rc.id)?.ar || rc.en, group: GROUPS[rc.group] ? rc.group : known.get(rc.id)?.group || 'components', hs: rc.hs || known.get(rc.id)?.hs || '', parent: rc.parent || null, seo: rc.seo }));
  if (next.length) CATEGORIES.splice(0, CATEGORIES.length, ...next);
}
export const cat = id => CATEGORIES.find(c => c.id === id);
const CAT_ALIAS = { 'input-audio': ['mice', 'keyboards', 'headsets', 'keyboard-mouse-sets'] };   // the old combined page
export const catsFor = param => GROUPS[param] ? CATEGORIES.filter(c => c.group === param).map(c => c.id) : CAT_ALIAS[param] || [param];
// Short or old names people type or link to (?cat=gpus, ?cat=ram) open the right category; an unknown one opens the whole shop
// instead of an empty page.
const CAT_SHORT = { gpu: 'graphics-cards', gpus: 'graphics-cards', 'graphics-card': 'graphics-cards', cpu: 'processors', cpus: 'processors',
  ram: 'memory', mobo: 'motherboards', mobos: 'motherboards', motherboard: 'motherboards', ssd: 'storage', ssds: 'storage', psu: 'power-supplies',
  psus: 'power-supplies', 'power-supply': 'power-supplies', cooler: 'cooling', coolers: 'cooling', aio: 'liquid-cooling', fans: 'case-fans',
  paste: 'thermal-paste', case: 'cases', chairs: 'gaming-chairs', chair: 'gaming-chairs', monitor: 'monitors', mouse: 'mice', keyboard: 'keyboards',
  headset: 'headsets', pcs: 'gaming-pcs', 'gaming-pc': 'gaming-pcs', phones: 'luxury-phones', smartphones: 'luxury-phones', server: 'servers' };
export const catParam = param => {
  if (!param || GROUPS[param] || CAT_ALIAS[param] || CATEGORIES.some(c => c.id === param)) return param || '';
  const short = CAT_SHORT[String(param).toLowerCase()];
  return short && CATEGORIES.some(c => c.id === short) ? short : '';
};
// imported peripherals arrive as one 'input-audio' feed; each kind gets its own category
const PERIPH_CAT = { mouse: 'mice', keyboard: 'keyboards', headset: 'headsets', combo: 'keyboard-mouse-sets' };
const catOf = p => (p.cat === 'input-audio' || PERIPH_CAT[p.kind] ? PERIPH_CAT[p.kind] || (/headset|headphone/i.test(p.name) ? 'headsets' : /keyboard/i.test(p.name) ? 'keyboards' : 'mice') : p.cat);

// Pre-configured lines. Names are Egyptian deities not used by other PC brands we checked (CLX uses Set/Scarab/Horus/Ra).
export const SERIES = {
  // Seshat (AI agent computers, 2026-11-28) is gone (owner, 2026-12-02): its gaming PCs are "<Series> AI I …" in the four
  // gaming series and its workstations "AK5 AI …" / "AK9 AI …" in the AK families (catalog.js rangeIntoSeries / aiIntoAk).
  anubis: {
    name: 'Anubis', ar: 'أنوبيس', glyph: 'ankh', accent: 'gold', cat: 'gaming-pcs',
    epithet: 'Guardian of the threshold', epithetAr: 'حارس العتبة',
    desc: 'Gaming PCs up to AED 14,100 for high-refresh 1080p and 1440p, every one in the DeepCool CG530 panoramic case, in black or white.',
    descAr: 'أجهزة ألعاب حتى 14,100 درهم لألعاب 1080p و1440p بمعدل تحديث عالٍ، جميعها داخل هيكل DeepCool CG530 البانورامي، بالأسود أو الأبيض.',
    highlights: ['GeForce RTX 5060 to RTX 5070 · Radeon RX 9060 XT / 9070', 'Core i5 / i7 / Ultra 5 or Ryzen 5 / 7', 'Air or liquid cooling', 'DeepCool CG530 · black or white'],
    highlightsAr: ['من GeForce RTX 5060 إلى RTX 5070 · Radeon RX 9060 XT / 9070', 'Core i5 / i7 / Ultra 5 أو Ryzen 5 / 7', 'تبريد هوائي أو مائي', 'DeepCool CG530 · أسود أو أبيض'],
  },
  osiris: {
    name: 'Osiris', ar: 'أوزوريس', glyph: 'djed', accent: 'emerald', cat: 'gaming-pcs',
    epithet: 'Lord of the beyond', epithetAr: 'سيّد العالم الآخر',
    desc: '1440p gaming from AED 14,100 to 18,000 in the ASUS ROG Hyperion: GeForce RTX 5060 Ti to RTX 5070 Ti or Radeon RX 9070 XT, with 360 mm liquid cooling.',
    descAr: 'ألعاب بدقة 1440p من 14,100 إلى 18,000 درهم داخل هيكل ASUS ROG Hyperion: من GeForce RTX 5060 Ti إلى RTX 5070 Ti أو Radeon RX 9070 XT، مع تبريد مائي 360 مم.',
    highlights: ['GeForce RTX 5060 Ti to RTX 5070 Ti · Radeon RX 9070 XT', 'Core i7 / Ultra 7 / Ultra 9 or Ryzen 7', '360 mm liquid cooling', 'ASUS ROG Hyperion GR701 · black or white'],
    highlightsAr: ['من GeForce RTX 5060 Ti إلى RTX 5070 Ti · Radeon RX 9070 XT', 'Core i7 / Ultra 7 / Ultra 9 أو Ryzen 7', 'تبريد مائي 360 مم', 'ASUS ROG Hyperion GR701 · أسود أو أبيض'],
  },
  // Amun again (owner, 2026-12-01: "the series you deleted — show them with the old names"), as it was before ELIXIR
  // Horus (owner, 2026-12-02: a 5th series, the same number of PCs in each, classified by price), in the HYTE Y70
  horus: {
    name: 'Horus', ar: 'حورس', glyph: 'was', accent: 'amethyst', cat: 'gaming-pcs',
    epithet: "The falcon’s sight", epithetAr: 'بصيرة الصقر',
    desc: 'High-refresh 1440p and 4K-ready gaming from AED 18,000 to 23,000: GeForce RTX 5070 to RTX 5080, or Radeon RX 9070 XT and RX 7900 XTX 24 GB, in the HYTE Y70, its graphics card upright behind wrap-around glass.',
    descAr: 'ألعاب بدقة 1440p بمعدل تحديث عالٍ وجاهزة لـ4K من 18,000 إلى 23,000 درهم: من GeForce RTX 5070 إلى RTX 5080، أو Radeon RX 9070 XT وRX 7900 XTX بذاكرة 24 جيجا، داخل هيكل HYTE Y70 وبطاقة الرسومات قائمة خلف زجاج بانورامي.',
    highlights: ['GeForce RTX 5070 to RTX 5080 · Radeon RX 9070 XT / 7900 XTX', 'Ryzen 7 / 9 or Core i7 / i9 / Ultra 7', 'Liquid or air cooling', 'HYTE Y70 · black or white'],
    highlightsAr: ['من GeForce RTX 5070 إلى RTX 5080 · Radeon RX 9070 XT / 7900 XTX', 'Ryzen 7 / 9 أو Core i7 / i9 / Ultra 7', 'تبريد مائي أو هوائي', 'HYTE Y70 · أسود أو أبيض'],
  },
  amun: {
    name: 'Amun', ar: 'آمون', glyph: 'feather', accent: 'crimson', cat: 'gaming-pcs',
    epithet: 'King of the gods', epithetAr: 'ملك الآلهة',
    desc: 'Flagships from AED 40,000: a GeForce RTX 5090 in every one, from 360 mm liquid cooling to hand-built custom hardline loops, in the Lian Li O11 Dynamic EVO RGB.',
    descAr: 'أجهزة رائدة من 40,000 درهم: GeForce RTX 5090 في كل جهاز، من التبريد المائي 360 مم حتى دوائر التبريد المخصصة بأنابيب صلبة، داخل هيكل Lian Li O11 Dynamic EVO RGB.',
    highlights: ['GeForce RTX 5090 32 GB', 'Ryzen 7 / 9 or Core i9 / Ultra 7 / Ultra 9', 'Liquid cooling up to custom hardline loops', 'Lian Li O11 Dynamic EVO RGB chassis'],
    highlightsAr: ['GeForce RTX 5090 بذاكرة 32 جيجا', 'Ryzen 7 / 9 أو Core i9 / Ultra 7 / Ultra 9', 'تبريد مائي حتى دوائر مخصصة بأنابيب صلبة', 'هيكل Lian Li O11 Dynamic EVO RGB'],
  },
  // ELIXIR (owner, 2026-11-30): the custom-loop line sold from elixir.html only (OFF_LIST), a thing of its own
  elixir: {
    name: 'ELIXIR', ar: 'ELIXIR', glyph: 'feather', accent: 'crimson', cat: 'gaming-pcs',
    epithet: 'Custom liquid cooling', epithetAr: 'تبريد مائي مخصص',
    desc: 'Hand-built flagships with custom hardline liquid cooling, from the water blocks to the coolant colour.',
    descAr: 'أجهزة رائدة تُجمَّع يدوياً بتبريد مائي مخصص بأنابيب صلبة، من كتل التبريد حتى لون السائل.',
    highlights: ['GeForce RTX 5090 32 GB', 'Ryzen 9 9950X3D', 'Custom hardline loop', 'Lian Li, Phanteks or HYTE chassis'],
    highlightsAr: ['GeForce RTX 5090 بذاكرة 32 جيجا', 'Ryzen 9 9950X3D', 'دائرة تبريد مخصصة بأنابيب صلبة', 'هياكل Lian Li أو Phanteks أو HYTE'],
  },
  bastet: {
    name: 'Bastet', ar: 'باستيت', glyph: 'eye', accent: 'teal', cat: 'gaming-pcs',
    epithet: 'Grace with claws', epithetAr: 'رشاقة بمخالب',
    desc: '4K gaming from AED 23,000 to 40,000: GeForce RTX 5080 or Radeon RX 7900 XTX 24 GB builds (and the RTX 5070 Bastet Storm) with Ryzen X3D or Core i9 / Ultra, in the Lian Li O11 Dynamic EVO RGB.',
    descAr: 'ألعاب بدقة 4K من 23,000 إلى 40,000 درهم: تجميعات GeForce RTX 5080 أو Radeon RX 7900 XTX بذاكرة 24 جيجا (وBastet Storm بـRTX 5070) مع Ryzen X3D أو Core i9 / Ultra، داخل هيكل Lian Li O11 Dynamic EVO RGB.',
    highlights: ['GeForce RTX 5070 to RTX 5080 · Radeon RX 7900 XTX', 'Ryzen 7 / 9 X3D or Core i9 / Ultra 7 / Ultra 9', 'Up to 64 GB DDR5', 'Lian Li O11 Dynamic EVO RGB · black or white'],
    highlightsAr: ['من GeForce RTX 5070 إلى RTX 5080 · Radeon RX 7900 XTX', 'Ryzen 7 / 9 X3D أو Core i9 / Ultra 7 / Ultra 9', 'حتى 64 جيجا DDR5', 'Lian Li O11 Dynamic EVO RGB · أسود أو أبيض'],
  },
  thoth: {
    name: 'Thoth', ar: 'تحوت', glyph: 'moon', accent: 'lapis', cat: 'workstations',
    epithet: 'Wisdom, rendered', epithetAr: 'الحكمة، مُصيَّرة',
    desc: 'Workstations for 3D, video, simulation and AI — from Core Ultra to Threadripper and RTX PRO.',
    descAr: 'محطات عمل للتصميم ثلاثي الأبعاد والفيديو والمحاكاة والذكاء الاصطناعي — من Core Ultra إلى Threadripper وRTX PRO.',
    highlights: ['Up to Threadripper 9970X', 'RTX PRO 6000 Blackwell 96 GB', 'Up to 256 GB ECC memory', 'Validated for creative suites'],
    highlightsAr: ['حتى Threadripper 9970X', 'RTX PRO 6000 Blackwell بذاكرة 96 جيجا', 'حتى 256 جيجا ذاكرة ECC', 'معتمدة لتطبيقات الإبداع'],
  },
  ptah: {
    name: 'AK R', ar: 'AK R', glyph: 'was', accent: 'ivory', cat: 'servers',   // formerly Ptah (owner, 2026-11-29)
    epithet: 'The craftsman of worlds', epithetAr: 'صانع العوالم',
    desc: 'Rack servers and GPU nodes for AI training, inference and HPC — configured with our engineers.',
    descAr: 'خوادم وعُقد معالجات رسومية لتدريب الذكاء الاصطناعي والاستدلال والحوسبة عالية الأداء.',
    highlights: ['Up to 8 GPUs', 'AMD EPYC / Intel Xeon 6', 'Up to 3 TB ECC memory', 'On-site deployment'],
    highlightsAr: ['حتى 8 معالجات رسومية', 'AMD EPYC / Intel Xeon 6', 'حتى 3 تيرابايت ذاكرة ECC', 'تركيب في الموقع'],
  },
};

Object.assign(SERIES, AK_SERIES);   // AK5, AK7, AK9, AKX (ak-range.js)
const SRV_ACCENT = { steel: 'lapis', slate: 'teal', graphite: 'ivory', iron: 'gold', silver: 'ivory' };
for (const [k, f] of Object.entries(AKR_FAMILIES)) SERIES[k] = { name: f.name, ar: f.ar, glyph: 'was', accent: SRV_ACCENT[f.tone] || 'ivory', cat: 'servers',
  epithet: f.kicker[0], epithetAr: f.kicker[1], desc: f.desc[0], descAr: f.desc[1], highlights: [f.kicker[0]], highlightsAr: [f.kicker[1]] };

const STOCK = { in: 'in', low: 'low', made: 'made', quote: 'quote' };
const priceOf = b => Math.ceil((buildPrice(b, {}, true) + ASSEMBLY_FEE) / 100) * 100 - 1;   // GILTRO builds: net part prices

// 3D assembly film (turntable.html?film=build): empty case → board, cooler, memory, GPU, radiator, fans → glass → power on.
const buildFilm = name => ({ src: `media/video/${name}-build-1080.mp4`, poster: `media/video/${name}-build.jpg`, master: `media/video/${name}-build-4k.mp4` });
// The three hand-built gaming PCs stand in the series of their live price (owner, 2026-12-02: five even bands, "shift the
// names and the main picture"), built in that series' one case (lineup.js SERIES_CASE) and shown with its photos:
// Ember (AED 19,326) is Horus, in the HYTE Y70; Storm (23,399) and Onyx (26,241) are Bastet, in the Lian Li O11 Dynamic
// EVO RGB. Their ids stay (the live price overrides and links are kept).
const PC_BUILDS = [
  ['thoth-studio','thoth',  'Thoth Studio',{ cpu: 'cu7-265k',   mobo: 'z890-tomahawk', ram: 'ddr5-128-5600',  gpu: 'rtx5070ti',  storage: 'sn850x-4tb',  cooling: 'air-d15',   psu: 'psu-1000p',  case: 'obelisk-alabaster', os: 'win11-pro' },  'in',   []],
  ['thoth-pro',   'thoth',  'Thoth Pro',   { cpu: 'r9-9950x',   mobo: 'x870e-strix',   ram: 'ddr5-192-5600',  gpu: 'rtx5090',    storage: '9100pro-4tb', cooling: 'aio-420',   psu: 'psu-1600t',  case: 'sanctum-xl',        os: 'win11-pro' }, 'in', []],
  // Built from the imported manufacturer catalogue (real part numbers); each build passes the compatibility engine.
  ['thoth-creator', 'thoth', 'Thoth Creator', { cpu: 'cpu-intel-bx80768285k', mobo: 'mobo-gigabyte-gigabyte-z890-aorus-elite-wifi7-intel-lga1851-atx-motherboar', ram: 'ram-g-skill-f5-6400j3239f48gx2-tz5rk', gpu: 'gpu-msi-msi-geforce-rtx-5080-16g-gaming-trio-oc-graphics-card-16gb-g', storage: 'storage-samsung-mz-vap2t0bw', cooling: 'air-d15', psu: 'psu-corsair-corsair-rm1000x-1000w-80-plus-gold-atx-3-1-fully-modular-pow', case: 'case-asus-90dc00m0-b39000', os: 'win11-pro' }, 'in', ['new']],
  ['thoth-ai', 'thoth', 'Thoth AI', { cpu: 'cpu-amd-amd-ryzen-threadripper-7970x-processor-32-cores-64-threads-u', mobo: 'trx50-sage', ram: 'ram-kingston-kingston-server-premier-ddr5-128gb-4x32gb-5600mt-s-ecc-regis', gpu: 'gpu-asus-90yv0p00-m0na00', storage: 'storage-samsung-mz-v9p4t0bw', cooling: 'aio-tr360', psu: 'psu-corsair-corsair-hx1500i-1500w-80-plus-platinum-atx-3-1-fully-modular', case: 'case-deepcool-deepcool-ch780-panoramic-full-tower-case-black', os: 'ubuntu' }, 'in', []],
  ['thoth-compact', 'thoth', 'Thoth Compact', { cpu: 'cpu-amd-amd-ryzen-7-9700x-desktop-processor-8-cores-16-threads-up-to', mobo: 'b850i-strix', ram: 'ram-g-skill-f5-6400j3239f48gx2-tz5rk', gpu: 'gpu-asus-90yv0mh0-m0na00', storage: 'storage-samsung-mz-v9p4t0bw', cooling: 'cooler-noctua-noctua-nh-l12sx77-low-profile-cpu-cooler-77-mm-for-small-for', psu: 'psu-corsair-corsair-sf750-750w-80-plus-platinum-sfx-fully-modular-power-', case: 'case-cooler-master-cooler-master-nr200p-v2-mini-itx-case-tempered-glass-black', os: 'win11-pro' }, 'in', []],
  // Gaming PCs built from parts that all have real manufacturer photos — their cards play the reconstruction effect.
  ['osiris-onyx', 'bastet', 'Bastet Onyx', { cpu: 'cpu-amd-100-100001084wof', mobo: 'mobo-asus-asus-rog-strix-x870e-e-gaming-wifi-amd-am5-atx-motherboard-d', ram: 'ram-kingston-kf560c30bbek2-32', gpu: 'gpu-asus-asus-tuf-gaming-geforce-rtx-5080-16gb-gddr7-oc-edition-graph', storage: 'storage-samsung-mz-vap2t0bw', cooling: 'cooler-asus-asus-rog-strix-lc-iii-360-argb-all-in-one-cpu-liquid-cooler-', psu: 'psu-be-quiet-be-quiet-dark-power-13-1000w-80-plus-titanium-atx-3-0-modula', case: 'lx-lian-li-o11-dynamic-evo-rgb-black', os: 'win11-pro' }, 'in', ['new']],
  ['anubis-ember', 'horus', 'Horus Ember', { cpu: 'cpu-amd-amd-ryzen-7-9700x-desktop-processor-8-cores-16-threads-up-to', mobo: 'mobo-msi-msi-mag-x870-tomahawk-wifi-amd-am5-atx-motherboard-ddr5-pcie', ram: 'ram-kingston-kf560c30bbeak2-32', gpu: 'gpu-msi-msi-geforce-rtx-5070-ti-16g-ventus-3x-oc-graphics-card-16gb-', storage: 'storage-samsung-mz-v9s2t0bw', cooling: 'cooler-msi-msi-mag-coreliquid-i360-all-in-one-cpu-liquid-cooler-argb-bl', psu: 'psu-msi-msi-mag-a850gl-pcie5-850w-80-plus-gold-atx-3-0-fully-modular', case: 'lx-hyte-y70-pitch-black', os: 'win11-home' }, 'in', ['new']],
  ['osiris-storm', 'bastet', 'Bastet Storm', { cpu: 'cpu-intel-bx80768265k', mobo: 'mobo-gigabyte-gigabyte-z890-aorus-elite-wifi7-intel-lga1851-atx-motherboar', ram: 'ram-kingston-kf560c36bbek2-64', gpu: 'gpu-gigabyte-gigabyte-geforce-rtx-5070-gaming-oc-12g-graphics-card-12gb-g', storage: 'storage-kingston-sfyrd-2000g', cooling: 'cooler-gigabyte-gigabyte-aorus-waterforce-ii-360-all-in-one-cpu-liquid-coole', psu: 'psu-be-quiet-be-quiet-pure-power-12-m-850w-80-plus-gold-atx-3-0-modular-p', case: 'lx-lian-li-o11-dynamic-evo-rgb-black', os: 'win11-home' }, 'in', []],
  ['thoth-max',   'thoth',  'Thoth Max',   { cpu: 'tr-9970x',   mobo: 'trx50-sage',    ram: 'rdimm-256-6400', gpu: 'rtxpro6000', storage: '9100pro-4tb', cooling: 'aio-tr360', psu: 'psu-1600t',  case: 'sanctum-xl',        os: 'win11-pro' }, 'in', []],
];

// Builds that already have a rendered 360° film in media/video (render others with turntable.html).
const FILMS = new Set(['thoth-studio', 'thoth-pro', 'thoth-max']);
// No "Watch it being built" film (and no film poster in Tech specs) for builds that have none rendered yet, or whose
// film shows an earlier build (the old compact Bastet I) — 2026-12-02, after the series price bands
const FILMLESS = new Set(['osiris-storm', 'osiris-onyx', 'anubis-ember', 'bastet-1', 'bastet-2']);   // + every model a tier moved into (f.from)
const pcProducts = PC_BUILDS.map(([id, s, name, build, stock, tags]) => {
  const S = SERIES[s], P = k => part(k, build[k]), H = SERIES_REP[s] || id;   // a gaming series' own case photos
  return {
    id, sku: `SKH-${id.toUpperCase()}`, cat: S.cat, series: s, brand: BRAND.name, name, price: priceOf(build),
    stock, tags, build, hs: '8471.41', weight: P('case').id === 'canopic-itx' ? '7.5 kg' : '17 kg',
    dims: P('case').id === 'canopic-itx' ? '330 × 180 × 260 mm' : '500 × 240 × 460 mm',
    warranty: `${WTY_TXT} parts & labour, extendable to 3 years`,
    short: `${P('gpu').chip} · ${shortCpu(P('cpu'))} · ${P('ram').capacity} GB`,
    specs: houseCase(H, { Processor: fullName(P('cpu')), Graphics: fullName(P('gpu')), Memory: fullName(P('ram')), Storage: fullName(P('storage')),
      Cooling: fullName(P('cooling')), Motherboard: fullName(P('mobo')), Power: fullName(P('psu')),
      Chassis: P('case').brand === 'house' ? P('case').name : fullName(P('case')), 'Operating system': P('os').name }),
    media: { kind: 'pc', ...buildTo3D(build), accent: S.accent, glyph: S.glyph },
    photo: housePhoto(H, buildTo3D(build).finish === 'alabaster' ? 'white' : 'black'),
    // Seamless 360° film rendered from turntable.html (see README → Product videos).
    assembly: FILMLESS.has(id) ? null : buildFilm(id),
    video: FILMS.has(id) ? { src: `media/video/${id}-1080.mp4`, poster: `media/video/${id}.jpg`, master: `media/video/${id}-4k.mp4` } : null,
  };
});

// Gaming lineup: one product per family; tiers (Plus/Pro/Max/Ultra) × colours are variants.
const FAMILY_TAGS = { 'anubis-2': ['best'], 'osiris-3': ['new'], 'amun-classic-3': ['new'], 'osiris-2': ['best'] };
const familyMedia = (f, v) => ({ kind: 'pc', ...buildTo3D(v.build), accent: SERIES[f.series].accent, glyph: SERIES[f.series].glyph });
const filmFor = (id, color) => ({ src: `media/video/${id}-${color}-1080.mp4`, poster: `media/video/${id}-${color}.jpg`, master: `media/video/${id}-${color}-4k.mp4` });
const familyProducts = LINEUP.map(f => {
  const v = f.default, P = k => part(k, v.build[k]);
  const H = f.photo || f.id, nofilm = FILMLESS.has(f.id) || !!f.from || !!f.photo;   // f.photo / f.from: a model tiers moved into, a Radeon model (lineup.js)
  f.variants.forEach(x => { x.media = familyMedia(f, x); x.photo = housePhoto(H, x.color); houseCase(H, x.specs, x.color); });
  return {
    id: f.id, family: f, sku: v.sku, cat: SERIES[f.series].cat, series: f.series, brand: BRAND.name, name: f.name,
    price: Math.min(...f.variants.map(x => x.price)), fromPrice: f.variants.length > 1, stock: 'in', tags: FAMILY_TAGS[f.id] || [],
    build: v.build, tier: v.tier, color: v.color, hs: '8471.41', warranty: `${WTY_TXT} parts & labour, extendable to 3 years`,
    short: `${P('gpu').chip} · ${shortCpu(P('cpu')).replace(/\(F\)/, 'F')} · ${P('ram').capacity} GB`,
    specs: v.specs, media: v.media, photo: v.photo,
    assembly: nofilm ? null : buildFilm(`${f.film || f.id}-${v.color}`),   // films keep their first name (lineup.js CLASSIC)
    video: nofilm ? null : { ...filmFor(f.film || f.id, v.color), colors: Object.fromEntries(f.colors.map(c => [c, filmFor(f.film || f.id, c)])) },
  };
});

// Partner luxury phones (data supplied by the partner; see partner-phones.js for the feed format).
// Each storage step up costs the same on every model (owner, 2026-12-02: "800 USD for each storage go up"):
// LUX.step AED net (2938 = USD 800 at the 3.6725 peg). backend/variants.py reads the same number from the same file.
const LUX_STEP = LUX.step ?? 900;
const luxProducts = LUX.items.map(x => {
  const cols = x.colors?.length ? x.colors : [{ n: x.edition, c1: x.c1, c2: x.c2 }];
  const name = `${x.device} · ${x.edition}`;
  const photos = Object.fromEntries(cols.map(c => [c.n, luxPhoto(x.id, c.n, name)]).filter(([, ph]) => ph));
  return {
    id: x.id, sku: x.sku, cat: 'luxury-phones', brand: LUX.partner, name, edition: x.edition, device: x.device,
    collection: x.collection, for: x.for || [], price: x.price, stock: 'in', tags: x.tags || [], hs: '8517.13', warranty: WTY_TXT,
    short: `${x.collection} · ${x.materials.join(', ')}${x.limited ? ` · ${x.limited} pieces` : ''}`, limited: x.limited, overview: x.text || '', description: x.text || '',
    specs: { Device: x.device, Edition: x.edition, Collection: x.collection, Materials: x.materials.join(', '), ...(x.limited ? { 'Limited to': `${x.limited} pieces` } : {}),
      ...(cols.length > 1 ? { Colours: cols.map(c => c.n).join(' / ') } : {}), Storage: x.storage.join(' / '), Engraving: 'GILTRO and the edition number on the frame' },
    storage: x.storage.map((s, i) => ({ s, add: i * LUX_STEP })), colors: cols.map(c => ({ n: c.n, c1: c.c1, c2: c.c2 })),
    // one SKU per colour and storage; a colour edition's SKU carries its colour code (backend/variants.py reads the same codes)
    variants: cols.flatMap((c, ci) => x.storage.map((s, i) => ({ sku: `${x.sku}${x.codes ? `-${c.code}` : ''}-${s.replace(/\s/g, '')}`, color: c.n, c1: c.c1, c2: c.c2, storage: s, price: x.price + i * LUX_STEP, ci }))),
    media: { kind: 'phone', c1: x.c1, c2: x.c2, lux: x.emblem },
    ...(Object.keys(photos).length ? { photo: photos[cols[0].n] || Object.values(photos)[0], photos } : {}),
  };
});

const serverProducts = [
  { id: 'ptah-r2', sku: 'SKH-PTAH-R2', cat: 'servers', series: 'ptah', brand: BRAND.name, name: 'AK R2 · 2U dual-GPU node', price: null, stock: 'in', tags: [],
    short: '2U · up to 2 GPUs · EPYC 9005', hs: '8471.50', weight: '28 kg', dims: '2U · 870 mm deep', warranty: WTY_TXT,
    specs: { Processor: 'AMD EPYC 9005 series', Graphics: 'Up to 2 × RTX PRO 6000 Blackwell', Memory: 'Up to 1.5 TB DDR5 ECC', 'Form factor': '2U rack' }, media: { kind: 'server', u: 2 }, photo: housePhoto('ptah-r2') },
  { id: 'ptah-r4', sku: 'SKH-PTAH-R4', cat: 'servers', series: 'ptah', brand: BRAND.name, name: 'AK R4 · 4U 8-GPU AI server', price: null, stock: 'in', tags: ['new'],
    short: '4U · up to 8 GPUs · dual socket', hs: '8471.50', weight: '52 kg', dims: '4U · 900 mm deep', warranty: WTY_TXT,
    specs: { Processor: 'Dual AMD EPYC 9005 or Intel Xeon 6', Graphics: 'Up to 8 × RTX PRO 6000 Blackwell', Memory: 'Up to 3 TB DDR5 ECC', 'Form factor': '4U rack' }, media: { kind: 'server', u: 4 }, photo: housePhoto('ptah-r4') },
];

// Components come straight from the configurator part database — one source of truth.
const PART_CAT = { cpu: 'processors', mobo: 'motherboards', ram: 'memory', gpu: 'graphics-cards', storage: 'storage', cooling: 'cooling', psu: 'power-supplies', case: 'cases' };
const PART_MEDIA = {
  cpu: () => ({ kind: 'cpu' }), mobo: () => ({ kind: 'mobo' }), ram: p => ({ kind: 'ram', sticks: Math.min(p.sticks, 4) }),
  gpu: p => ({ kind: 'gpu', length: p.length / 100, slots: p.slots, accent: p.chip.includes('PRO') ? 'ivory' : 'gold' }),
  storage: () => ({ kind: 'ssd' }), cooling: p => p.type === 'aio' ? { kind: 'aio', rad: p.rad } : { kind: 'air', height: p.height / 100 },
  psu: () => ({ kind: 'psu' }), case: p => ({ kind: 'case', finish: p.finish }),
};
const STOCK_CYCLE = ['in'];   // owner, 2026-11-28: every item shows In stock
const componentProducts = Object.entries(PART_CAT).flatMap(([k, c]) => PARTS[k].filter(p => p.src !== 'catalog').map((p, i) => ({
  id: `${k}-${p.id}`, sku: `CMP-${p.id.toUpperCase()}`, cat: c, brand: p.brand === 'house' ? BRAND.name : p.brand, name: p.name,
  price: p.price, was: retail(p.was, k, p.chip || p.name), net: p.net,   // PARTS already carry the shop price
  stock: STOCK_CYCLE[i % STOCK_CYCLE.length], tags: p.tags || [], part: { cat: k, id: p.id }, short: partSpec(k, p),
  hs: cat(c).hs, warranty: WTY_TXT,
  specs: partSpecs(k, p), media: PART_MEDIA[k](p),
})));

function partSpecs(k, p) {
  const s = { Brand: p.brand === 'house' ? BRAND.name : p.brand, Model: p.name };
  if (k === 'cpu') Object.assign(s, { Socket: p.socket, 'Cores / threads': `${p.cores} / ${p.threads}`, 'Max boost': `${p.boost} GHz`, 'Package power': `${p.power} W` });
  if (k === 'mobo') Object.assign(s, { Socket: p.socket, Chipset: p.chipset, 'Form factor': p.form, Memory: `${p.mem} · ${p.slots} slots · up to ${p.maxMem} GB`, 'M.2 slots': p.m2, 'PCIe 5.0 storage': p.gen5 ? 'Yes' : 'No' });
  if (k === 'ram') Object.assign(s, { Type: p.type, Capacity: `${p.capacity} GB`, Modules: p.sticks, Speed: `${p.speed} MT/s` });
  if (k === 'gpu') Object.assign(s, { GPU: p.chip, Memory: `${p.vram} GB`, Length: `${p.length} mm`, Slots: p.slots, 'Board power': `${p.power} W` });
  if (k === 'storage') Object.assign(s, { Capacity: `${p.capacity} TB`, Interface: `PCIe ${p.gen}.0 x4 NVMe`, 'Form factor': 'M.2 2280' });
  if (k === 'cooling') Object.assign(s, p.type === 'aio' ? { Type: 'All-in-one liquid', Radiator: `${p.rad} mm`, Sockets: p.sockets.join(', ') } : { Type: 'Air', Height: `${p.height} mm`, Sockets: p.sockets.join(', ') });
  if (k === 'psu') Object.assign(s, { Wattage: `${p.watt} W`, 'Form factor': p.form, Standard: 'ATX 3.1 / 12V-2×6' });
  if (k === 'case') Object.assign(s, { Motherboards: p.forms.join(', '), 'Max GPU length': `${p.maxGpu} mm`, 'Max air cooler': `${p.maxCooler} mm`, Radiators: p.rads.map(r => `${r} mm`).join(', '), PSU: p.psu.join(', ') });
  return s;
}

// ── Imported catalogue products (data/catalog/components.json) ─────────────────────────────────────────
// Images: a real licensed photo when the feed/media folder has one; otherwise an ORIGINAL illustration — the
// procedural 3D render for parts we can model, or the category placeholder SVG. product.image always holds the
// replaceable image field (drop media/products/<SKU>.webp and re-run the importer to swap it in).
const STEP_OF_KIND = { cpu: 'cpu', mobo: 'mobo', ram: 'ram', gpu: 'gpu', storage: 'storage', cooler: 'cooling', psu: 'psu', case: 'case', fan: 'extras', loop: 'extras', paste: 'extras', accessory: 'extras' };
export const COLOUR_HEX = { Black: ['#2a2a30', '#0b0b0d'], White: ['#f4f3f0', '#c9c7c1'], 'Snow White': ['#fafaf8', '#d6d5d0'], 'Chalk White': ['#efede8', '#c4c0b8'],
  'Matte White': ['#f0efec', '#c8c6c0'], 'Charcoal Black': ['#2b2b2d', '#101011'], Grey: ['#8e9096', '#4f5157'], Jade: ['#9fbfae', '#4d6f5e'] };
const finishOf = c => (/white/i.test(c || '') ? 'alabaster' : 'obsidian');
function importedMedia(p) {
  const a = p.attrs || {};
  // a maker's studio shot on its own dark stage (the AMD processor boxes): shown full-frame, never cut out
  if (p.image?.stage && !p.image.placeholder) return { kind: 'img', src: p.image.src, alt: p.name, stage: true };
  // a maker shot that is a whole scene (a desk, a coloured wall) would be the one boxed card in a row: show the
  // product's illustration instead, so every card is a product standing on the same stage (card_quality.py → "scene")
  if (!p.image?.placeholder && !CUT[p.id]?.scene) { const c = CUT[p.id], k = c?.card || c;
    return { kind: 'img', src: k?.src || p.image.src, alt: p.name, cut: !!c, w: k?.w, h: k?.h, edge: k && k.src === c.src ? c.edge : null,
      dark: c?.lum != null && c.lum < 58 }; }
  if (CUT[p.id]?.scene) {                        // the product's own 3D render, else the category's drawing
    const b = baseMedia(p, a); if (b.kind !== 'img') return withFinish(b, finishOf(p.color || a.color));
    const cm = cat(catOf(p))?.media; if (cm) return { ...cm, alt: p.name };
  }
  const fin = finishOf(p.color || a.color);
  return withFinish(baseMedia(p, a), fin);
}
const withFinish = (m, finish) => (m.kind === 'img' ? m : { ...m, finish, unbranded: true });
function baseMedia(p, a) {
  switch (p.kind) {
    case 'cpu': return { kind: 'cpu' };
    case 'mobo': return { kind: 'mobo' };
    case 'ram': return /SO-DIMM/.test(a.type) ? { kind: 'img', src: p.image.src, placeholder: true } : { kind: 'ram', sticks: Math.min(a.sticks || 2, 4) };
    case 'gpu': return { kind: 'gpu', length: (a.length || 300) / 100, slots: a.slots || 2.5, accent: /PRO|Ada/.test(a.chip) ? 'ivory' : 'gold' };
    case 'storage': return a.interface === 'NVMe' ? { kind: 'ssd' } : { kind: 'img', src: p.image.src, placeholder: true };
    case 'cooler': return a.type === 'aio' ? { kind: 'aio', rad: a.rad || 360 } : { kind: 'air', height: (a.height || 160) / 100 };
    case 'psu': return { kind: 'psu' };
    case 'case': return { kind: 'case' };
    case 'fan': return { kind: 'fan' };
    case 'monitor': return { kind: 'svg', art: 'monitor', accent: /QD-OLED/.test(a.panel) ? 'lapis' : 'gold' };
    case 'laptop': return { kind: 'svg', art: 'laptop', accent: a.type === 'Workstation' ? 'ivory' : 'gold' };
    default: return { kind: 'img', src: p.image.src, placeholder: true };
  }
}
// Pictures managed in the back office replace the automatic cut-outs for that product.
for (const p of CATALOG.products) if (p.images_custom) delete CUT[p.id];
const LANG = (() => { try { return localStorage.getItem('lang') || 'en'; } catch { return 'en'; } })();
const importedAll = CATALOG.products.filter(p => cat(catOf(p))).map(p => {   // unrecognised ("unsorted") rows stay off the site
  const step = STEP_OF_KIND[p.kind], inCfg = p.configurator && p.price != null && step && part(step, p.id);
  return {
    id: p.id, sku: p.sku, mpn: p.mpn, cat: catOf(p), sub: p.sub, kind: p.kind, brand: p.brand, name: p.translations?.[LANG]?.name || p.name,
    price: p.shop_price !== undefined ? p.shop_price : retail(p.price, p.kind, p.attrs?.chip || p.name), was: p.was ?? null, promo: p.promo || null, net: p.price,
    priceStatus: p.price_status, stock: p.stock || 'in', tags: p.tags || [], imported: true, review: p.review || [], stockQty: p.stock_qty ?? null, seo: p.seo || null,
    no: p.number ?? null, model: p.model || '', ...(p.unlisted ? { unlisted: true } : {}),
    size: p.size || null, ship: p.ship || null,   // product size and its shipping box (backend/shipping.py — the courier's numbers)
    part: inCfg ? { cat: step, id: p.id } : null, short: inCfg ? partSpec(step, part(step, p.id)) : Object.values(p.specs).slice(0, 2).join(' · '),
    hs: cat(p.cat)?.hs, warranty: WTY_TXT, description: p.translations?.[LANG]?.description || p.description, title: p.translations?.[LANG]?.name || p.title,
    overview: p.translations?.[LANG]?.overview || p.overview, copy: p.copy, image: p.image, source: p.source, related: p.related || [], accessories: p.accessories || [],
    specs: { Brand: p.brand, SKU: p.sku, ...p.specs },   // no maker part number on the shop (owner, 2026-11-29); still searchable
    filters: p.filters || {}, media: importedMedia(p), illustration: !!p.image?.placeholder || !!CUT[p.id]?.scene,
    familyKey: p.family, color: p.color || p.attrs?.color || null, attrs: p.attrs || {},
    gallery: CUT[p.id]?.gallery || p.gallery || [], maker: p.maker?.status === 'ok' ? p.maker : null,
  };
});
// ── The GILTRO gaming PC range (owner, 2026-11-28 · tools/catalog/pc_range.py → pc-range-data.js) ────────────────────────────────
// Each model stands in its own real case and is shown with that case maker's licensed photo; no case is used twice.
// Black / white are the case's colour editions (swatches on ONE card); AMD / Intel are the "Processor" options on the
// product page. Only each model's first processor is listed in the shop, the others open from its page.
//
// Every gaming PC belongs to one of the four series (owner, 2026-12-02: "any product which doesn't have the name of
// these builds, change its name to match one of these 4, with the same case and the same image … if something is
// duplicated, delete the duplicated build"): a range model
//   1. loses every processor option whose core build (graphics, processor, memory, storage) a series model already
//      sells, or another range model sells for less — duplicates are not listed;
//   2. joins the series whose price band holds its cheapest option (lineup.js SERIES_BAND; options outside the band
//      are not listed), named "<Series> <model>" (Anubis Vireon), in that series' case (SERIES_CASE) and its photos,
//      in black and white. Prices are the live shelf's (range-prices.js), both colours the same. A model left with
//      no option is not listed.
const coreChip = s => (String(s).match(/RTX 50[6-9]0(?: Ti)?|RX 90[67]0(?: XT)?/) || [''])[0];
const coreCpu = s => (String(s).replace(/\(F\)/, 'F').match(/i[579]-\d{5}[A-Z]*|Ultra [579] \d{3}[A-Z]*(?: Plus)?|Ryzen [579] \d{4}X3D2?|Ryzen [579] \d{4}[A-Z]*/) || [''])[0];
const coreTb = s => { const t = String(s), tbs = [...t.matchAll(/(\d+(?:\.\d+)?)\s*TB/gi)].map(x => +x[1]), gbs = tbs.length ? [] : [...t.matchAll(/(\d+)\s*GB/gi)].map(x => +x[1] / 1000);
  return Math.round([...tbs, ...gbs].reduce((a, b) => a + b, 0) * 10) / 10; };
const cpuSlug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'], low = m => Math.min(...m.options.map(o => o.price));
// Old addresses keep working (owner, 2026-12-02: "fix also the URL and everything"): a PC renamed into a series or AK
// takes an address of its new name (pc-anubis-ai-1-…, pc-ak5-ai-plus-…), and every address that left — the Seshat name,
// a duplicate build, an option outside its series' band — opens the PC that sells that build now (MOVED_ID → byId).
const MOVED = [];   // [old model id, processor, { to: the listed model, cpu } | { family: product id } | null]
const MOVED_ID = {};   // old product id → product id
export const movedId = id => MOVED_ID[id];
function rangeIntoSeries(range) {
  const models = range.map(m => ({ ...m, options: m.options.map(o => ({ ...o, price: RANGE_LIVE[m.id]?.[cpuSlug(o.cpu)] ?? o.price })) }));
  const sig = (chip, cpu, ram, tb) => [coreChip(chip), coreCpu(cpu), +ram, tb].join('|');
  const taken = new Map(LINEUP.filter(f => SERIES_BAND[f.series]).flatMap(f => f.variants.map(v =>
    [sig(v.specs.Graphics, v.specs.Processor, (String(v.specs.Memory).match(/^(\d+)\s*GB/i) || [])[1], coreTb(v.specs.Storage)), f.id])));
  const bandOf = incl => Object.entries(SERIES_BAND).find(([, [lo, hi]]) => incl >= lo && incl <= hi)?.[0];
  const keyOf = (m, o) => sig(m.chip, o.cpu, m.ram, coreTb(m.tbs.map(x => `${x}TB`).join(' ')));
  // the series first (its cheapest option not already sold by a series model), and only the options inside that band …
  // each processor option goes to the series whose band holds its price (owner, 2026-12-02: "if any model flies to
  // another model's prices, just shift the names and the main picture"): the series of the cheapest keeps the model's
  // id, another series lists those options as "<Series> <model>" (id <series>-<model>)
  const placed = models.flatMap(m => {
    const own = m.options.filter(o => !taken.has(keyOf(m, o))), groups = new Map();
    for (const o of own) { const s = bandOf(Math.round(o.price * 1.05)); (groups.get(s) || groups.set(s, []).get(s)).push(o); }
    const home = own.length ? bandOf(Math.round(Math.min(...own.map(o => o.price)) * 1.05)) : null;
    return groups.size ? [...groups].map(([s, opts]) => ({ m, s, own: opts, home: s === home })) : [{ m, s: null, own: [], home: true }];
  });
  // … then one range PC per core build: the cheapest of those still listed
  const best = new Map();
  for (const { m, own } of placed) for (const o of own) { const k = keyOf(m, o); if (!best.has(k) || o.price < best.get(k).o.price) best.set(k, { m, o }); }
  const keep = new Set([...best.values()].map(x => x.o)), listed = new Map();   // processor option → the model listing it
  const out = placed.flatMap(({ m, s, own, home }) => {
    const options = own.filter(o => keep.has(o));
    if (!s || !options.length) return [];
    const rep = HOUSE[SERIES_REP[s]]?.photos || {};
    const editions = Object.fromEntries(['Black', 'White'].filter(c => rep[c]).map(c => [c, { series: true, photo: rep[c], name: SERIES_CASE[s][c.toLowerCase()] }]));
    if (!Object.keys(editions).length) return [];
    const x = { ...m, was: m.id, id: home ? m.id : `${s}-${m.id}`, name: `${SERIES[s].name} ${m.name}`, series: s, options, case: { ...m.case, brand: '', name: '', editions }, seriesCase: true };
    for (const o of options) listed.set(o, x);
    return [x];
  });
  // the AI agent gaming PCs (Seshat I–X until 2026-12-02, owner: "rename into the 4") are "<Series> AI I, II …",
  // cheapest first within their series
  // their address keeps the AI model's own number whatever series it is in (pc-ai-6-… was Seshat VI), so a new price band
  // never moves it; the addresses they had for a while (pc-anubis-ai-1-… on 2026-12-02) still open them
  for (const k of SERIES_ORDER) out.filter(m => m.ai && m.series === k).sort((a, b) => low(a) - low(b)).forEach((m, i) => { m.name = `${SERIES[k].name} AI ${ROMAN[i]}`; m.id = `ai-${m.was.replace(/^seshat-/, '')}`; });
  const WAS_AI = { 'anubis-ai-1': 'seshat-1', 'anubis-ai-2': 'seshat-2', 'osiris-ai-1': 'seshat-4', 'bastet-ai-1': 'seshat-8', 'bastet-ai-2': 'seshat-7', 'amun-ai-1': 'seshat-6', 'amun-ai-2': 'seshat-10' };
  for (const [old, src] of Object.entries(WAS_AI)) { const x = out.find(y => y.was === src); if (x) for (const o of x.options) MOVED.push([old, o.cpu, { to: x, cpu: o.cpu }]); }
  // where each processor option's old address leads: itself under its new name; else the series model or range PC that
  // sells the same build; else its own model's listed option
  for (const m of new Set(placed.map(p => p.m))) for (const o of m.options) {
    const x = listed.get(o), k = keyOf(m, o);
    if (x) { if (x.id !== m.id) MOVED.push([m.id, o.cpu, { to: x, cpu: o.cpu }]); continue; }
    const w = best.get(k), wx = w && listed.get(w.o), mine = out.find(y => y.was === m.id || y.id === m.id);
    MOVED.push([m.id, o.cpu, taken.has(k) ? { family: taken.get(k) } : wx ? { to: wx, cpu: w.o.cpu } : mine ? { to: mine, cpu: mine.options[0].cpu } : null]);
  }
  return out;
}
// The Seshat AI workstations joined the AK workstations (owner, 2026-12-02: "merge them with AK and fix their names"),
// first as extra cards ("AK5 AI Plus / Pro / Max", "AK9 AI Plus"): spec sheets with no parts list, so they never opened
// in the configurator and left AK5 with seven cards. Since 2026-12-03 (owner: "20 AKs, 5 each category … fix them on the
// configurator") every family has one real AI build of its own (ak-range.js: ak5-ai … akx-ai), so these are no longer
// listed; every address they had — the Seshat one and the "AK5 AI Plus" one — opens the AI build of their family, by
// platform (Threadripper PRO on WRX90 → AK9, on TRX50 → AK7, a desktop Core / Ryzen → AK5).
function aiIntoAk(models) {
  const famOf = m => (/WRX90/.test(m.board) ? 'ak9' : /TRX50|Threadripper/.test(`${m.board} ${m.options[0].cpu}`) ? 'ak7' : 'ak5');
  const lowLive = m => Math.min(...m.options.map(o => RANGE_LIVE[m.id]?.[cpuSlug(o.cpu)] ?? o.price));   // the order they were named in
  for (const k of Object.keys(AK_SERIES)) models.filter(m => famOf(m) === k).sort((a, b) => lowLive(a) - lowLive(b)).forEach((m, i) => {
    const to = { family: `${k}-ai` }, had = `${k}-ai-${(['Plus', 'Pro', 'Max', 'Ultra'][i] ?? ROMAN[i]).toLowerCase()}`;
    for (const o of m.options) MOVED.push([m.id, o.cpu, to], [had, o.cpu, to]);
  });
  return [];
}
const PC_LINE = new Map();   // model id → every edition (processor × colour), for the finder filters
(() => {
  const cases = new Map(importedAll.filter(p => p.kind === 'case').map(p => [p.id, p]));
  const sl = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const tb = n => (n >= 1 ? `${+n.toFixed(1)} TB` : `${Math.round(n * 1000)} GB`);
  const PLAY = { 6: '4K at ultra settings', 5: '4K at high settings', 4: '1440p at ultra settings', 3: '1440p at high settings', 2: '1080p at ultra settings', 1: '1080p at high settings' };
  const socket = cpu => (/AMD/.test(cpu) ? 'AM5' : /Ultra/.test(cpu) ? 'LGA1851' : 'LGA1700');
  // Seshat (AI agent computers) is built the same way: m.series, m.cat, m.board, m.ai; a case edition is a catalogue
  // case id, or (a case we don't sell) its maker's photos inline
  const SESHAT_USE = { 'gaming-pcs': 'and plays at {play}', workstations: 'and carries 3D, simulation and model fine-tuning work' };
  // range PCs that became Bastet I and II (lineup-data.js rows bastet/1-2, owner 2026-12-02): listed once, as Bastet
  const MOVED_TO_SERIES = new Set(['ignivar', 'zephrael']);
  // the AI agent PCs (Seshat until 2026-12-02): the gaming ones join the four series like the range, the workstations AK
  const PLAN = rangeIntoSeries([...PC_RANGE.filter(x => !MOVED_TO_SERIES.has(x.id)), ...AGENT_RANGE.filter(x => x.cat === 'gaming-pcs')]);
  for (const m of [...PLAN, ...aiIntoAk(AGENT_RANGE.filter(x => x.cat !== 'gaming-pcs'))]) {
    const storage = `${m.tbs.map(tb).join(' + ')} NVMe SSD, PCIe ${m.gen}.0`, cooling = m.cooler || 'CPU cooler matched to the processor';
    const pcCat = m.cat || 'gaming-pcs';
    m.options.forEach((o, oi) => {
      for (const [colour, ed] of Object.entries(m.case.editions)) {
        const cs = typeof ed === 'string' ? cases.get(ed) : ed; if (!cs) continue;
        const psu = o.psu || m.psu, caseName = ed.series ? ed.name : m.akCase ? cs.name.replace(/,.*$/, '') : `${m.case.brand} ${m.case.name}`;   // series: its own case, colour in the name
        const cpuTxt = `${o.cpu}${o.cores ? ` (${o.cores} cores, ${o.threads} threads)` : ''}`, mem = `${m.ram} GB of DDR5${m.speed ? `-${m.speed}` : ''} memory`;
        const built = `One technician builds it in the ${caseName} (${colour.toLowerCase()}), routes every cable by hand and runs a burn-in test before it ships${m.os ? ', with Windows 11 Pro installed and updated' : ''}.`;
        const description = m.ai
          ? `${m.name} is an AI agent computer: the ${cpuTxt} and the ${m.gpu} graphics${m.gpus > 1 ? ' cards' : ' card'} (${m.vram} GB of graphics memory) run large language models and AI agents right on your desk — private, offline and with no per-token fees — ${SESHAT_USE[pcCat].replace('{play}', PLAY[m.rank] || 'high refresh rates')}. ${mem[0].toUpperCase() + mem.slice(1)}, ${storage} and the ${m.board}, cooled by a ${cooling.toLowerCase()}. ${built}`
          : `${m.name} pairs the ${cpuTxt} with a ${m.gpu} graphics card, ${mem} and ${storage}, cooled by a ${cooling.toLowerCase()}. It is made for ${PLAY[m.rank] || 'high-refresh gaming'}. ${built}`;
        const item = {
          id: `pc-${m.id}-${sl(o.cpu)}-${colour.toLowerCase()}`, sku: `SKH-${m.id.toUpperCase()}-${sl(o.cpu).replace(/^(amd|intel)-/, '').toUpperCase()}-${colour[0]}`,
          mpn: null, cat: pcCat, sub: pcCat === 'workstations' ? 'Workstations' : 'Gaming PCs', kind: 'pc', brand: BRAND.name, name: m.name, price: o.price, priceStatus: 'set', stock: 'in',
          tags: [], imported: true, review: [], part: null, hs: cat(pcCat)?.hs, warranty: WTY_TXT, source: m.ai ? 'GILTRO AI agent computers' : 'GILTRO gaming PC range',
          ...(m.series ? { series: m.series } : {}),
          short: [m.gpu.replace(/ \d+ GB$/, '').replace(/^ASUS /, ''), o.cpu.replace(/^(AMD|Intel) /, ''), `${m.ram} GB`].join(' · '),
          description,
          specs: { Processor: `${o.cpu}${o.cores ? ` · ${o.cores} cores / ${o.threads} threads` : ''}`, Graphics: m.gpu, ...(m.gpus > 1 ? { 'Graphics memory': `${m.vram} GB in total` } : {}),
            Memory: `${m.ram} GB DDR5${m.speed ? `-${m.speed}` : ''}`, Storage: storage, ...(m.board ? { Motherboard: m.board } : {}),
            Cooling: cooling, 'Power supply': psu ? `${psu} W${m.psuGrade ? ` 80 PLUS ${m.psuGrade}` : ''}` : 'Sized to the build', Case: ed.series ? caseName : `${caseName} · ${colour}`,
            ...(m.wifi ? { Wireless: 'Wi-Fi + Bluetooth' } : {}), ...(m.os ? { 'Operating system': 'Windows 11 Pro' } : {}),
            ...(m.ai ? { 'Made for': 'Running AI models and agents locally' } : {}),
            Assembly: 'Hand-built, cable-managed and burn-in tested', Warranty: WTY_TXT },
          // the case shown built and lit (pc_photos.py) leads the card and the page; the case's other angles follow
          filters: {}, media: ed.series ? { kind: 'img', src: ed.photo.src, alt: caseName, cut: true, w: ed.photo.w, h: ed.photo.h } : m.akCase ? cs.media : (typeof ed === 'string' && photoMedia(PC_PHOTO[ed], caseName)) || cs.media,   // AK: the same photo as its family
          illustration: false, image: ed.series ? ed.photo.src : cs.image,
          gallery: ed.series ? ed.photo.gallery : m.akCase ? cs.gallery : typeof ed === 'string' && PC_PHOTO[ed] ? [PC_PHOTO[ed].src, ...(cs.gallery || []).filter(g => g !== PC_PHOTO[ed].src)] : cs.gallery, maker: null,
          familyKey: `range:${m.id}:${sl(o.cpu)}`, color: colour, unlisted: oi > 0,
          attrs: { line: m.id, cpu: o.cpu, chip: o.cpu, socket: socket(o.cpu), color: colour, gpuChip: m.chip, cpuBrand: o.brand, cores: o.cores, cooler: cooling, form: m.case.atx ? 'ATX' : 'mATX' },
        };
        importedAll.push(item);
        (PC_LINE.get(m.id) || PC_LINE.set(m.id, []).get(m.id)).push(item);
      }
    });
  }
  const idOf = (x, cpu, c) => { const cs = Object.keys(x.case.editions).map(k => k.toLowerCase()); return `pc-${x.id}-${sl(cpu)}-${cs.includes(c) ? c : cs[0]}`; };
  for (const [old, cpu, t] of MOVED) if (t) for (const c of ['black', 'white']) MOVED_ID[`pc-${old}-${sl(cpu)}-${c}`] = t.family || idOf(t.to, t.cpu, c);
  Object.assign(MOVED_ID, LINEUP_MOVED);   // a model all of whose tiers moved to another series (lineup.js)
})();
// Colour editions of the same model become ONE product with colour swatches (cv = colour variants).
// Two ways to find them: the importer's family key, and colour twins — same maker, same name and the same core specs
// once the colour words are taken out ("GIGABYTE … EAGLE OC ICE" = the white "… EAGLE OC"; ASUS "WHT"; Kingston
// "Renegade Silver / White"). The shop lists the model once and the card's swatches switch it in place (ui.js);
// every edition keeps its own SKU, price, stock and builder entry. One swatch per colour: a second product in a colour
// the model already shows stays a card of its own.
const VARIANT_HOME = new Map();
const SWITCH_WORDS = /\b(\w+)[\s-]+(switch(?:es)?|linear|tactile|clicky)\b/gi;   // "Red switch" names a keyboard switch, not a colour
const TWIN_WORDS = /\b(black|white|snow|chalk|matte|charcoal|ice|wht|blk|silver|grey|gray|pink|jade|graphite|titanium|edition)\b/gi;
const NAME_COLOUR = /\b(white|ice|snow|wht|silver|pink|grey|gray|jade|graphite|titanium)\b/i;
const TWIN_CORE = ['chip', 'vram', 'capacity', 'speed', 'cl', 'sticks', 'type', 'rgb', 'watt', 'efficiency', 'rad', 'size', 'qty', 'socket', 'chipset', 'connect', 'switches', 'layout', 'interface', 'gen'];
// words some editions carry and their twin doesn't ("A21 CASE/BLK Mini Tower Black" = "A21 CASE/WHT White"; ROG Astral GAMING = WHITE)
const TWIN_FILLER = /\b((mini|micro|midi?|full|super)[\s-]?tower|tower|case|chassis|gaming|computer|pc)\b/gi;
const twinKey = p => [p.kind, p.brand, String(p.name).replace(TWIN_FILLER, ' ').replace(SWITCH_WORDS, 'sw-$1').replace(TWIN_WORDS, ' ').replace(/[(),/+|"-]/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase(),
  ...TWIN_CORE.map(k => p.attrs?.[k] ?? '')].join('|');
// the colour a buyer sees: the name says it when the feed doesn't ("Renegade Silver" is filed as Black)
const swatchColour = p => {
  const m = String(p.name).replace(SWITCH_WORDS, ' ').match(NAME_COLOUR), named = m && ({ ice: 'White', wht: 'White', snow: 'White', gray: 'Grey' }[m[1].toLowerCase()] || m[1][0].toUpperCase() + m[1].slice(1).toLowerCase());
  return named && !new RegExp(named, 'i').test(p.color || '') ? named : p.color || named || 'Black';
};
const HEX_RULES = [[/white|snow|chalk|ivory|frost|porcelain/i, ['#f4f3f0', '#c9c7c1']], [/silver|alumin|titanium|platinum/i, ['#e6e8eb', '#9b9fa6']],
  [/grey|gray|graphite|gunmetal|space/i, ['#8e9096', '#4f5157']], [/pink|rose/i, ['#f4c6d4', '#c97c93']], [/red|crimson|scarlet/i, ['#e0545a', '#8f1f26']],
  [/navy|blue|cobalt/i, ['#5a86d6', '#1f3a78']], [/jade|green|sage|mint|olive/i, ['#9fbfae', '#4d6f5e']], [/purple|lavender|violet|lilac/i, ['#b49ad8', '#5d3f8c']],
  [/gold|champagne/i, ['#ead29a', '#a4803f']], [/bronze|copper/i, ['#d39a6a', '#7c4a25']], [/brown|walnut|wood|oak|mocha/i, ['#a77b58', '#4f3421']],
  [/beige|sand|cream|tan/i, ['#eadfc8', '#b9a888']], [/orange/i, ['#f2a35c', '#b25a1c']], [/yellow/i, ['#f5dc6b', '#b29621']], [/multi/i, ['#b7f34a', '#5a86d6']]];
export const colourHex = c => COLOUR_HEX[c] || HEX_RULES.find(([rx]) => rx.test(c || ''))?.[1] || COLOUR_HEX.Black;
const importedProducts = (() => {
  const parent = new Map(importedAll.map(p => [p.id, p.id])), seen = new Map();
  const find = id => { while (parent.get(id) !== id) id = parent.get(id); return id; };
  for (const p of importedAll) for (const k of [p.familyKey && `f:${p.familyKey}`, `t:${twinKey(p)}`]) {
    if (!k) continue; if (seen.has(k)) parent.set(find(p.id), find(seen.get(k))); else seen.set(k, p.id);
  }
  const groups = new Map();
  for (const p of importedAll) { const r = find(p.id); (groups.get(r) || groups.set(r, []).get(r)).push(p); }
  const order = c => (/^black|charcoal/i.test(c || '') ? 0 : /white|snow|chalk/i.test(c || '') ? 1 : 2);
  const out = [];
  for (const all of groups.values()) {
    const list = [], byColour = new Map();
    // one edition per colour: the one with a price, then the lower price
    for (const v of [...all].sort((a, b) => (a.price == null) - (b.price == null) || (a.price ?? 0) - (b.price ?? 0))) {
      const c = swatchColour(v); if (byColour.has(c)) { out.push(v); continue; } byColour.set(c, v); list.push(v);
    }
    list.sort((a, b) => order(swatchColour(a)) - order(swatchColour(b)) || swatchColour(a).localeCompare(swatchColour(b)));
    const head = list[0];
    if (list.length === 1) { out.push(head); continue; }
    const lo = Math.min(...list.map(v => v.price ?? Infinity));
    const fam = { ...head, color: swatchColour(head), cv: list.map(v => ({ ...v, color: swatchColour(v), hex: colourHex(swatchColour(v)), gallery: CUT[v.id]?.gallery || v.gallery })),
      price: lo === Infinity ? null : lo, fromPrice: new Set(list.map(v => v.price)).size > 1 };
    list.forEach(v => VARIANT_HOME.set(v.id, fam));
    out.push(fam);
  }
  return out;
})();

// ── Model families with spec options ────────────────────────────────────────────────────────────────────
// One model line (e.g. "ASUS TUF Gaming" graphics cards, "Kingston FURY Beast" memory, "Samsung 990 PRO") often
// comes in many specs. The product page shows them as option groups — "Select chipset / capacity / wattage…" — each
// option with its price; combinations that don't exist are greyed and jump to the nearest real product.
// The line is the product name minus every spec word (chip, chipset, capacity, wattage, size, colour, part codes);
// option values come from the structured attributes the importer stores.
const naturalCmp = (a, b) => String(a).localeCompare(String(b), 'en', { numeric: true });
const COLOUR_WORD = /^(black|white|ice|snow|wht|blk|grey|gray|silver|pink|jade|charcoal|matte|chalk|edition)$/i;
const DIGIT = /\d/;
const GENERIC_WORD = /^(of|the|for|and|with|to|in|by|new|series|kit)$/i;
const VERSION_WORD = /^(V\d+|EVO|BTF|SFF|LP|MKII|X3D|AI|TOP|MAX|SLIM|DUO|II|III|IV|PLUS|PRO|ELITE|HERO|EXTREME|APEX)$/i;
// Kingston FURY codes: KF560C36BBEAK2-32 (some data sheets write …K2/32) → after line+colour letters, "E" = AMD EXPO, none = Intel XMP
const ramProfile = p => { if (/EXPO/i.test(p.name)) return 'AMD EXPO'; if (/XMP/i.test(p.name)) return 'Intel XMP';
  const m = String(p.mpn || '').match(/^KF\d{3}C\d{2}([A-Z]+?)(?:K\d)?(?:[-/]|$)/i); return m ? (m[1].slice(2).toUpperCase().includes('E') ? 'AMD EXPO' : 'Intel XMP') : null; };
const LINE = {
  gpu: { stop: /^(geforce|radeon|nvidia|amd|rtx|gtx|rx|arc|ti|super|xt|xtx|gre|oc|graphics|card|gddr\w*|gb|g|pci|express|gen|lhr|with|and|v\d)$/i, num: () => false },
  mobo: { stop: /^(amd|intel|socket|lga|atx|micro|matx|mini|itx|e|eatx|extended|motherboard|wifi\w*|wi|fi|ax|bt|bluetooth|ddr\w*|d4|d5|csm|a|i|m|p)$/i, num: () => false },
  ram: { stop: /^(memory|module|modules|kit|ddr\w*|gb|x|mt|s|mhz|rgb|argb|expo|xmp|cl\w*|desktop|dimm|udimm|so|technology|intel|amd|cas|latency|black|white)$/i, num: () => false },
  hdd: { pre: [/\b\d+(\.\d+)?\s?(TB|GB)\b/gi], stop: /^(hard|drive|disk|hdd|nas|enterprise|surveillance|gaming|internal|sata)$/i, num: () => true },
  storage: { pre: [/\b\d+(\.\d+)?\s?(TB|GB)\b/gi, /\bPCI\s?Express\s?\d\.\d\b/gi, /\bPCIe\s?\d(\.\d)?\b/gi, /\bM\.2\b/gi, /\b2\.5"?/g, /\b\d\.\d\b/g],
    stop: /^(ssd|internal|nvme|pci|pcie|express|v|nand|mlc|tlc|qlc|3d|sata|iii|serial|ata|solid|state|drive|heatsink|with|2280|m)$/i, num: () => true },
  psu: { pre: [/\b\d{3,4}\s?W\b/gi, /\b20\+4\s?pin\b/gi, /\b80\s?PLUS\b/gi, /\bATX\s?3\.\d\b/gi],
    stop: /^(power|supply|unit|pin|atx|modular|fully|semi|gold|platinum|bronze|titanium|silver|psu|pcie\d?|gaming|w)$/i, num: t => /^\d{1,2}$/.test(t) },
  case: { stop: /^(midi|mid|full|mini|tower|pc|case|computer|chassis|tempered|glass|atx|micro|matx|itx|e)$/i, num: () => true },
  cooler: { pre: [/\b\d{3}\s?mm\b/gi], stop: /^(all|in|one|liquid|cooler|cooling|processor|cpu|aio|air|argb|rgb|lcd|mm|radiator|kit|fan|for)$/i, num: t => !/^\d{3}$/.test(t) && !/mm$/i.test(t) },
  fan: { pre: [/\b\d\s?-?\s?pack\b/gi, /\b\d{2,3}\s?mm\b/gi], stop: /^(fan|fans|pwm|case|argb|rgb|pack|single|triple|mm|computer)$/i, num: t => /^\d$/.test(t) },
  monitor: { stop: /^(gaming|monitor|display|inch|hz|oled|qd|ips|va|uhd|qhd|fhd|4k|curved|flat|led)$/i, num: () => false },
  mouse: { stop: /^(mouse|mice|gaming|wireless|wired|bluetooth|rf|usb|type|a|c|optical|dpi|right|left|hand|ambidextrous|lightweight|ergonomic|black|white|ice)$/i, num: () => false },
  keyboard: { stop: /^(keyboard|gaming|mechanical|wireless|wired|bluetooth|rf|usb|qwerty|us|uk|international|english|arabic|rgb|led|tkl|full|size|switch|switches|red|brown|blue|linear|tactile|black|white|pbt)$/i, num: () => false },
  combo: { stop: /^(keyboard|mouse|combo|set|desktop|included|wireless|wired|bluetooth|rf|usb|qwerty|us|uk|international|english|arabic|black|white)$/i, num: () => false },
  chair: { stop: /^(gaming|chair|video|game|office|computer|seat|padded|black|white|orange|grey|gray|blue|red|pink|green)$/i, num: () => false },
  headset: { stop: /^(gaming|headset|headphones|wireless|wired|bluetooth|usb|surround|sound|with|mic|microphone|black|white|for|pc|ps5|xbox|switch|and)$/i, num: () => false },
  laptop: { stop: /^(gaming|laptop|notebook|rtx|geforce|intel|amd|core|ultra|ryzen|ai|gb|tb|ssd|oled|hz|with|and|edition)$/i, num: () => false },
};
function lineOf(p) {
  const a = p.attrs || {};
  if (p.kind === 'pc') return a.line || null;                              // a range model: its processors and colours
  if (p.kind === 'cpu') return a.socket || null;                          // Intel LGA1700 · Intel LGA1851 · AMD AM5 …
  const rule = LINE[p.kind]; if (!rule) return null;
  let s = String(p.name || '').replace(new RegExp(`^${p.brand.replace(/[.*+?^${}()|[\]\\!]/g, '\\$&')}\\s+(technology\\s+)?`, 'i'), '');
  for (const rx of rule.pre || []) s = s.replace(rx, ' ');
  const words = s.split(',')[0].replace(/[()/+|"]/g, ' ').replace(/-/g, ' ').split(/\s+/).filter(Boolean)
    .filter(w => !rule.stop.test(w) && !COLOUR_WORD.test(w) && !GENERIC_WORD.test(w) && (!DIGIT.test(w) || rule.num(w)) && !/^[^\w]+$/.test(w));
  // word order varies between sources ("FURY Beast 32GB…" vs "FURY 32GB … Beast"), so the key is the sorted word set
  const line = [...new Set(words.map(w => w.toUpperCase()))].sort().join(' ');
  return line.length >= 2 ? line : null;
}
const capLabel = n => (n == null ? null : n >= 1 ? `${+n.toFixed(2)} TB` : `${Math.round(n * 1000)} GB`);
const CPU_SERIES = /Core Ultra [3579]|Core i[3579]|Ryzen Threadripper(?: PRO)?|Threadripper(?: PRO)?|Ryzen [3579]/i;
const cpuParts = p => { const m = String(p.name).match(/(Core Ultra [3579]|Core i[3579]|Ryzen Threadripper(?: PRO)?|Threadripper(?: PRO)?|Ryzen [3579])[\s-]+(\d{3,5})([A-Z0-9]*)/i);
  return m ? { series: m[1].replace(/^Ryzen Threadripper/i, 'Threadripper'), model: m[2], suffix: m[3] || 'Standard' } : {}; };
// a product with no recorded colour is named for it when it isn't black ("… White", "ICE")
const colourOf = p => (p.color && !/^multi/i.test(p.color) ? p.color : /\bwhite\b|\bice\b|\bwht\b/i.test(p.name) ? 'White' : p.color ? 'Multi-colour' : 'Black');
const OPT_DIMS = {
  // one family per processor number (owner, 2026-11-28: "i7 14700K, KF, KS … all the same family"): the suffix is an
  // option; 3D V-Cache (X3D) is a different chip, so it is its own family
  cpu: [['series', 'Series', p => cpuParts(p).series], ['model', 'Generation', p => cpuParts(p).model], ['cache', 'Cache', p => (/X3D/i.test(cpuParts(p).suffix || '') ? '3D V-Cache' : 'Standard')], ['suffix', 'Suffix', p => cpuParts(p).suffix],
    ['pack', 'Variant', p => (/^BX|WOF$|BOX$/i.test(p.mpn || '') ? 'Box' : /^CM|MPK$|TRAY/i.test(p.mpn || '') ? 'Tray' : null)]],
  mobo: [['socket', 'Platform', p => (p.attrs.socket ? `${/^AM|sTR/i.test(p.attrs.socket) ? 'AMD' : 'Intel'} ${p.attrs.socket}` : null)], ['chipset', 'Chipset', p => p.attrs.chipset], ['form', 'Form factor', p => p.attrs.form], ['mem', 'Memory', p => p.attrs.mem],
    ['wifi', 'Wi-Fi', p => (p.attrs.wifi == null ? null : p.attrs.wifi ? 'Wi-Fi' : 'No Wi-Fi')], ['colour', 'Colour', colourOf]],
  gpu: [['chip', 'GPU', p => p.attrs.chip], ['vram', 'Memory', p => (p.attrs.vram ? `${p.attrs.vram} GB` : null)],
    ['oc', 'Edition', p => (/\bOC\b|-O\d+G/i.test(p.name) ? 'OC' : 'Standard')], ['colour', 'Colour', colourOf]],
  ram: [['type', 'Type', p => p.attrs.type], ['cap', 'Capacity', p => (p.attrs.capacity ? `${p.attrs.capacity} GB${p.attrs.sticks > 1 ? ` (${p.attrs.sticks} × ${p.attrs.capacity / p.attrs.sticks})` : ''}` : null)],
    ['speed', 'Speed', p => (p.attrs.speed ? `${p.attrs.speed} MT/s` : null)], ['cl', 'Latency', p => (p.attrs.cl ? `CL${p.attrs.cl}` : null)],
    ['profile', 'Profile', ramProfile], ['rgb', 'Lighting', p => (p.attrs.rgb ? 'RGB' : 'No RGB')], ['colour', 'Colour', colourOf]],
  hdd: [['cap', 'Capacity', p => (p.attrs.capacity ? `${p.attrs.capacity} TB` : null)]],
  storage: [['cap', 'Capacity', p => capLabel(p.attrs.capacity)], ['hs', 'Heatsink', p => (/heatsink/i.test(p.name) ? 'With heatsink' : 'Standard')],
    ['iface', 'Interface', p => p.attrs.interface]],
  psu: [['watt', 'Wattage', p => (p.attrs.watt ? `${p.attrs.watt} W` : null)], ['eff', 'Efficiency', p => p.attrs.efficiency], ['colour', 'Colour', colourOf]],
  case: [['colour', 'Colour', colourOf]],
  cooler: [['size', 'Size', p => (p.attrs.rad ? `${p.attrs.rad} mm` : p.attrs.type === 'air' ? 'Air' : null)], ['lcd', 'Display', p => (/\bLCD\b|EXTREME/i.test(p.name) ? 'LCD' : 'Standard')],
    ['light', 'Lighting', p => (/\bA?RGB\b/i.test(p.name) ? 'ARGB' : 'None')], ['colour', 'Colour', colourOf]],
  fan: [['size', 'Size', p => (p.attrs.size ? `${p.attrs.size} mm` : null)], ['qty', 'Pack', p => (p.attrs.qty ? `${p.attrs.qty}-pack` : null)],
    ['light', 'Lighting', p => (p.attrs.rgb ? 'ARGB' : 'None')], ['colour', 'Colour', colourOf]],
  mouse: [['connect', 'Connection', p => p.attrs.connect], ['colour', 'Colour', colourOf]],
  keyboard: [['connect', 'Connection', p => p.attrs.connect], ['form', 'Form factor', p => p.attrs.form], ['switches', 'Switches', p => p.attrs.switches], ['colour', 'Colour', colourOf]],
  combo: [['connect', 'Connection', p => p.attrs.connect], ['colour', 'Colour', colourOf]],
  chair: [['colour', 'Colour', colourOf]],
  pc: [['cpu', 'Processor', p => p.attrs.cpu], ['colour', 'Colour', colourOf]],
  headset: [['connect', 'Connection', p => p.attrs.connect], ['colour', 'Colour', colourOf]],
  monitor: [['size', 'Size', p => (p.attrs.size ? `${p.attrs.size}"` : null)], ['res', 'Resolution', p => p.attrs.resolution], ['hz', 'Refresh', p => (p.attrs.refresh ? `${p.attrs.refresh} Hz` : null)], ['panel', 'Panel', p => p.attrs.panel], ['colour', 'Colour', colourOf]],
  laptop: [['gpu', 'Graphics', p => p.attrs.gpu], ['cpu', 'Processor', p => p.attrs.cpu], ['ram', 'Memory', p => (p.attrs.ram ? `${p.attrs.ram} GB` : null)],
    ['ssd', 'Storage', p => capLabel(p.attrs.ssd)], ['screen', 'Screen', p => (p.attrs.screen ? `${p.attrs.screen}"` : null)]],
};
// The options only ever offer versions of the SAME model (owner, 2026-11-27): on an RTX 4060 Ti page "Select GPU" shows
// 4060 Ti cards only, never a 5060 Ti; a Ryzen 7 9800X3D offers its Box / Tray, a B850 board other B850 boards, DDR5
// memory other DDR5 kits. These dimensions name the model itself, so they split a line into separate families.
// Other chips of the same line are one click away in the benchmark (power.js), which opens them through LINE_OF.
const IDENTITY = { gpu: ['chip'], cpu: ['series', 'model', 'cache'], mobo: ['socket', 'chipset'], ram: ['type'] };
const OPT_FAMILY = new Map();   // edition id → { dims: [{ key, label, values }], members: [{ id, vals, price, media, color }] }
const LINE_OF = new Map();      // edition id → "kind|brand|line": the maker's model line across chips, speeds and sizes
(() => {
  const groups = new Map();
  for (const p of importedAll) {
    const line = OPT_DIMS[p.kind] && lineOf(p); if (!line) continue;
    LINE_OF.set(p.id, `${p.kind}|${p.brand}|${line}`);
    const ident = (IDENTITY[p.kind] || []).map(key => OPT_DIMS[p.kind].find(d => d[0] === key)?.[2](p) ?? '').join('|');
    const k = `${p.kind}|${p.brand}|${line}|${ident}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p);
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const kind = list[0].kind;
    let members = list.map(p => ({ id: p.id, price: p.price, cat: p.cat, media: p.media, color: p.color, name: p.name, mpn: p.mpn,
      vals: Object.fromEntries(OPT_DIMS[kind].map(([key, , fn]) => [key, fn(p) ?? null])) }));
    let dims = OPT_DIMS[kind].map(([key, label]) => ({ key, label })).filter(d => new Set(members.map(m => m.vals[d.key])).size > 1);
    if (!dims.length) continue;
    // products the options can't tell apart (a V2, EVO or BTF revision…) get a short "Version" option; only products
    // that are identical even then show their model number, so a family never turns into a wall of part codes
    const sig = m => dims.map(d => m.vals[d.key]).join('|');
    const clashes = () => { const c = new Map(); members.forEach(m => c.set(sig(m), (c.get(sig(m)) || 0) + 1)); return c; };
    // graphics cards never show it (owner, 2026-11-27): options that tie land on the best-priced card instead
    if (kind !== 'gpu' && [...clashes().values()].some(n => n > 1)) {
      const sets = members.map(m => new Set(String(m.name).toUpperCase().replace(/[(),/+|"-]/g, ' ').split(/\s+/).filter(w => VERSION_WORD.test(w))));
      const common = [...sets[0]].filter(w => sets.every(s => s.has(w)));
      members.forEach((m, i) => (m.vals.ver = [...sets[i]].filter(w => !common.includes(w)).sort().join(' ') || 'Standard'));
      dims.push({ key: 'ver', label: 'Version' });
      const c = clashes();
      members.forEach(m => { if (c.get(sig(m)) > 1) m.vals.ver = `${m.vals.ver === 'Standard' ? '' : `${m.vals.ver} · `}${m.mpn || m.id}`; });
    }
    dims = dims.map(d => ({ ...d, values: [...new Set(members.map(m => m.vals[d.key] ?? 'N/A'))].sort(naturalCmp) }));
    members.forEach(m => dims.forEach(d => { m.vals[d.key] ??= 'N/A'; }));
    const fam = { kind, dims, members };
    members.forEach(m => OPT_FAMILY.set(m.id, fam));
  }
})();
export const optionsFor = id => OPT_FAMILY.get(id) || null;
export const lineOfId = id => LINE_OF.get(id) || null;
// best product for "dimension = value", keeping as many of the current choices as possible (exact when it exists)
export function optionPick(fam, currentId, key, value) {
  const cur = fam.members.find(m => m.id === currentId); if (!cur) return null;
  const others = fam.dims.filter(d => d.key !== key);
  let best = null, bestScore = -1;
  for (const m of fam.members) {
    if (m.vals[key] !== value) continue;
    const score = others.reduce((n, d) => n + (m.vals[d.key] === cur.vals[d.key] ? 1 : 0), 0);
    if (score > bestScore || (score === bestScore && (m.price ?? Infinity) < (best.price ?? Infinity))) { best = m; bestScore = score; }
  }
  return best && { member: best, exact: bestScore === others.length };
}

// The hand-drawn peripherals and accessories that stood here (Wooting 80HE, Razer BlackWidow V4 Pro 75% and Viper V3
// Pro, Logitech PRO X SUPERLIGHT 2 and PRO X 2, SteelSeries Arctis Nova Pro, the Hieroglyph desk mat and the engraved
// glyph pump plate) had no real photo and were deleted for good (owner, 2026-11-29: "delete any product no photos").
// The catalogue's own keyboards, mice and headsets, all with photos, take their place.

// Phones: one product, many SKUs (colour × storage) — the pattern that scales a catalog to thousands of SKUs.
function phone(id, brand, name, price, colors, storage, specs, extra = {}) {
  const variants = colors.flatMap(([cn, c1, c2], ci) => storage.map(([s, add]) => ({
    sku: `${brand.slice(0, 3).toUpperCase()}-${id.toUpperCase()}-${cn.replace(/[^A-Z]/gi, '').slice(0, 4).toUpperCase()}-${s.replace(/\s/g, '')}`,
    color: cn, c1, c2, storage: s, price: price + add, ci,
  })));
  return {
    id, sku: variants[0].sku, cat: 'smartphones', brand, name, price, stock: 'in', tags: [], hs: '8517.13', warranty: WTY_TXT,
    short: `${storage[0][0]}–${storage.at(-1)[0]} · ${colors.length} colours`,
    colors: colors.map(([n, c1, c2]) => ({ n, c1, c2 })), storage: storage.map(([s, add]) => ({ s, add })), variants,
    specs: { Brand: brand, Model: name, ...specs }, media: { kind: 'phone', c1: colors[0][1], c2: colors[0][2] }, ...extra,
  };
}
const PRO = [['Cosmic Orange', '#e0763a', '#8f3c14'], ['Deep Blue', '#46577c', '#1a2236'], ['Silver', '#ececee', '#a9abb1']];
const phoneProducts = [
  phone('iphone-17-pro-max', 'Apple', 'iPhone 17 Pro Max', 4849, PRO, [['256 GB', 0], ['512 GB', 950], ['1 TB', 1900], ['2 TB', 3800]], { Display: '6.9" Super Retina XDR, ProMotion', Chip: 'A19 Pro', Camera: '48 MP triple Fusion system' }, { tags: ['new', 'best'] }),
  phone('iphone-17-pro', 'Apple', 'iPhone 17 Pro', 4379, PRO, [['256 GB', 0], ['512 GB', 950], ['1 TB', 1900]], { Display: '6.3" Super Retina XDR, ProMotion', Chip: 'A19 Pro', Camera: '48 MP triple Fusion system' }, { tags: ['new'] }),
  phone('iphone-air', 'Apple', 'iPhone Air', 4189, [['Space Black', '#2c2c2f', '#0f0f10'], ['Cloud White', '#f3f2ee', '#c9c7c1'], ['Light Gold', '#efe1c3', '#c4ac80'], ['Sky Blue', '#d3e3f1', '#94aec6']], [['256 GB', 0], ['512 GB', 950], ['1 TB', 1900]], { Display: '6.5" Super Retina XDR, ProMotion', Chip: 'A19 Pro', Camera: '48 MP Fusion' }),
  phone('iphone-17', 'Apple', 'iPhone 17', 3189, [['Lavender', '#dccfe8', '#a08bb8'], ['Sage', '#cad4bb', '#8b9a79'], ['Mist Blue', '#c7d6e6', '#8aa1bb'], ['Black', '#2a2a2c', '#0c0c0d']], [['256 GB', 0], ['512 GB', 950]], { Display: '6.3" Super Retina XDR, ProMotion', Chip: 'A19', Camera: '48 MP dual Fusion' }),
  phone('galaxy-s25-ultra', 'Samsung', 'Galaxy S25 Ultra', 4569, [['Titanium Silverblue', '#adbccb', '#677a8e'], ['Titanium Black', '#2e2f31', '#0f0f10'], ['Titanium Gray', '#93918e', '#5a5957'], ['Titanium Whitesilver', '#e7e6e3', '#b5b3ae']], [['256 GB', 0], ['512 GB', 500], ['1 TB', 1500]], { Display: '6.9" QHD+ Dynamic AMOLED 2X', Chip: 'Snapdragon 8 Elite for Galaxy', Camera: '200 MP wide · S Pen' }, { was: 4999, tags: ['offer'] }),
  phone('galaxy-z-fold7', 'Samsung', 'Galaxy Z Fold7', 6849, [['Blue Shadow', '#43506b', '#1d2433'], ['Silver Shadow', '#cdced1', '#8a8b90'], ['Jetblack', '#1f1f21', '#09090a']], [['256 GB', 0], ['512 GB', 500], ['1 TB', 1500]], { Display: '8.0" main / 6.5" cover', Chip: 'Snapdragon 8 Elite for Galaxy', Camera: '200 MP wide' }, { tags: ['new'] }),
  phone('galaxy-z-flip7', 'Samsung', 'Galaxy Z Flip7', 3999, [['Blue Shadow', '#43506b', '#1d2433'], ['Jetblack', '#1f1f21', '#09090a'], ['Coralred', '#e2654f', '#a13b2b']], [['256 GB', 0], ['512 GB', 500]], { Display: '6.9" main / 4.1" FlexWindow', Chip: 'Exynos 2500', Camera: '50 MP dual' }),
  phone('pixel-10-pro', 'Google', 'Pixel 10 Pro', 3799, [['Obsidian', '#2b2c2e', '#101112'], ['Porcelain', '#ede7dd', '#c2baab'], ['Moonstone', '#929ca7', '#5b646f'], ['Jade', '#cbdfd2', '#8eaa97']], [['128 GB', 0], ['256 GB', 400], ['512 GB', 1200]], { Display: '6.3" Super Actua LTPO', Chip: 'Google Tensor G5', Camera: '50 MP triple · 5× telephoto' }),
  phone('rog-phone-9-pro', 'ASUS', 'ROG Phone 9 Pro', 4299, [['Phantom Black', '#1d1d20', '#060607']], [['512 GB', 0], ['1 TB', 800]], { Display: '6.78" 185 Hz AMOLED', Chip: 'Snapdragon 8 Elite', Feature: 'AirTrigger shoulder buttons' }),
];

// Memory: one card per kit (owner, 2026-11-28: "check the RAM, if anything is repeated delete it"). The same kit is sold
// as RGB / non-RGB and Intel XMP / AMD EXPO editions, and some arrive twice from the feed; the shop lists ONE card per
// brand · line · type · capacity · modules · speed · latency (a real photo first, then the most colours, then the lower
// price). The others stay reachable as the Lighting / Profile / Colour options on that card's page, so nothing a customer can buy disappears.
{
  const hasPhoto = p => (p.illustration || p.media?.placeholder || p.media?.kind !== 'img' ? 1 : 0);
  const best = new Map();
  for (const p of importedProducts) {
    if (p.kind !== 'ram' || p.unlisted) continue;
    const a = p.attrs || {}, k = [p.brand, lineOf(p), a.type, a.capacity, a.sticks, a.speed, a.cl].join('|');
    const cur = best.get(k);
    if (!cur) { best.set(k, p); continue; }
    const better = hasPhoto(p) - hasPhoto(cur) || (cur.cv?.length || 1) - (p.cv?.length || 1) || (p.price ?? Infinity) - (cur.price ?? Infinity);
    if (better < 0) { cur.unlisted = true; best.set(k, p); } else p.unlisted = true;
  }
}
// the PC builder's own sample memory kits repeat real catalogue kits (and have no photo): builder only, not in the shop
const builderOnly = p => p.part?.cat === 'ram';
// The PC builder's own parts (parts.js) are no longer listed as shop products: those 78 listings had no real photo and
// were deleted for good (owner, 2026-11-29: "delete any product no photos"). The parts stay in the builder, so the
// house PCs, the range and saved builds keep working; the shop sells the catalogue's own parts, all with photos.
// ── GILTRO AK R servers (owner, 2026-11-29; tools/catalog/ak_servers.py → ak-servers-data.js) ────────────────────
// Each is a server-configurator build: its price is that build's (parts at the owner's price rules + assembly), or null
// when a part is sold by quotation — then the server is "Price on request" and ships from outside the UAE. A maker's own
// system keeps the maker's name and brand (ASUS, Supermicro); the ASUS ones show ASUS's photos (house-photos.json).
const SRV_BRAND = { asus: 'ASUS', hgx: 'Supermicro', gigabyte: 'GIGABYTE', vera: 'Supermicro' };
// our own AK R chassis has no photo of its own yet: an AK R build without one shows the owner's render of a liquid-cooled
// eight-GPU 4U server (owner, 2026-11-29: "add this image in all ak servers that no images")
const AKR_RENDER = name => { const a = { kind: 'img', src: 'assets/img/servers/ak-r.webp', w: 1583, h: 1448, cut: true, alt: name };
  return { ...a, caseName: name, angles: [a] }; };
const srvProducts = AKR_MODELS.map(m => {
  const c = m.cfg, F = (l, id) => srvFind(l, id), ch = F(SRV_CHASSIS, c.chassis), cpu = F(SRV_CPUS, c.cpu), dimm = F(SRV_DIMMS, c.dimm),
    gpu = F(SRV_GPUS, c.gpu), drive = F(SRV_DRIVES, c.drive), r = srvCheck(c);
  const gb = v => (v >= 1024 ? `${+(v / 1024).toFixed(2)} TB` : `${v} GB`), x = (n, v) => (n > 1 ? `${n} × ${v}` : v);
  const gpuTxt = gpu.id === 'hgx-b300' ? gpu.name : x(c.gpus, gpu.name.replace(/^NVIDIA /, ''));
  return {
    id: m.id, sku: `SKH-${m.id.toUpperCase()}`, cat: 'servers', sub: 'Servers', series: m.family, brand: SRV_BRAND[m.family] || BRAND.name,
    name: m.name, price: m.price, stock: m.price == null ? 'usa' : 'in', tags: [], srv: c, hs: '8471.50', warranty: WTY_TXT,
    short: `${gpu.id === 'hgx-b300' ? 'HGX B300' : x(c.gpus, gpu.name.replace(/^NVIDIA (GeForce )?/, '').replace(/ \d+ GB.*$/, '').replace(/ Blackwell.*$/, ''))} · ${x(c.sockets, cpu.name.replace(/^(AMD|Intel) /, ''))} · ${gb(r.memGB)}`,
    overview: m.en, overviewAr: m.ar,
    specs: { Processor: x(c.sockets, cpu.name), Graphics: gpuTxt, 'Graphics memory': gb(r.vram), Memory: `${gb(r.memGB)} (${x(c.dimms, dimm.name)})`,
      Storage: x(c.drives, drive.name), Boot: '2 × 960 GB M.2 NVMe (RAID 1)', Chassis: ch.name, 'Form factor': ch.form, Power: ch.psu.label,
      Networking: 'Onboard 2 × 10 GbE', 'Operating system': `${srvOs(c).name}${srvOs(c).id === 'none' ? '' : ', with NVIDIA drivers and CUDA'} (Windows Server on request)`, Support: '3 years next-business-day on site', Assembly: 'Assembled, burn-in tested and deployed by our engineers' },
    media: { kind: 'server', u: ch.u >= 4 ? 4 : 2 }, photo: housePhoto(m.id) || AKR_RENDER(m.name), ...(m.lead ? { lead: AKR_LEAD, kyc: true } : {}),
  };
});
// the makers' HGX and Vera Rubin systems (ak_servers.py SYSTEMS): facts from the makers' pages, by quotation, 10–12 weeks,
// KYC for every order (owner, 2026-11-29) — no configurator build, so they carry their own specs. The two Vera Rubin
// systems show the owner's price and a 6-month lead time (s.price, s.lead); still ordered by quotation (system: true).
const sysProducts = AKR_SYSTEMS.map(s => ({
  id: s.id, sku: `SKH-${s.id.toUpperCase()}`, cat: 'servers', sub: 'Servers', series: s.family, brand: s.maker, name: s.name, price: s.price ?? null, stock: 'usa',
  tags: [], hs: '8471.50', warranty: WTY_TXT, short: s.kicker, overview: s.en, overviewAr: s.ar,
  specs: { ...s.specs, 'Operating system': 'Ubuntu Server 24.04 LTS with NVIDIA drivers and CUDA (Windows Server or another system on request)', Support: '3 years next-business-day on site', Deployment: 'Supplied, installed and validated by our engineers' },
  media: { kind: 'server', u: 4 }, photo: housePhoto(s.id), lead: Array.isArray(s.lead) ? s.lead : AKR_LEAD, kyc: true, system: true,
}));

// ── GILTRO AK workstations (owner, 2026-11-29; ak-range.js) ──────────────────────────────────────────────────────
// Each model is its build: its price is its parts' shop prices, the fans and drive it ships with, and assembly; it is
// shown in its case — the case maker's photo of the empty case — until the owner's own photos arrive.
// the case maker's cut-out photos of the AK model's own case, in the shape the house PCs use (housePhoto): the
// configurator's workstation stage and the product page open on it
const akPhoto = k => {
  const md = k?.media; if (md?.kind !== 'img' || !md.src) return null;
  const alt = k.name, src = md.src;
  const angles = [src, ...(k.gallery || []).filter(g => g !== src && /\/cutout\//.test(g))].slice(0, 5)
    .map((g, i) => ({ kind: 'img', src: g, alt, cut: true, w: i ? 0 : md.w, h: i ? 0 : md.h }));
  return { kind: 'img', src, alt, cut: true, w: md.w, h: md.h, dark: !!md.dark, caseName: alt, exactCase: true, angles, hi: null };
};
const akProducts = AK_MODELS.map(m => {
  const S = SERIES[m.series], P = k => part(k, m.build[k]);
  const shop = id => importedProducts.find(p => p.id === id) || componentProducts.find(p => p.id === id);
  if (Object.keys(m.build).some(k => !P(k))) { console.warn('AK model with a part missing from the catalogue:', m.id); return null; }
  const extras = Object.entries(m.extras || {}).map(([id, n]) => [part('extras', id), n]).filter(([x]) => x);
  const adds = Object.entries(m.adds || {}).map(([id, n]) => [shop(id), n]).filter(([x]) => x);
  const price = Object.keys(m.build).reduce((s, k) => s + (P(k).price || 0), 0) + extras.reduce((s, [x, n]) => s + (x.price || 0) * n, 0)
    + adds.reduce((s, [x, n]) => s + (x.price || 0) * n, 0) + ASSEMBLY_FEE;
  const kase = shop(m.build.case), gpu = P('gpu'), one = gpu.of ? part('gpu', gpu.of) : gpu;
  const fans = extras.map(([x, n]) => `${n} × ${fullName(x)}`).join(', ');
  return {
    id: m.id, sku: `SKH-${m.id.toUpperCase()}`, cat: 'workstations', sub: 'Workstations', series: m.series, brand: BRAND.name,
    name: `${S.name} ${m.tier}`, tier: m.tier, price: Math.round(price), stock: 'in', tags: ['Ultra', 'AI'].includes(m.tier) ? ['new'] : [],
    build: m.build, extras: m.extras || {}, hs: '8471.41', warranty: `${WTY_TXT} parts & labour, extendable to 3 years`,
    short: `${gpu.n ? `${gpu.n} × ` : ''}${one.chip} · ${shortCpu(P('cpu'))} · ${P('ram').capacity >= 1024 ? `${P('ram').capacity / 1024} TB` : `${P('ram').capacity} GB`}`,
    overview: m.en, overviewAr: m.ar,
    specs: { Processor: fullName(P('cpu')), Graphics: fullName(gpu), Memory: fullName(P('ram')),
      Storage: [fullName(P('storage')), ...adds.filter(([x]) => x.cat === 'hdd').map(([x]) => x.name)].join(' + '),
      Cooling: fullName(P('cooling')), Motherboard: fullName(P('mobo')), Power: fullName(P('psu')), Chassis: fullName(P('case')),
      ...(fans ? { Fans: fans } : {}), 'Operating system': P('os').name, Assembly: 'Hand-built, cable-managed and burn-in tested', Warranty: WTY_TXT },
    media: kase?.media || { kind: 'pc', ...buildTo3D(m.build), accent: S.accent, glyph: S.glyph }, image: kase?.image, gallery: kase?.gallery,
    photo: akPhoto(kase),
  };
}).filter(Boolean);
// Series sold only from their own page (owner, 2026-12-01, ELIXIR: "I don't want these cards in the list of my gaming
// PCs; customers go to the card and find them" — the water-cooling card, elixir.html): their builds are left out of every
// list, search, menu and finder, while their product pages, cart and checkout work as before.
export const OFF_LIST = new Set(['elixir']);
const offList = p => OFF_LIST.has(p.series);
// …and they have no product page of their own: search finds them, and every link to one opens their page at that build
export const OFF_LIST_PAGE = { elixir: 'elixir.html' };
export const pageOf = p => (p && OFF_LIST.has(p.series) ? `${OFF_LIST_PAGE[p.series]}#${p.id}` : `product.html?id=${encodeURIComponent(p?.id || '')}`);
export const PRODUCTS = [...familyProducts.filter(p => !offList(p)), ...pcProducts, ...akProducts, ...srvProducts, ...sysProducts, ...serverProducts, ...luxProducts, ...importedProducts.filter(p => !p.unlisted)];
// a range model's other processors are not listed on their own, but their pages and links still open
const UNLISTED = [...familyProducts.filter(offList), ...importedProducts.filter(p => p.unlisted), ...componentProducts.filter(builderOnly)];
// Changes to the site's own products from the back office (house PCs, the PC range, phones, sample parts): price where
// the product has one price, stock, texts, specs, home-page tags and visibility. Hidden ones leave the shop lists.
if (REMOTE?.overrides && Object.keys(REMOTE.overrides).length) {
  const ov = REMOTE.overrides;
  for (const p of [...PRODUCTS, ...UNLISTED, ...VARIANT_HOME.values()]) {
    const o = ov[p.id]; if (!o) continue;
    if (o.price != null && !(p.family?.variants?.length > 1) && !(p.variants?.length > 1)) { p.price = o.price; p.was = o.was ?? null; }
    if (o.stock) p.stock = o.stock;
    if (o.ship) p.ship = o.ship;
    for (const k of ['name', 'title', 'overview', 'description']) if (o[k]) p[k] = o[k];
    const tr = o.translations?.[LANG]; if (tr) { for (const k of ['name', 'overview', 'description']) if (tr[k]) p[k] = tr[k]; }
    if (o.specs) p.specs = { ...p.specs, ...o.specs };
    if (o.tags) p.tags = o.tags;
    if (o.gallery?.length && !p.family) p.gallery = o.gallery;
    if (o.related) p.related = o.related;
    if (o.hidden) p.hidden = true;
    if (o.unlisted) p.unlisted = true;              // unlisted in the back office: off the lists, its page still opens
  }
  for (let i = PRODUCTS.length - 1; i >= 0; i--) {
    if (PRODUCTS[i].hidden) PRODUCTS.splice(i, 1);
    else if (PRODUCTS[i].unlisted) UNLISTED.push(...PRODUCTS.splice(i, 1));
  }
}
// The gaming series in price order (owner, 2026-12-03: "orient them by pricing"): Anubis, Osiris, Horus, Bastet, Amun, and
// inside each series its PCs cheapest first — the shop's series pages, the series strip, the configurator's "Start
// from" list and every other list that keeps this order. Other products keep their places.
{
  // the price a card shows: a model with tiers opens on its cheapest black build (lineup.js), a white-only one on white
  const at = new Map(SERIES_ORDER.map((k, i) => [k, i])), slots = [], shown = p => (p.family ? p.family.default.price : p.price) ?? Infinity;
  PRODUCTS.forEach((p, i) => { if (at.has(p.series)) slots.push(i); });
  const pcs = slots.map(i => PRODUCTS[i]).sort((a, b) => at.get(a.series) - at.get(b.series) || shown(a) - shown(b)
    || String(a.name).localeCompare(String(b.name), 'en', { numeric: true }));
  slots.forEach((i, k) => { PRODUCTS[i] = pcs[k]; });
}
// what the search looks through: the shop lists plus the series sold from their own page (ELIXIR), once the back office
// has hidden what it hides
export const SEARCHABLE = [...PRODUCTS, ...familyProducts.filter(p => offList(p) && !p.hidden)];
// Every product's shop number and model number (owner, 2026-11-28: a unique number from 1 — search it, land on the
// product). The back office writes them (backend/seed.py write_numbers → numbers.json) for every product, the house
// PCs and the range included; the live feed already carries them for the catalogue, this fills the rest and the
// static preview.
{
  const NUM = await fetch(new URL('../../data/catalog/numbers.json?v=9e986638a5', import.meta.url)).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
  for (const p of [...PRODUCTS, ...UNLISTED, ...VARIANT_HOME.values()]) {
    for (const x of [p, ...(p.cv || [])]) {
      const n = NUM[x.id]; if (!n) continue;
      if (x.no == null) x.no = n[0];
      if (!x.model && n[1]) x.model = n[1];
    }
  }
}
// the product a shop number belongs to (a colour edition answers with its own page)
export function idOfNumber(n) {
  for (const p of [...PRODUCTS, ...UNLISTED]) {
    if (p.no === n) return p.id;
    const v = p.cv?.find(x => x.no === n); if (v) return v.id;
  }
  return null;
}
export const NUMBER_QUERY = /^\s*(?:#|sku\s*:?\s*|no\.?\s*)?(\d{1,6})\s*$/i;
// Parts and peripherals that came without an overview get one written from their own spec table (after the back office's
// edits, so an overview typed there wins). Gaming PCs and workstations keep their own story sections.
const STORY_PAGES = new Set(['gaming-pcs', 'workstations']);
for (const p of [...PRODUCTS, ...UNLISTED]) if (!p.overview && !p.description && !STORY_PAGES.has(p.cat) && p.kind !== 'pc' && p.specs) { p.description = overviewOf(p); p.autoOverview = true; }
// The shop's product numbers (the SKU a customer reads out) and short model codes for the site's own products.
if (REMOTE?.numbers) for (const p of [...PRODUCTS, ...UNLISTED, ...VARIANT_HOME.values()]) { const n = REMOTE.numbers[p.id]; if (n) { p.no = n[0]; if (n[1] && !p.model) p.model = n[1]; } }
export const byNumber = n => { n = +n; return PRODUCTS.find(p => p.no === n) || PRODUCTS.find(p => p.cv?.some(v => v.no === n)) || UNLISTED.find(p => p.no === n) || null; };
// Old links to a sample component that was folded into an imported product (e.g. cpu-r7-9800x3d) still resolve.
const PART_PREFIX = { cpu: 'cpu', mobo: 'mobo', ram: 'ram', gpu: 'gpu', storage: 'storage', cooling: 'cooling', psu: 'psu', case: 'case' };
// a repeated product that left the shop (parts.js REPEAT_OF) opens the one that stayed
export const byId = id => (REPEAT_OF[id] ? byId(REPEAT_OF[id]) : null) || PRODUCTS.find(p => p.id === id) || VARIANT_HOME.get(id) || UNLISTED.find(p => p.id === id)
  || (MOVED_ID[id] && MOVED_ID[id] !== id ? byId(MOVED_ID[id]) : undefined) || (() => {
  const k = Object.keys(PART_PREFIX).find(k => id?.startsWith(k + '-')); const to = k && ALIASES[k]?.[id.slice(k.length + 1)];
  return to ? PRODUCTS.find(p => p.id === to) : undefined;
})();
export const inCats = ids => PRODUCTS.filter(p => ids.includes(p.cat));
export const byTag = tag => PRODUCTS.filter(p => p.tags?.includes(tag));
export const seriesProducts = s => PRODUCTS.filter(p => p.series === s);
export const fromPrice = s => Math.min(...seriesProducts(s).map(p => p.price ?? Infinity));
export const skuCount = () => PRODUCTS.reduce((n, p) => n + (p.variants?.length || p.family?.variants.length || 1), 0);
export const catCount = id => catsFor(id).reduce((n, c) => n + PRODUCTS.filter(p => p.cat === c).length, 0);

// Demo only: clone the catalog to N SKUs to prove the shop UI stays fast at real-world size (?stress=8000).
export function stressCatalog(n = 8000) {
  const out = []; let i = 0;
  while (out.length < n) { const p = PRODUCTS[i % PRODUCTS.length]; const k = Math.floor(i / PRODUCTS.length);
    out.push(k === 0 ? p : { ...p, id: `${p.id}~${k}`, sku: `${p.sku}-D${k}`, name: `${p.name} · demo ${k}`, price: p.price && Math.round(p.price * (0.9 + ((i * 37) % 20) / 100)) }); i++; }
  return out;
}

// ── PC finder (Catalog menu: by task, game, graphics, processor, price, feature) ───────────────────────────
// A PC (or any tier/colour of a PC family) matches when its real build meets the rule. Rules are ours:
// they rank the GPU tier and CPU size of the actual parts, so they stay true when builds change.
// Radeon (2026-12-03): the RX 7900 XTX 24 GB is a 4K card (5, with the RTX 5080), the RX 7900 XT sits with the RTX 5070 Ti
const GPU_RANK = c => { const s = String(c || ''); if (/PRO|Ada/.test(s)) return 7; if (/5090/.test(s)) return 6; if (/5080|7900 XTX/.test(s)) return 5;
  if (/5070 Ti|9070 XT|7900 XT/.test(s)) return 4; if (/5070|9070/.test(s)) return 3; if (/5060 Ti|9060 XT/.test(s)) return 2; return 1; };
export function pcBuilds(p) {
  if (p.kind === 'pc')   // a range model counts every processor and colour it comes in (the finder filters match on any)
    return (PC_LINE.get(p.attrs?.line) || [p]).map(x => ({ price: x.price, color: String(x.color).toLowerCase(), gpu: x.attrs.gpuChip, rank: GPU_RANK(x.attrs.gpuChip),
      cpuBrand: x.attrs.cpuBrand, cpuName: x.attrs.cpu || '', cores: x.attrs.cores || 0, form: x.attrs.form, liquid: /liquid|loop/i.test(x.attrs.cooler) }));
  const list = p.family ? p.family.variants.map(v => ({ build: v.build, price: v.price, color: v.color })) : p.build ? [{ build: p.build, price: p.price, color: /alabaster/.test(p.media?.finish) ? 'white' : 'black' }] : [];
  return list.map(({ build, price, color }) => {
    const cpu = part('cpu', build.cpu), gpu = part('gpu', build.gpu), mobo = part('mobo', build.mobo), cool = part('cooling', build.cooling);
    return { price, color, gpu: gpu?.chip || '', rank: GPU_RANK(gpu?.chip || gpu?.name), cpuBrand: cpu?.brand || (/Ryzen|AMD/.test(cpu?.name) ? 'AMD' : 'Intel'), cpuName: cpu?.name || '',
      cores: cpu?.cores || 0, form: mobo?.form, liquid: cool?.type === 'aio' };
  });
}
// a range model's editions (every processor × colour), in the same order as pcBuilds(p)
export const pcEditions = p => (p.kind === 'pc' ? PC_LINE.get(p.attrs?.line) || [p] : []);
export const PC_FINDER = {
  task: { work: ['For work and study', b => b.cores >= 6], esports: ['For eSports', b => b.rank >= 1], streaming: ['For streaming', b => b.rank >= 3 && b.cores >= 8],
    '2k': ['PCs for 2K gaming', b => b.rank >= 3], '4k': ['PCs for 4K gaming', b => b.rank >= 5] },
  game: { cs2: ['Counter-Strike 2', b => b.rank >= 1], dota2: ['DOTA 2', b => b.rank >= 1], pubg: ['PUBG', b => b.rank >= 2], gta5: ['GTA V', b => b.rank >= 2],
    cyberpunk: ['Cyberpunk 2077', b => b.rank >= 4], warzone: ['Call of Duty: Warzone', b => b.rank >= 3] },
  gpu: { 5060: ['GeForce RTX 5060 / Ti', b => /RTX 5060/.test(b.gpu)], 5070: ['GeForce RTX 5070 / Ti', b => /RTX 5070/.test(b.gpu)],
    5080: ['GeForce RTX 5080', b => /RTX 5080/.test(b.gpu)], 5090: ['GeForce RTX 5090', b => /RTX 5090/.test(b.gpu)],
    9060: ['Radeon RX 9060 XT', b => /RX 9060/.test(b.gpu)], 9070: ['Radeon RX 9070 / XT', b => /RX 9070/.test(b.gpu)],
    7900: ['Radeon RX 7900 XTX', b => /RX 7900/.test(b.gpu)] },
  cpu: { intel: ['Intel Core', b => b.cpuBrand === 'Intel'], amd: ['AMD Ryzen', b => b.cpuBrand === 'AMD'] },
  feature: { compact: ['Compact PC', b => b.form === 'mATX' || b.form === 'ITX'], white: ['White edition', b => b.color === 'white'],
    liquid: ['Liquid cooled', b => b.liquid], asus: ['Powered by ASUS', (b, p) => p.family?.src === 'powered-by-asus'] },
  under: Object.fromEntries([10000, 15000, 20000, 25000, 30000, 60000].map(v => [v, [`Up to AED ${v.toLocaleString('en')}`, b => b.price <= v]])),
  // workstations (header menu → Workstations): what each kind of work needs from the build
  use: { '3d': ['3D modelling & rendering', b => b.rank >= 5 && b.cores >= 16], design: ['Graphic design', b => b.rank >= 4 && b.cores >= 8],
    video: ['Video production', b => b.rank >= 4 && b.cores >= 16], dev: ['Software development', b => b.cores >= 16], cad: ['CAD & engineering', b => b.rank >= 4 && b.cores >= 8],
    ml: ['Machine learning & AI', b => /RTX (PRO|5090)|Ada/.test(b.gpu)] },
  app: { '3dsmax': ['Autodesk 3ds Max', b => b.rank >= 5 && b.cores >= 16], blender: ['Blender', b => b.rank >= 5], autocad: ['Autodesk AutoCAD', b => b.cores >= 8 && b.rank >= 4],
    premiere: ['Adobe Premiere Pro', b => b.rank >= 4 && b.cores >= 16], resolve: ['DaVinci Resolve', b => b.rank >= 5], unreal: ['Unreal Engine', b => b.rank >= 5 && b.cores >= 16] },
  wgpu: { geforce: ['GeForce RTX', b => /RTX \d{4}\b/.test(b.gpu) && !/PRO|Ada/.test(b.gpu)], pro: ['NVIDIA RTX PRO', b => /PRO|Ada/.test(b.gpu)] },
  // workstations: the processor family exactly (owner, 2026-11-29: "when i click on item it go for the right thing") — the
  // gaming PC "cpu" filter only knows Intel or AMD, which put Xeon under Core and Threadripper and EPYC under Ryzen
  wcpu: { core: ['Intel Core', b => /\bCore\b/i.test(b.cpuName) && !/Xeon/i.test(b.cpuName)], xeon: ['Intel Xeon', b => /Xeon/i.test(b.cpuName)],
    ryzen: ['AMD Ryzen', b => /Ryzen/i.test(b.cpuName) && !/Threadripper/i.test(b.cpuName)], threadripper: ['AMD Threadripper', b => /Threadripper/i.test(b.cpuName)],
    epyc: ['AMD EPYC', b => /EPYC/i.test(b.cpuName)] },
};
export const GAME_REQ = { cs2: 'Any GeForce RTX 50 or Radeon build: 1080p high refresh', dota2: 'Any GeForce RTX 50 or Radeon build', pubg: 'RTX 5060 Ti / RX 9060 XT or higher', gta5: 'RTX 5060 Ti / RX 9060 XT or higher', cyberpunk: 'RTX 5070 Ti / RX 9070 XT or higher', warzone: 'RTX 5070 / RX 9070 or higher' };
export function pcMatches(p, sel) {
  const keys = Object.entries(sel).filter(([k, v]) => v && PC_FINDER[k]?.[v]);
  if (!keys.length) return true;
  const builds = pcBuilds(p); if (!builds.length) return false;
  return builds.some(b => keys.every(([k, v]) => PC_FINDER[k][v][1](b, p)));
}

// Owner, 2026-11-29: every product is in stock; only a product with no price (price on request, sold by quotation) is
// sourced from abroad, and says "Ships from outside the UAE" (stock "usa", ui.js stockLabel).
for (const p of [...PRODUCTS, ...UNLISTED]) if (p.price == null) p.stock = 'usa';

// ── Shelf prices that end in 99 (owner, 2026-11-29) ──────────────────────────────────────────────────────────────
// ui.js calls reprice() with the visitor's market and currency as soon as it knows them (and again if they change).
// Every unit price keeps its AED net in _price / _was and becomes the AED amount whose shelf price there ends in 99
// (pricing.js shelfNet), so cards, cart and checkout all show and add up the same numbers as the server charges.
export function reprice(m) {
  const seen = new Set();
  const set = (o, k, cat) => { if (o[k] == null) return; const raw = '_' + k; if (!(raw in o)) o[raw] = o[k]; o[k] = shelfNet(o[raw], m, cat); };
  const each = (o, cat) => { if (!o || seen.has(o)) return; seen.add(o); set(o, 'price', cat); set(o, 'was', cat); };
  for (const p of [...PRODUCTS, ...UNLISTED, ...VARIANT_HOME.values()]) {
    const sc = shelfCat(p);                       // ELIXIR: round figures (pricing.js)
    each(p, sc);
    for (const v of p.variants || []) each(v, sc);
    for (const v of p.family?.variants || []) each(v, sc);
    for (const v of p.cv || []) each(v, sc);       // a card's colour swatches (2026-12-03: range PC cards showed AED 22,733)
  }
  // the option buttons on a product page ("Select edition: OC / Standard") show the same …99 price as the page itself
  // (retail audit 2026-11-30: they showed the raw AED amount, e.g. AED 20,578 next to a page price of AED 20,599)
  for (const fam of new Set(OPT_FAMILY.values())) for (const m of fam.members) each(m, m.cat);
  // the builder's parts too, so a part costs the same in the builder as in the shop and the differences it shows are
  // round (+ AED 2,300); their net (house build prices) is left alone
  for (const list of Object.values(PARTS)) for (const x of list) each(x, x.cat);
}
