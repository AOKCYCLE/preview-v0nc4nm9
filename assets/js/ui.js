// Shared site chrome + motion system: header/mega menu, footer, market & currency, cart,
// search, page transitions, word reveals, tilt cards, lazy 3D product media.
import { BRAND, MARKETS, DEFAULT_MARKET, PAYMENTS, TABBY, NO_SHIP, CURRENCIES, COUNTRY_CURRENCY } from './config.js';
import { t, tr, tx, getLang, setLang, applyI18n, numLocale, langInfo, LANGS } from './i18n.js';
import { CATEGORIES, GROUPS, SERIES, PRODUCTS, byId, seriesProducts, fromPrice, cat, catCount, PC_FINDER, pcMatches } from './catalog.js';
import { glyph, LOGO, productSVG, phoneArt, ACCENT_HEX } from './art.js';
import { search } from './search.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const isAr = () => getLang() === 'ar';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Localised field: L(cat) → en/ar, L(series,'epithet') → epithet/epithetAr
export const L = (o, f = 'en') => (isAr() ? o[f === 'en' || f === 'name' ? 'ar' : f + 'Ar'] : tx(o[f])) ?? o[f];
// a list written in English with an Arabic twin (series highlights): each line in the reading language
export const Llist = (en = [], ar = []) => en.map((x, i) => tr(x, ar?.[i] ?? x));

export const ICON = {
  search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  user: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.3 7.5-5.3s6.1 1.7 7.5 5.3"/></svg>',
  bag: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  arrow: '<svg class="arr" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  globe: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 21s-6.5-5.7-6.5-11.2a6.5 6.5 0 0113 0C18.5 15.3 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/></svg>',
  trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 7h14M10 11v6M14 11v6M7 7l1 12h8l1-12M9.5 7V5h5v2"/></svg>',
};

// ── Where it goes, what it costs, what you read ─────────────────────────────
// Country = where we deliver (sets tax, delivery and duties), currency = how prices are shown (any country can pick
// any currency), language = the text. All three live in the top bar and in one dialog.
// Every ISO country we can deliver to (uninhabited territories left out); names come from the browser, in the reader's language.
const ISO = ('AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL '
  + 'CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN '
  + 'HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML '
  + 'MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA '
  + 'SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF '
  + 'WS XK YE YT ZA ZM ZW').split(' ');
const GCC = ['AE', 'SA', 'KW', 'QA', 'BH', 'OM'];
let regionNames = null;
export function countryName(code) {
  if (code === 'XK') return 'Kosovo';
  try { regionNames ||= new Intl.DisplayNames([getLang(), 'en'], { type: 'region' }); return regionNames.of(code) || code; } catch { return MARKETS[code]?.name || code; }
}
let curNames = null;
export const currencyName = c => { try { curNames ||= new Intl.DisplayNames([getLang(), 'en'], { type: 'currency' }); return curNames.of(c) || c; } catch { return c; } };
export const canShip = c => ISO.includes(c) && !NO_SHIP.includes(c) && !MARKETS[c]?.restricted;
// The list for the picker: the GCC first, then the world A–Z in the reader's language; places we can't deliver to
// are listed separately so nobody wonders.
export function countries() {
  const coll = new Intl.Collator(getLang()), all = ISO.map(c => ({ code: c, name: countryName(c), ok: canShip(c) }));
  return { gcc: GCC.map(c => all.find(x => x.code === c)), world: all.filter(x => x.ok && !GCC.includes(x.code)).sort((a, b) => coll.compare(a.name, b.name)),
    blocked: all.filter(x => !x.ok).sort((a, b) => coll.compare(a.name, b.name)) };
}
function guessCountry() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const map = { 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Kuwait': 'KW', 'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM', 'Africa/Cairo': 'EG', 'Europe/London': 'GB' };
  if (map[tz]) return map[tz];
  const reg = (navigator.language || '').split('-')[1]?.toUpperCase();   // en-IN → IN
  if (reg && canShip(reg)) return reg;
  if (tz.startsWith('Australia/')) return 'AU';
  if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal)/.test(tz)) return 'CA';
  if (tz.startsWith('America/')) return 'US';
  return DEFAULT_MARKET;
}
const marketOf = c => (MARKETS[c] && !MARKETS[c].restricted ? c : 'WW');
let countryCode = localStorage.getItem('country') || (MARKETS[localStorage.getItem('market')] && localStorage.getItem('market') !== 'WW' ? localStorage.getItem('market') : guessCountry());
if (!canShip(countryCode)) countryCode = DEFAULT_MARKET;
let marketCode = marketOf(countryCode);
const defaultCur = c => (CURRENCIES[COUNTRY_CURRENCY[c]] ? COUNTRY_CURRENCY[c] : MARKETS[c] && CURRENCIES[MARKETS[c].cur] ? MARKETS[c].cur : 'USD');
let curCode = CURRENCIES[localStorage.getItem('cur')] ? localStorage.getItem('cur') : defaultCur(countryCode);
export const market = () => ({ ...MARKETS[marketCode], code: marketCode, country: countryCode, countryName: countryName(countryCode),
  cur: curCode, rate: CURRENCIES[curCode], tabby: TABBY && !!MARKETS[marketCode].tabby && curCode === MARKETS[marketCode].cur });
function localeChanged() {
  paintLocale(); refreshPrices(); renderCart();
  document.dispatchEvent(new CustomEvent('market:change'));
}
// Delivery country: tax and delivery follow it; the currency follows too unless the reader picked one themselves.
export function setCountry(code) {
  if (!canShip(code)) return;
  countryCode = code; marketCode = marketOf(code); localStorage.setItem('country', code); localStorage.setItem('market', marketCode);
  if (!localStorage.getItem('curPinned')) { curCode = defaultCur(code); localStorage.setItem('cur', curCode); }
  localeChanged();
}
export function setCurrency(c) {
  if (!CURRENCIES[c]) return;
  curCode = c; localStorage.setItem('cur', c); localStorage.setItem('curPinned', '1');
  localeChanged();
}
export const setMarket = code => setCountry(code);   // older call sites (a market code is a country code)
function paintLocale() {
  $$('[data-country-label]').forEach(el => { el.textContent = countryName(countryCode); });
  $$('[data-country-code]').forEach(el => { el.textContent = countryCode; });
  $$('[data-cur-label]').forEach(el => { el.textContent = curCode; });
  $$('[data-market-label]').forEach(el => { el.textContent = `${countryCode} · ${curCode}`; });
  $$('[data-loc-country]').forEach(b => b.setAttribute('aria-checked', b.dataset.locCountry === countryCode));
  $$('[data-loc-cur]').forEach(b => b.setAttribute('aria-checked', b.dataset.locCur === curCode));
}
const NF = new Map();
export function money(net, { tax = true, m = market() } = {}) {
  if (net == null) return t('price.quote', 'Price on request');
  const v = net * m.rate * (tax && m.incl ? 1 + m.vat : 1);
  const k = m.cur + getLang();
  if (!NF.has(k)) NF.set(k, new Intl.NumberFormat(numLocale(), { style: 'currency', currency: m.cur, minimumFractionDigits: 0, maximumFractionDigits: 0 }));
  return NF.get(k).format(v);
}
export function taxNote(m = market()) {
  if (!m.incl) return t('tax.excl', '{tax} calculated at checkout', { tax: m.tax });
  if (!m.vat) return t('tax.none', 'No VAT in {country}', { country: m.countryName || L(m, 'name') });
  return t('tax.incl', 'Incl. {rate}% {tax}', { rate: Math.round(m.vat * 100), tax: m.tax });
}
export function refreshPrices(root = document) {
  $$('[data-price]', root).forEach(el => (el.textContent = money(+el.dataset.price)));
  $$('[data-quarter]', root).forEach(el => (el.textContent = money(+el.dataset.quarter / 4)));
  $$('[data-tax-note]', root).forEach(el => (el.textContent = taxNote()));
  $$('[data-eta]', root).forEach(el => (el.textContent = t('ship.eta', 'Delivery to {country}: {eta} working days', { country: market().countryName, eta: market().eta })));
}

// ── Media (3D renders are hydrated lazily from studio.js) ──────────────────
// Product cut-outs are trimmed to the product, so without this a mouse would fill its card as much as a full tower.
// Each one gets the same visual area (by its shape), small photos are shown a little smaller to stay sharp, and a
// side where the maker's shot is cropped fades into the card instead of ending in a hard cut.
function fitStyle({ w, h, edge }) {
  const ar = w / h, AREA = .40;
  let fw = Math.sqrt(AREA * ar), fh = Math.sqrt(AREA / ar);
  if (fw > .84) { fw = .84; fh = fw / ar; } if (fh > .80) { fh = .80; fw = fh * ar; }
  const cut = (edge || []).map(v => v > .06), k = (cut.some(Boolean) ? .9 : 1) * (Math.max(w, h) < 450 ? .88 : 1);
  const dirs = ['to top', 'to left', 'to bottom', 'to right'];   // fade toward the cropped side: top, right, bottom, left
  const mask = cut.map((c, i) => c && `linear-gradient(${dirs[i]}, #000 72%, transparent 100%)`).filter(Boolean);
  return `--fw:${(fw * k * 100).toFixed(1)}%;--fh:${(fh * k * 100).toFixed(1)}%${mask.length ? `;--mask:${mask.join(',')}` : ''}`;
}
export function mediaHTML(media, { size = 640, alt = '', cls = '' } = {}) {
  if (!media) return '';
  if (media.kind === 'svg') return `<div class="media media-svg ${cls}">${productSVG(media.art, media.accent)}</div>`;
  if (media.kind === 'phone') return `<div class="media media-phone ${cls}">${phoneArt(media)}</div>`;
  // Real product photo, or a replaceable placeholder file (assets/img/placeholders/<category>.svg).
  if (media.kind === 'img') return `<div class="media media-img ${media.placeholder ? 'is-placeholder' : ''} ${cls}"><img src="${esc(media.src)}" alt="${esc(alt || media.alt || '')}" loading="lazy" decoding="async"${media.cut && media.w ? ` style="${fitStyle(media)}"` : ''}></div>`;
  const spec = JSON.stringify({ ...media, size }).replace(/'/g, '&#39;');
  return `<div class="media media-3d ${cls}" data-shot='${spec}' role="img" aria-label="${esc(alt)}"><i class="skel"></i></div>`;
}
let studio;
const mio = new IntersectionObserver(entries => entries.forEach(async e => {
  if (!e.isIntersecting) return; mio.unobserve(e.target);
  const el = e.target, { size, ...spec } = JSON.parse(el.dataset.shot);
  try {
    studio ||= await import('./studio.js');
    const url = await studio.shot(spec, size);
    const img = new Image(); img.alt = el.getAttribute('aria-label') || ''; img.src = url;
    await img.decode().catch(() => {});
    el.querySelector('img')?.remove(); el.append(img); el.classList.add('loaded');
  } catch (err) { console.warn('render failed', err); el.classList.add('failed'); }
}), { rootMargin: '300px' });
export function hydrateMedia(root = document) {
  // product cards get the real-photo hover motion (reconstruction for PCs, turn for components)
  if (root.querySelector?.('.card:not([data-asm])')) import('./assembly.js').then(m => m.attachAssembly(root)).catch(() => {});
  // Menu media render only once their panel opens (hidden panels still "intersect").
  $$('[data-shot]:not([data-h])', root).filter(el => root !== document || !el.closest('.mega')).forEach(el => { el.dataset.h = 1; mio.observe(el); });
}

// ── Product card ────────────────────────────────────────────────────────────
const TAG = { new: ['tag.new', 'New'], best: ['tag.best', 'Best seller'], offer: ['tag.offer', 'Offer'] };
export const stockLabel = s => ({ in: t('stock.in', 'In stock'), low: t('stock.low', 'Only a few left'), made: t('stock.made', 'Built to order'), quote: t('stock.quote', 'Configured with an engineer'), ask: t('stock.ask', 'Availability on request') }[s] || '');
// HYPERPC-style coloured studio tiles behind every product photo, one colour family per category (brand pink / green / violet).
const STUDIO = {
  'graphics-cards': ['#5B3FD6', '#A48BFF'], processors: ['#1F6E5A', '#4FE3A6'], motherboards: ['#14506E', '#4CC3F0'], memory: ['#B0246A', '#FF7AB8'],
  storage: ['#2E3C8F', '#7F95FF'], hdd: ['#2E3C8F', '#7F95FF'], cooling: ['#106A6A', '#5BE6D8'], 'liquid-cooling': ['#106A6A', '#5BE6D8'], 'case-fans': ['#106A6A', '#5BE6D8'],
  'thermal-paste': ['#3A3D45', '#8C919C'], cases: ['#8A1E56', '#FF5FA8'], 'power-supplies': ['#23633A', '#5CF08F'], 'pc-accessories': ['#3A3D45', '#8C919C'],
  monitors: ['#4A2BB0', '#8F74FF'], laptops: ['#7A1F7A', '#E16BE1'], 'gaming-pcs': ['#5B3FD6', '#C25BFF'], workstations: ['#14506E', '#4CC3F0'], servers: ['#24272E', '#6E7480'],
};
const studioOf = c => STUDIO[c] || ['#2A2D34', '#7D828E'];
// Card titles follow one pattern — brand + model (+ colour edition) — so every card carries the same amount of detail;
// the spec line underneath holds cores, clocks, capacities and the rest. Full names stay on the product page.
const TYPE_WORDS = /\s+(?:(?:E-ATX|ATX|Micro-ATX|Mini-ITX|mATX|ITX|Dual-Chamber|Mid-Tower|Full-Tower|Mini-Tower|Super-Tower|Compact|Internal|External|Portable|High-Performance)\s+)*(?:Desktop Processor|Processor|Graphics Card|Video Card|Gaming Laptop|Creator Laptop|Laptop|Notebook|Motherboard|(?:PC |Computer )?Case|Chassis|All-in-One CPU Liquid Cooler|All-in-One Liquid Cooler|CPU Liquid Cooler|Liquid Cooler|CPU Air Cooler|CPU Cooler|Air Cooler|Power Supply|PSU|Solid State Drive|SSD|Hard Drive|Gaming Monitor|Monitor|Gaming Mouse|Wireless Mouse|Mouse|Gaming Keyboard|Mechanical Keyboard|Keyboard|Gaming Headset|Wireless Headset|Headset|Gaming Chair|Case Fans?|Fan Pack|Thermal Paste|Thermal Compound|Memory Kit|Desktop Memory|Memory|RAM)\b.*$/i;
const COLOURS = /^(black|white|snow|silver|grey|gray|pink|red|blue|green|purple|gold|brown|orange|yellow|turquoise|graphite|navy|beige|midnight|ice|frost)(\s*\/\s*\w+)?$/i;
const TRAIL = /\s+(?:Multiplatform|Multi-Platform|Wireless|Wired|Bluetooth|Active Noise-?Cancell?ing|Noise-?Cancell?ing|ANC|PlayStation|Xbox|PC|for|and|with|Professional|GDDR\dX?|ECC|80\s?PLUS(?:\s(?:Bronze|Silver|Gold|Platinum|Titanium|Standard))?|ATX\s?3\.\d|Fully Modular|Semi-Modular|Modular|Intel LGA\d+|AMD AM\d|LGA\d+|AM\d|sTR5|Edition\sGaming)$/i;
// two products of one category must never share a card title: colour, then pack size, tell them apart
let DUP = null;
export function cardName(p) {
  if (!p.imported) return p.name;
  if (!DUP) { DUP = new Map(); for (const x of PRODUCTS) if (x.imported) { const k = x.cat + '|' + baseName(x); DUP.set(k, (DUP.get(k) || 0) + 1); } }
  let s = baseName(p);
  if (DUP.get(p.cat + '|' + s) > 1) {
    const col = p.attrs?.color && String(p.attrs.color).split(/[,/]/)[0].trim();
    if (col && !new RegExp(`\\b${col}\\b`, 'i').test(s)) s +=` · ${col[0].toUpperCase()}${col.slice(1).toLowerCase()}`;
    if (p.attrs?.qty > 1 && !/pack/i.test(s)) s += ` · ${p.attrs.qty}-pack`;
    const lay = String(p.name).match(/\s-\s(?:KM\d+\s-\s)?([A-Z][\w-]+(?:\s\w+)?)\s*(?:\(|$)/)?.[1] || p.attrs?.layout;
    if (/^(keyboard|combo)$/.test(p.kind) && lay && !s.includes(lay)) s += ` · ${lay}`;
  }
  return s;
}
function baseName(p) {
  const a = p.attrs || {};
  const segs = String(p.name).split(/,\s+/), colour = segs.length > 1 && COLOURS.test(segs.at(-1).trim()) ? segs.at(-1).trim() : '';
  let s = segs[0].split(/\s+[-–|]\s+|\s+\((?=\d|[A-Z]{2})/)[0];
  if (p.kind === 'gpu' && /GeForce|Radeon|Arc/i.test(s))   // 'ASUS Dual RTX3050-O6G NVIDIA GeForce RTX 3050 6 GB' -> 'ASUS Dual GeForce RTX 3050 6 GB'
    s = s.replace(/\s(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]+-[A-Z0-9-]+(?=\s)/g, '').replace(/\b(NVIDIA|AMD)\s+(?=GeForce|Radeon)/g, '');
  if (p.kind === 'ram') s = s.replace(/\s+(?:Desktop\s+)?(?:RAM|Memory(?: Kit)?)\b/i, '');   // keep the capacity: it is the product
  else if (p.kind === 'monitor') { const m = s.match(/^(.*?\d{2}(?:\.\d)?(?:"|”|-inch|\sinch))/i); s = m ? m[1] : s.replace(TYPE_WORDS, ''); }
  else s = s.replace(TYPE_WORDS, '');
  for (let k = 0; k < 6 && TRAIL.test(s); k++) s = s.replace(TRAIL, '');
  s = s.replace(/\s{2,}/g, ' ').replace(/[\s,;:/]+$/, '').trim();
  if (s.length < 6) s = segs[0];
  if (p.kind === 'storage' && a.capacity && !/\d\s?(TB|GB)\b/i.test(s)) s += ` · ${a.capacity < 1 ? Math.round(a.capacity * 1000) + ' GB' : a.capacity + ' TB'}`;
  if (p.kind === 'laptop' && a.gpu) s += ` · ${String(a.gpu).replace(/\s*Laptop.*$/i, '').replace(/^(NVIDIA\s+)?(GeForce\s+)?/i, '')}`;
  const c = colour && !new RegExp(`\\b${colour.split(/\s|\//)[0]}\\b`, 'i').test(s) ? ` · ${colour[0].toUpperCase()}${colour.slice(1)}` : '';
  return s + c;
}
export function productCard(p, { size = 560 } = {}) {
  const accent = ACCENT_HEX[p.media?.accent] || '#C8A96E', [s1, s2] = studioOf(p.cat);
  const tags = (p.tags || []).map(x => TAG[x] && `<span class="tag tag-${x}">${t(...TAG[x])}</span>`).join('');
  return `<article class="card tilt" style="--ca:${accent};--s1:${s1};--s2:${s2}">
    <a class="card-media" href="product.html?id=${encodeURIComponent(p.id)}" tabindex="-1" aria-hidden="true" ${p.assembly ? `data-video="${p.assembly.src}" data-once` : p.video ? `data-video="${p.video.src}"` : ''}>${mediaHTML(p.media, { size, alt: p.name })}<span class="card-sheen"></span>${p.illustration ? `<span class="illus-tag">${t('img.illus', 'Illustration')}</span>` : ''}</a>
    <div class="card-tags">${tags}</div>
    <div class="card-body">
      <div class="card-meta"><span>${esc(p.brand)}</span><span class="stock stock-${p.stock}">${stockLabel(p.stock)}</span></div>
      <h3 class="card-title" title="${esc(p.name)}"><a href="product.html?id=${encodeURIComponent(p.id)}">${esc(cardName(p))}</a></h3>
      <p class="card-short">${esc(String(p.short || '').split(' · ').filter(x => x && !/^(TBC|to be confirmed|n\/a)$/i.test(x.trim())).join(' · '))}</p>
      ${p.cv ? `<div class="card-colors" aria-label="${t('pdp.colors', 'Colours')}">${p.cv.map(v => `<i title="${esc(v.color)}" style="--c1:${v.hex[0]};--c2:${v.hex[1]}"></i>`).join('')}<span>${p.cv.length} ${t('pdp.colorsN', 'colours')}</span></div>` : ''}
      <div class="card-foot">
        <div class="price">${p.price == null ? `<span class="quote">${t('price.quote', 'Price on request')}</span>` : `${p.fromPrice ? `<small class="from">${t('pan.from', 'From')}</small>` : ''}<span data-price="${p.price}">${money(p.price)}</span>${p.was ? `<s data-price="${p.was}">${money(p.was)}</s>` : ''}`}</div>
        ${p.price == null ? `<a class="card-add" href="product.html?id=${encodeURIComponent(p.id)}" aria-label="${t('a11y.quote', 'Request a quote')}">${ICON.arrow}</a>`
          : `<button class="card-add" data-add="${esc(p.id)}" aria-label="${t('a11y.add', 'Add to cart')}: ${esc(p.name)}">${ICON.plus}</button>`}
      </div>
    </div>
  </article>`;
}

// ── Header / footer / overlays ──────────────────────────────────────────────
const MEGA_SERIES = ['anubis', 'osiris', 'amun', 'bastet'];
function megaPCs() {
  const cols = MEGA_SERIES.map(k => {
    const s = SERIES[k], items = seriesProducts(k);
    return `<div class="mega-col">
      <a class="mega-media" href="shop.html?series=${k}" style="--ca:${ACCENT_HEX[s.accent]}">${mediaHTML((items.find(p => p.tags?.includes('best')) || items[0])?.media, { size: 360, alt: s.name })}</a>
      <a class="mega-title" href="shop.html?series=${k}">${glyph(s.glyph, { size: 18 })}<span>${L(s, 'name')}</span></a>
      <small>${esc(L(s, 'epithet'))}</small>
      <ul>${items.map(p => `<li><a href="product.html?id=${p.id}">${esc(p.name)}</a></li>`).join('')}</ul>
    </div>`;
  }).join('');
  const f = byId('amun-3');
  return `<div class="mega" id="mega-pcs"><div class="container mega-in">
    <div class="mega-cols">${cols}</div>
    <a class="mega-feature" href="product.html?id=${f.id}" style="--ca:${ACCENT_HEX.emerald}">
      ${mediaHTML(f.media, { size: 420, alt: f.name })}
      <span class="eyebrow">${t('mega.flagship', 'The flagship')}</span><strong>${esc(f.name)}</strong>
      <span class="muted">${esc(f.short)}</span><span class="price" data-price="${f.price}">${money(f.price)}</span>
      <span class="btn btn-sm btn-ghost">${t('cta.view', 'View')} ${ICON.arrow}</span>
    </a></div></div>`;
}
// Catalog finder: every link opens the shop filtered by the real builds (catalog.js → PC_FINDER).
function megaCatalog() {
  const PCS = PRODUCTS.filter(p => p.build || p.family);
  const n = sel => PCS.filter(p => pcMatches(p, sel)).length;
  const col = (title, key, extra = '') => `<div class="mc-col"><span class="mc-head">${title}</span><ul>${Object.entries(PC_FINDER[key]).map(([v, [label]]) => {
    const c = n({ [key]: v }); return c ? `<li><a href="shop.html?cat=gaming-pcs&${key}=${v}">${esc(t(`finder.${key}.${v}`, label))}</a></li>` : ''; }).join('')}${extra}</ul></div>`;
  return `<div class="mega mega-catalog" id="mega-catalog"><div class="container mc-grid">
    <div class="mc-col mc-range"><span class="mc-head">${t('mc.range', 'Model range')}</span><ul>
      <li><a href="shop.html?cat=systems">${t('mc.all', 'All models')}</a></li>
      <li><a href="shop.html?cat=systems&stock=1">${t('mc.stock', 'In stock')}</a></li>
      <li><a href="shop.html?cat=gaming-pcs&help=1">${t('mc.help', 'Help me choose')}</a></li>
      <li><a href="configure.html">${t('mc.cfg', 'Configurator')}</a></li>
      <li><a href="server.html">${t('mc.server', 'Server configurator')}</a></li></ul></div>
    <div class="mc-stack">${col(t('mc.tasks', 'Select by task'), 'task')}${col(t('mc.feature', 'Select by feature'), 'feature')}</div>
    <div class="mc-stack">${col(t('mc.game', 'Select by game'), 'game', `<li><a href="shop.html?cat=gaming-pcs&help=1">${t('mc.allGames', 'View all games')}</a></li>`)}${col(t('mc.price', 'Select by price'), 'under')}</div>
    <div class="mc-stack">${col(t('mc.gpu', 'Select by graphics card'), 'gpu')}${col(t('mc.cpu', 'Select by processor'), 'cpu')}</div>
  </div></div>`;
}
function megaParts() {
  const block = g => `<div class="mega-group"><span class="eyebrow">${L(GROUPS[g])}</span><ul>${CATEGORIES.filter(c => c.group === g).map(c =>
    `<li><a href="shop.html?cat=${c.id}"><span>${L(c)}</span><em>${catCount(c.id)}</em></a></li>`).join('')}</ul></div>`;
  return `<div class="mega" id="mega-parts"><div class="container mega-in mega-in-parts">
    ${block('components')}${block('peripherals')}${block('devices')}
    <a class="mega-feature mega-cfg" href="configure.html" style="--ca:${ACCENT_HEX.gold}">
      ${mediaHTML({ kind: 'gpu', length: 3.3 }, { size: 420, alt: 'Graphics card' })}
      <span class="eyebrow">${t('mega.builder', 'PC builder')}</span><strong>${t('mega.cfgTitle', 'Build it part by part')}</strong>
      <span class="muted">${t('mega.cfgText', 'Live compatibility checks and pricing in your currency.')}</span>
      <span class="btn btn-sm btn-gold">${t('nav.configure', 'Configure')} ${ICON.arrow}</span>
    </a></div></div>`;
}

function renderHeader() {
  const h = $('#site-header'); if (!h) return;
  const m = market();
  h.innerHTML = `
  <div class="topbar"><div class="container topbar-in">
    <button class="tb-btn tb-loc" data-open-locale="country" aria-haspopup="dialog">${ICON.pin}<span class="tb-k">${t('tb.deliver', 'Deliver to')}</span><b class="tb-country" data-country-label>${esc(m.countryName)}</b><b class="tb-code" data-country-code>${m.country}</b></button>
    <div class="tb-end">
      <nav class="tb-help" aria-label="${t('tb.help', 'Help')}"><a href="shipping.html">${t('tb.ship', 'Shipping')}</a><a href="page.html?id=warranty">${t('foot.warrantyOnly', 'Warranty')}</a><a href="page.html?id=returns">${t('tb.returns', 'Returns')}</a></nav>
      <span class="tb-sep" aria-hidden="true"></span>
      <button class="tb-btn tb-loc" data-open-locale="currency" aria-haspopup="dialog"><span class="tb-k">${t('tb.currency', 'Currency')}</span><b data-cur-label>${m.cur}</b>${ICON.chev}</button>
      <button class="tb-btn tb-loc" data-open-locale="language" aria-haspopup="dialog">${ICON.globe}<b>${esc(langInfo().name)}</b>${ICON.chev}</button>
    </div>
  </div></div>
  <nav class="nav" aria-label="Main"><div class="container nav-in">
    <a class="brand" href="index.html" aria-label="${BRAND.name}">${LOGO}<span>${BRAND.name}</span></a>
    <ul class="menu">
      <li data-mega="pcs"><a href="shop.html?cat=gaming-pcs">${t('nav.gaming', 'Gaming PCs')}${ICON.chev}</a></li>
      <li><a href="shop.html?cat=workstations">${t('nav.work', 'Workstations')}</a></li>
      <li><a href="server.html">${t('nav.servers', 'Servers')}</a></li>
      <li data-mega="catalog"><a href="shop.html?cat=systems">${t('nav.catalog', 'Catalog')}${ICON.chev}</a></li>
      <li data-mega="parts"><a href="shop.html?cat=components">${t('nav.components', 'Components')}${ICON.chev}</a></li>
      <li><a href="shop.html?cat=laptops">${t('nav.laptops', 'Laptops')}</a></li>
      <li><a href="shop.html?cat=luxury-phones">${t('nav.lux', 'Luxury phones')}</a></li>
      <li><a href="shop.html?cat=peripherals">${t('nav.peripherals', 'Peripherals')}</a></li>
    </ul>
    <div class="nav-actions">
      <a class="btn btn-sm btn-gold nav-cfg" href="configure.html">${t('nav.configure', 'Configure')}</a>
      <button class="icon-btn" data-open-search aria-label="${t('a11y.search', 'Search')}">${ICON.search}</button>
      <button class="icon-btn hide-sm" data-toast="${t('toast.account', 'Accounts, wishlists and saved builds connect to the backend in production.')}" aria-label="${t('a11y.account', 'Account')}">${ICON.user}</button>
      <button class="icon-btn cart-btn" data-open-cart aria-label="${t('a11y.cart', 'Cart')}">${ICON.bag}<span class="cart-count" data-cart-count>0</span></button>
      <button class="icon-btn burger" data-open-menu aria-label="${t('a11y.menu', 'Menu')}"><i></i><i></i></button>
    </div>
  </div>${megaPCs()}${megaCatalog()}${megaParts()}</nav>`;

  // Mega menus: hover-intent on desktop, keyboard via focus.
  $$('[data-mega]', h).forEach(li => {
    const panel = $(`#mega-${li.dataset.mega}`, h); let timer;
    const open = () => { clearTimeout(timer); $$('.mega.open', h).forEach(x => x !== panel && x.classList.remove('open')); panel.classList.add('open'); h.classList.add('mega-open'); hydrateMedia(panel); };
    const close = () => { timer = setTimeout(() => { panel.classList.remove('open'); if (!$('.mega.open', h)) h.classList.remove('mega-open'); }, 140); };
    li.addEventListener('mouseenter', open); li.addEventListener('mouseleave', close);
    panel.addEventListener('mouseenter', () => clearTimeout(timer)); panel.addEventListener('mouseleave', close);
    li.addEventListener('focusin', open); panel.addEventListener('focusout', e => !panel.contains(e.relatedTarget) && close());
  });
}

// Popular searches — shown in the search panel and the footer; only searches that find products are listed
const POPULAR = ['RTX 5090', 'RTX 5080', 'RTX 5070 Ti', 'RX 9070 XT', 'Gaming laptop', '9800X3D', 'Core Ultra 9', 'OLED monitor', '240Hz', 'Wireless headset',
  'Gaming mouse', 'DDR5 32GB', '2TB SSD', '360 liquid cooler', 'IronWolf', 'iPhone 17 Pro', 'Osiris'];
let popularCache = null;
export const popularSearches = () => (popularCache ||= POPULAR.filter(q => search(q, PRODUCTS).length > 0));

// Footer: the whole store in five columns (grouped like a flagship store's sitemap), then popular searches,
// payment methods and the bottom bar. Every link goes to a real page.
function renderFooter() {
  const f = $('#site-footer'); if (!f) return;
  const group = (title, links) => `<div class="foot-group"><h4>${title}</h4><ul>${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul></div>`;
  const catLink = id => [`shop.html?cat=${id}`, esc(L(cat(id) || { en: id }) || id)];   // names (and Arabic) from the catalogue
  const cols = [
    [group(t('nav.gaming', 'Gaming PCs'), [['shop.html?cat=gaming-pcs', t('foot.allModels', 'All models')], ['index.html#pantheon', t('foot.series', 'Compare the series')],
        ['configure.html', t('foot.configurator', 'Configurator')], ['shop.html?cat=gaming-pcs&help=1', t('mc.help', 'Help me choose')], ['configure.html?mode=guided', t('foot.ka', 'Build with Ka')]]),
     group(t('nav.work', 'Workstations'), [['shop.html?cat=workstations', t('foot.allModels', 'All models')], ['configure.html', t('foot.configurator', 'Configurator')],
        ['page.html?id=business#studios', t('foot.studios', 'For studios & engineering')]])],
    [group(t('nav.servers', 'Servers & AI'), [['shop.html?cat=servers', t('foot.allServers', 'All servers')], ['server.html', t('foot.serverCfg', 'Server configurator')]]),
     group(t('nav.components', 'Components'), [catLink('graphics-cards'), catLink('processors'),
        catLink('motherboards'), catLink('memory'), catLink('storage'),
        catLink('hdd'), catLink('power-supplies'), catLink('cases'), catLink('cooling')])],
    [group(t('foot.peripherals', 'Peripherals'), [catLink('monitors'), catLink('keyboards'), catLink('mice'),
        catLink('headsets'), catLink('keyboard-mouse-sets'), catLink('gaming-chairs')]),
     group(t('foot.devices', 'Devices'), [catLink('laptops'), catLink('luxury-phones')])],
    [group(t('foot.services', 'Services'), [['page.html?id=services', t('foot.allServices', 'All services')], ['page.html?id=services#upgrades', t('sv.1t', 'Upgrades')],
        ['page.html?id=services#maintenance', t('sv.2t', 'Maintenance')], ['page.html?id=services#trade-in', t('sv.4t', 'Trade-in')], ['page.html?id=services#customisation', t('sv.3t', 'Customisation')]]),
     group(t('foot.buyers', 'For buyers'), [['shipping.html', t('foot.payDelivery', 'Payment & delivery')], ['page.html?id=warranty', t('foot.warrantyOnly', 'Warranty')],
        ['page.html?id=returns', t('foot.returns', 'Returns & exchange')], ['index.html#faq', t('foot.faq', 'FAQ')]])],
    [group(t('foot.company', 'Company'), [['page.html?id=about', t('foot.aboutUs', 'About us')], ['page.html?id=about#contact', t('foot.contact', 'Contact')],
        ['index.html#atelier', t('foot.atelier', 'Custom atelier')], ['index.html#news', t('foot.news', 'News')]]),
     group(t('foot.business', 'For business'), [['page.html?id=business', t('foot.corporate', 'Corporate orders')], ['page.html?id=business#esports', t('foot.clubs', 'Game clubs & esports')],
        ['page.html?id=business#servers', t('nav.servers', 'Servers & AI')]])],
  ];
  f.innerHTML = `<div class="container">
    <div class="foot-top">
      <div class="foot-brand">
        <a class="brand" href="index.html">${LOGO}<span>${BRAND.name}</span></a>
        <p>${tr(BRAND.tagline, BRAND.taglineAr)} ${t('foot.about', 'Hand-built PCs, workstations and servers from Dubai — plus the components, phones and gear around them.')}</p>
        <form class="news" data-newsletter><label class="sr-only" for="nl">${t('foot.email', 'Email address')}</label>
          <input id="nl" type="email" required placeholder="${t('foot.email', 'Email address')}"><button class="btn btn-sm btn-gold">${t('foot.subscribe', 'Subscribe')}</button></form>
      </div>
      <nav class="foot-map" aria-label="${t('foot.sitemap', 'Site map')}">${cols.map(c => `<div class="foot-col">${c.join('')}</div>`).join('')}</nav>
    </div>
    <div class="foot-popular"><h4>${t('search.popular', 'Popular searches')}</h4><div class="foot-chips">${popularSearches().map(q => `<a class="chip" href="shop.html?q=${encodeURIComponent(q)}">${esc(q)}</a>`).join('')}</div></div>
    <div class="foot-pay">${PAYMENTS.map(p => `<span class="pill">${t('pay.' + p.key, p.en)}</span>`).join('')}</div>
    <div class="foot-bottom">
      <span>© ${new Date().getFullYear()} ${BRAND.name}. ${t('foot.rights', 'Prototype — product data and prices are samples.')}</span>
      <span class="foot-credit">${t('foot.data', 'Product data and images: Icecat')}</span>
      <div class="foot-ctrl"><button class="tb-btn" data-open-locale="country">${ICON.pin}<span data-market-label>${market().country} · ${market().cur}</span></button><button class="tb-btn" data-open-locale="language">${ICON.globe}<span>${esc(langInfo().name)}</span></button></div>
    </div></div>`;
}

function renderOverlays() {
  const wrap = document.createElement('div');
  const cs = countries(), m = market();
  const cBtn = x => `<button type="button" class="loc-opt" role="radio" aria-checked="${x.code === m.country}" data-loc-country="${x.code}" data-name="${esc(x.name.toLowerCase())}"><b>${x.code}</b><span>${esc(x.name)}</span></button>`;
  const curBtn = c => `<button type="button" class="loc-opt" role="radio" aria-checked="${c === m.cur}" data-loc-cur="${c}" data-name="${esc(currencyName(c).toLowerCase())}"><b>${c}</b><span>${esc(currencyName(c))}</span></button>`;
  const langBtn = l => `<button type="button" class="loc-opt loc-lang" role="radio" aria-checked="${l.code === getLang()}" data-loc-lang="${l.code}"><span lang="${l.code}" dir="${l.dir || 'ltr'}">${esc(l.name)}</span><small>${esc(langLabel(l.code))}</small></button>`;
  const locDialog = `
  <dialog class="modal loc-modal" id="locale-modal" aria-labelledby="loc-h">
    <header><h3 id="loc-h">${t('loc.title', 'Delivery, currency & language')}</h3><button class="icon-btn" data-close-modal aria-label="${t('a11y.close', 'Close')}">${ICON.close}</button></header>
    <div class="loc-tabs" role="tablist">
      <button type="button" role="tab" data-loc-tab="country" aria-selected="true">${ICON.pin}<span>${t('tb.deliver', 'Deliver to')}</span><small data-country-label>${esc(m.countryName)}</small></button>
      <button type="button" role="tab" data-loc-tab="currency" aria-selected="false"><span class="loc-cur-ic" aria-hidden="true">¤</span><span>${t('tb.currency', 'Currency')}</span><small data-cur-label>${m.cur}</small></button>
      <button type="button" role="tab" data-loc-tab="language" aria-selected="false">${ICON.globe}<span>${t('loc.lang', 'Language')}</span><small>${esc(langInfo().name)}</small></button>
    </div>
    <div class="loc-body">
      <section class="loc-pane" data-loc-pane="country">
        <label class="loc-search">${ICON.search}<input type="search" data-loc-filter="country" autocomplete="off" placeholder="${t('loc.findCountry', 'Search 200+ countries')}"></label>
        <p class="loc-h">${t('loc.gcc', 'Gulf')}</p><div class="loc-grid" role="radiogroup">${cs.gcc.map(cBtn).join('')}</div>
        <p class="loc-h">${t('loc.world', 'Worldwide')}</p><div class="loc-grid" role="radiogroup">${cs.world.map(cBtn).join('')}</div>
        <p class="loc-none" data-loc-empty hidden>${t('loc.noMatch', 'No country by that name.')}</p>
        <p class="loc-note">${t('loc.noShip', 'We can’t deliver to {list}.', { list: cs.blocked.map(x => esc(x.name)).join(', ') })} <a href="shipping.html#where">${t('loc.why', 'Why')}</a></p>
      </section>
      <section class="loc-pane" data-loc-pane="currency" hidden>
        <label class="loc-search">${ICON.search}<input type="search" data-loc-filter="currency" autocomplete="off" placeholder="${t('loc.findCur', 'Search currencies')}"></label>
        <div class="loc-grid" role="radiogroup">${Object.keys(CURRENCIES).map(curBtn).join('')}</div>
        <p class="loc-note">${t('loc.curNote', 'Tax, delivery and duties follow the country you deliver to. Exchange rates are illustrative in this prototype.')}</p>
      </section>
      <section class="loc-pane" data-loc-pane="language" hidden>
        <div class="loc-grid loc-langs" role="radiogroup">${LANGS.map(langBtn).join('')}</div>
        <p class="loc-note">${t('loc.langNote', 'Product names and the makers’ own spec sheets stay as the brand writes them.')}</p>
      </section>
    </div>
  </dialog>`;
  const mobileLinks = [
    ['shop.html?cat=gaming-pcs', t('nav.gaming', 'Gaming PCs')], ['shop.html?cat=workstations', t('nav.work', 'Workstations')], ['shop.html?cat=servers', t('nav.servers', 'Servers')],
    ['shop.html?cat=components', t('nav.components', 'Components')], ['shop.html?cat=laptops', t('nav.laptops', 'Laptops')], ['shop.html?cat=luxury-phones', t('nav.lux', 'Luxury phones')],
    ['shop.html?cat=peripherals', t('nav.peripherals', 'Peripherals')], ['configure.html', t('nav.configure', 'Configure')]];
  wrap.innerHTML = `
  <aside class="drawer" id="cart" aria-hidden="true"><div class="scrim" data-close></div>
    <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="${t('cart.title', 'Your cart')}">
      <header class="drawer-head"><h3>${t('cart.title', 'Your cart')}</h3><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></header>
      <div class="drawer-body" data-cart-items></div><footer class="drawer-foot" data-cart-foot></footer>
    </div></aside>
  <div class="search" id="search" aria-hidden="true"><div class="scrim" data-close></div>
    <div class="search-panel" role="dialog" aria-modal="true" aria-label="${t('a11y.search', 'Search')}">
      <div class="search-bar">${ICON.search}<input type="search" autocomplete="off" data-search-input placeholder="${t('search.ph', 'Search PCs, parts, phones…')}"><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
      <div class="search-hints"><h4>${t('search.popular', 'Popular searches')}</h4><div>${popularSearches().map(x => `<button class="chip" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>
      <div class="search-results" data-search-results></div>
    </div></div>
  <div class="mmenu" id="mmenu" aria-hidden="true"><div class="scrim" data-close></div>
    <div class="mmenu-panel" role="dialog" aria-modal="true">
      <div class="mmenu-head"><a class="brand" href="index.html">${LOGO}<span>${BRAND.name}</span></a><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
      <nav class="mmenu-links">${mobileLinks.map(([h, l], i) => `<a href="${h}" style="--i:${i}">${l}${ICON.arrow}</a>`).join('')}</nav>
      <div class="mmenu-series">${MEGA_SERIES.map(k => `<a href="shop.html?series=${k}">${glyph(SERIES[k].glyph, { size: 22 })}<span>${L(SERIES[k], 'name')}</span></a>`).join('')}</div>
      <div class="mmenu-foot"><button class="tb-btn" data-open-locale="country">${ICON.pin}<span data-market-label>${market().country} · ${market().cur}</span></button><button class="tb-btn" data-open-locale="language">${ICON.globe}<span>${esc(langInfo().name)}</span></button></div>
    </div></div>
  ${locDialog}
  <div class="toasts" aria-live="polite"></div>`;
  document.body.append(...wrap.children);
}

// ── Delivery / currency / language dialog ────────────────────────────────────
const fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
let langNames = null;
const langLabel = c => { try { langNames ||= new Intl.DisplayNames([getLang(), 'en'], { type: 'language' }); return langNames.of(c === 'zh' ? 'zh-Hans' : c) || c; } catch { return c; } };
function locTab(k) {
  $$('[data-loc-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.locTab === k));
  $$('[data-loc-pane]').forEach(p => { p.hidden = p.dataset.locPane !== k; });
}
function openLocale(k = 'country') {
  const d = $('#locale-modal'); if (!d) return;
  locTab(k); d.showModal();
  const sel = $(`[data-loc-pane="${k}"] [aria-checked="true"]`, d); sel?.scrollIntoView({ block: 'center' });
  if (finePointer) $(`[data-loc-pane="${k}"] [data-loc-filter]`, d)?.focus();
}

// ── Overlays open/close ─────────────────────────────────────────────────────
let lastFocus = null;
export function openLayer(id) {
  const el = document.getElementById(id); if (!el) return;
  lastFocus = document.activeElement; el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
  document.documentElement.classList.add('locked'); lenis?.stop();
  setTimeout(() => (el.querySelector('input, button, a') || el).focus({ preventScroll: true }), 60);
}
export function closeLayers() {
  $$('.drawer.open, .search.open, .mmenu.open').forEach(el => { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); });
  document.documentElement.classList.remove('locked'); lenis?.start(); lastFocus?.focus?.({ preventScroll: true });
}

// ── Cart ────────────────────────────────────────────────────────────────────
const CART_KEY = 'cart.v1';
let items = []; try { items = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch {}
const saveCart = () => { localStorage.setItem(CART_KEY, JSON.stringify(items)); renderCart(); };
export const cart = {
  get items() { return items; },
  add(item) { const ex = items.find(i => i.key === item.key); if (ex) ex.qty += item.qty || 1; else items.push({ qty: 1, ...item }); saveCart(); },
  setQty(key, q) { const it = items.find(i => i.key === key); if (!it) return; it.qty = Math.max(0, Math.min(10, q)); if (!it.qty) items = items.filter(i => i !== it); saveCart(); },
  remove(key) { items = items.filter(i => i.key !== key); saveCart(); },
  count: () => items.reduce((n, i) => n + i.qty, 0),
  subtotal: () => items.reduce((s, i) => s + i.price * i.qty, 0),
};
export function addProduct(p, variant) {
  cart.add({ key: p.id + (variant ? '|' + variant.sku : ''), id: p.id, name: p.name, href: `product.html?id=${p.id}`,
    sub: variant ? `${variant.color} · ${variant.storage}` : p.short, price: variant?.price ?? p.price, sku: variant?.sku || p.sku,
    media: variant ? { ...p.media, c1: variant.c1, c2: variant.c2 } : p.media });
}
export function totals(sub, m = market()) {
  const ship = !sub || m.ship === 0 || (m.freeShip && sub >= m.freeShip) ? 0 : m.ship;
  const tax = m.incl ? (sub + ship) * m.vat : 0;
  return { sub, ship, tax, total: sub + ship + tax };
}
export function renderCart() {
  const n = cart.count();
  $$('[data-cart-count]').forEach(el => { el.textContent = n; el.classList.toggle('has', n > 0); });
  const body = $('[data-cart-items]'), foot = $('[data-cart-foot]'); if (!body) return;
  if (!items.length) {
    body.innerHTML = `<div class="cart-empty">${glyph('ankh', { size: 48 })}<p>${t('cart.empty', 'Your cart is empty.')}</p><a class="btn btn-gold" href="configure.html">${t('cta.configure', 'Configure your PC')} ${ICON.arrow}</a></div>`;
    foot.innerHTML = ''; return;
  }
  body.innerHTML = items.map(i => `<div class="cart-item">
      <a class="cart-thumb" href="${i.href}">${mediaHTML(i.media, { size: 240, alt: i.name })}</a>
      <div class="cart-info"><a href="${i.href}" class="cart-name">${esc(i.name)}</a><span class="muted">${esc(i.sub || '')}</span>
        <div class="qty"><button data-qty="${esc(i.key)}" data-d="-1" aria-label="−">${ICON.minus}</button><span>${i.qty}</span><button data-qty="${esc(i.key)}" data-d="1" aria-label="+">${ICON.plus}</button>
        <button class="rm" data-rm="${esc(i.key)}" aria-label="${t('cart.remove', 'Remove')}">${ICON.trash}</button></div></div>
      <strong data-price="${i.price * i.qty}">${money(i.price * i.qty)}</strong></div>`).join('');
  const m = market(), tt = totals(cart.subtotal());
  const left = m.freeShip ? Math.max(0, m.freeShip - tt.sub) : 0;
  foot.innerHTML = `
    ${m.freeShip ? `<div class="ship-bar"><span>${left ? t('cart.toFree', '{x} away from free delivery', { x: money(left) }) : t('cart.free', 'Free insured delivery unlocked')}</span><i style="--p:${Math.min(1, tt.sub / m.freeShip)}"></i></div>` : ''}
    <dl class="totals">
      <dt>${t('cart.sub', 'Subtotal')}</dt><dd>${money(tt.sub)}</dd>
      <dt>${t('cart.ship', 'Delivery')}</dt><dd>${tt.ship ? money(tt.ship) : t('cart.freeShort', 'Free')}</dd>
      ${m.incl ? '' : `<dt>${esc(m.tax)}</dt><dd>${t('cart.atCheckout', 'At checkout')}</dd>`}
      <dt class="grand">${t('cart.total', 'Total')}</dt><dd class="grand">${money(tt.total, { tax: false })}</dd>
    </dl>
    ${m.incl && m.vat ? `<p class="muted small">${t('cart.vatIncl', 'Includes {tax} of {x}', { tax: m.tax, x: money(tt.tax, { tax: false }) })}</p>` : ''}
    ${m.tabby ? `<p class="tabby">${t('cart.tabby', 'or 4 interest-free payments of {x} with Tabby', { x: money(tt.total / 4, { tax: false }) })}</p>` : ''}
    <button class="btn btn-gold btn-block" data-toast="${t('toast.checkout', 'Checkout connects to card, bank transfer, crypto, Apple Pay and Google Pay in production.')}">${t('cart.checkout', 'Secure checkout')} ${ICON.arrow}</button>`;
  hydrateMedia(body);
}
export function flyToCart(from) {
  const target = $('.cart-btn');
  const bump = () => { target?.classList.remove('bump'); void target?.offsetWidth; target?.classList.add('bump'); };
  if (!from || !target || reduceMotion) return bump();
  const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
  const ghost = from.cloneNode(true); ghost.classList.add('fly');
  Object.assign(ghost.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * .45}px, ${dy * .45 - 140}px) scale(.55)`, opacity: 1, offset: .5 },
    { transform: `translate(${dx}px, ${dy}px) scale(.06)`, opacity: .3 },
  ], { duration: 850, easing: 'cubic-bezier(.55,0,.25,1)' }).onfinish = () => { ghost.remove(); bump(); };
}

// ── Toast ───────────────────────────────────────────────────────────────────
export function toast(msg) {
  const box = $('.toasts'); if (!box) return;
  const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = `${ICON.check}<span>${esc(msg)}</span>`;
  box.append(el); requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 500); }, 3200);
}

// ── Search ──────────────────────────────────────────────────────────────────
function runSearch(q) {
  const box = $('[data-search-results]'); if (!box) return;
  if (!q.trim()) { box.innerHTML = ''; return; }
  const all = search(q, PRODUCTS), res = all.slice(0, 7);
  box.innerHTML = res.length ? res.map(p => `<a class="sr" href="product.html?id=${p.id}">
      <span class="sr-thumb">${mediaHTML(p.media, { size: 200, alt: p.name })}</span>
      <span class="sr-text"><strong>${esc(p.name)}</strong><small>${esc(L(cat(p.cat)))} · ${esc(p.short || '')}</small></span>
      <span class="sr-price">${p.price == null ? '' : `<span data-price="${p.price}">${money(p.price)}</span>`}</span></a>`).join('')
      + `<a class="sr-all" href="shop.html?q=${encodeURIComponent(q)}">${t('search.all', 'See all {n} results', { n: all.length })} ${ICON.arrow}</a>`
    : `<p class="sr-none">${t('search.none', 'No matches. Try a model number like “5080” or a brand.')}</p>`;
  hydrateMedia(box);
}

// ── Page transitions (circular reveal from the click point) ────────────────
function initVeil() {
  const v = document.createElement('div'); v.className = 'veil'; v.innerHTML = `<div class="veil-mark">${LOGO}</div>`; document.body.append(v);
  if (sessionStorage.getItem('veil')) {
    sessionStorage.removeItem('veil'); v.classList.add('cover');
    requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add('out')));
    setTimeout(() => v.classList.remove('cover', 'out'), 1000);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href'); if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) { if (url.hash) { e.preventDefault(); lenis ? lenis.scrollTo(url.hash, { offset: -80 }) : $(url.hash)?.scrollIntoView({ behavior: 'smooth' }); } return; }
    e.preventDefault(); closeLayers();
    v.style.setProperty('--vx', e.clientX + 'px'); v.style.setProperty('--vy', e.clientY + 'px'); v.classList.add('in');
    sessionStorage.setItem('veil', '1');
    setTimeout(() => (location.href = url.href), reduceMotion ? 0 : 520);
  });
  addEventListener('pageshow', e => e.persisted && v.classList.remove('in'));
}

// ── Smooth scroll + header state ────────────────────────────────────────────
export let lenis = null;
function initScroll() {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (!reduceMotion && Lenis) {
    lenis = window.__lenis = new Lenis({ lerp: .1, smoothWheel: true });
    if (ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    if (gsap) { gsap.ticker.add(time => lenis.raf(time * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = tm => { lenis.raf(tm); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  const h = $('#site-header'); let last = 0;
  const onScroll = () => { const y = scrollY; h?.classList.toggle('scrolled', y > 24); h?.classList.toggle('tuck', y > last && y > 240 && !h.classList.contains('mega-open')); last = y; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}

// ── Reveal system: word-by-word blur rise (from the Motion Design rules) ───
export function splitWords(el) {
  if (el.dataset.splitDone) return; el.dataset.splitDone = 1;
  let i = +(el.dataset.splitStart || 0);
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) frag.append(part);
        else { const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = part; frag.append(s); }
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR' && !n.classList.contains('no-split')) walk(n);
  });
  walk(el); el.classList.add('is-split');
}
const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
export function initReveals(root = document) {
  $$('[data-split]', root).forEach(splitWords);
  $$('[data-stagger]', root).forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));
  $$('[data-split]:not([data-manual]), [data-rise], [data-stagger]', root).forEach(el => rio.observe(el));
}

// ── Tilt + light-follow on cards ────────────────────────────────────────────
function initTilt() {
  if (!finePointer || reduceMotion) return;
  document.addEventListener('pointermove', e => {
    const el = e.target.closest?.('.tilt'); if (!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', ((.5 - y) * 7).toFixed(2) + 'deg'); el.style.setProperty('--ry', ((x - .5) * 9).toFixed(2) + 'deg');
    el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    const el = e.target.closest?.('.tilt'); if (el && !el.contains(e.relatedTarget)) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); }
  });
  // PC cards play their 360° film on hover (loaded on first hover only).
  document.addEventListener('pointerover', e => {
    const m = e.target.closest?.('.card-media[data-video]'); if (!m || m.contains(e.relatedTarget)) return;
    let v = m.querySelector('video');
    const once = m.hasAttribute('data-once');   // assembly film: plays from the start and rests on the powered-on frame
    if (!v) { v = Object.assign(document.createElement('video'), { muted: true, loop: !once, playsInline: true, preload: 'auto', src: m.dataset.video, className: 'card-video' }); v.setAttribute('aria-hidden', 'true'); m.prepend(v); }
    if (once && (v.ended || v.currentTime > 0)) v.currentTime = 0;
    v.play().then(() => m.classList.add('playing')).catch(() => {});
  });
  document.addEventListener('pointerout', e => {
    const m = e.target.closest?.('.card-media[data-video]'); if (!m || m.contains(e.relatedTarget)) return;
    m.classList.remove('playing'); setTimeout(() => !m.classList.contains('playing') && m.querySelector('video')?.pause(), 500);
  });
}

// Film element for a product (seamless loop; black studio background blends into the page via `screen`).
export const filmHTML = (p, cls = '') => p.video ? `<video class="film ${cls}" src="${p.video.src}" poster="${p.video.poster}" autoplay muted loop playsinline preload="auto" aria-label="${esc(p.name)} — 360°"></video>` : '';

export function animateNumber(el, to, fmt) {
  const from = el.dataset.val == null ? to : +el.dataset.val; el.dataset.val = to;
  if (reduceMotion || from === to) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), d = 750;
  const step = now => { const k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// ── Global delegated events ─────────────────────────────────────────────────
function bindGlobal() {
  let st;
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-open-search],[data-open-cart],[data-open-menu],[data-open-market],[data-open-locale],[data-loc-tab],[data-loc-country],[data-loc-cur],[data-loc-lang],[data-close-modal],[data-lang-toggle],[data-close],[data-add],[data-toast],[data-acc],[data-qty],[data-rm],[data-market],[data-q]');
    if (!el) return;
    if (el.matches('[data-open-search]')) { openLayer('search'); }
    else if (el.matches('[data-open-cart]')) { renderCart(); openLayer('cart'); }
    else if (el.matches('[data-open-menu]')) openLayer('mmenu');
    else if (el.matches('[data-open-market],[data-open-locale]')) { closeLayers(); openLocale(el.dataset.openLocale || 'country'); }
    else if (el.matches('[data-loc-tab]')) locTab(el.dataset.locTab);
    else if (el.matches('[data-loc-country]')) {
      setCountry(el.dataset.locCountry); el.closest('dialog')?.close();
      toast(t('toast.country', 'Delivering to {country} · prices in {cur}', { country: market().countryName, cur: market().cur }));
    }
    else if (el.matches('[data-loc-cur]')) { setCurrency(el.dataset.locCur); el.closest('dialog')?.close(); toast(t('toast.cur', 'Prices now in {cur}', { cur: `${currencyName(market().cur)} (${market().cur})` })); }
    else if (el.matches('[data-loc-lang]')) { if (el.dataset.locLang === getLang()) { el.closest('dialog')?.close(); return; } setLang(el.dataset.locLang); sessionStorage.setItem('veil', '1'); location.reload(); }
    else if (el.matches('[data-close-modal]')) el.closest('dialog')?.close();
    else if (el.matches('[data-market]')) { setMarket(el.dataset.market); $$('[data-market]').forEach(b => b.classList.toggle('on', b.dataset.market === el.dataset.market)); el.closest('dialog')?.close(); toast(t('toast.country', 'Delivering to {country} · prices in {cur}', { country: market().countryName, cur: market().cur })); }
    else if (el.matches('[data-lang-toggle]')) { setLang(isAr() ? 'en' : 'ar'); sessionStorage.setItem('veil', '1'); location.reload(); }
    else if (el.matches('[data-close]')) closeLayers();
    else if (el.matches('[data-add]')) {
      const p = byId(el.dataset.add); if (!p) return;
      addProduct(p, p.variants?.[0]); flyToCart(el.closest('.card')?.querySelector('.media') || el);
      toast(t('toast.added', 'Added to cart: {name}', { name: p.name }));
    }
    else if (el.matches('[data-toast]')) { e.preventDefault(); toast(el.dataset.toast); }
    else if (el.matches('[data-acc]')) { const open = el.getAttribute('aria-expanded') === 'true'; if (el.closest('[data-acc-single]')) $$('[data-acc]', el.closest('[data-acc-single]')).forEach(b => b.setAttribute('aria-expanded', 'false')); el.setAttribute('aria-expanded', String(!open)); }
    else if (el.matches('[data-qty]')) { const it = items.find(i => i.key === el.dataset.qty); it && cart.setQty(it.key, it.qty + +el.dataset.d); }
    else if (el.matches('[data-rm]')) cart.remove(el.dataset.rm);
    else if (el.matches('[data-q]')) { const inp = $('[data-search-input]'); inp.value = el.dataset.q; runSearch(inp.value); inp.focus(); }
  });
  $('#locale-modal')?.addEventListener('click', e => { if (e.target.id === 'locale-modal') e.target.close(); });
  document.addEventListener('input', e => {   // live filter for countries and currencies (name or code, any accents)
    const f = e.target.closest('[data-loc-filter]'); if (!f) return;
    const q = fold(f.value), pane = f.closest('.loc-pane'); let shown = 0;
    $$('.loc-opt', pane).forEach(b => { const hit = !q || fold(b.dataset.name || '').includes(q) || (b.dataset.locCountry || b.dataset.locCur || '').toLowerCase() === q; b.hidden = !hit; shown += hit; });
    $$('.loc-h', pane).forEach(h => { h.hidden = !!q; });
    const empty = $('[data-loc-empty]', pane); if (empty) empty.hidden = shown > 0;
  });
  document.addEventListener('input', e => { if (e.target.matches('[data-search-input]')) { clearTimeout(st); st = setTimeout(() => runSearch(e.target.value), 70); } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLayers();
    if ((e.key === '/' && !/input|textarea/i.test(document.activeElement?.tagName)) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openLayer('search'); }
    if (e.key === 'Enter' && e.target.matches?.('[data-search-input]') && e.target.value.trim()) location.href = `shop.html?q=${encodeURIComponent(e.target.value.trim())}`;
  });
  document.addEventListener('submit', e => { if (e.target.matches('[data-newsletter]')) { e.preventDefault(); e.target.reset(); toast(t('toast.news', 'Thanks — you are on the list.')); } });
}

export function initPage() {
  const html = document.documentElement;
  html.classList.add('js'); if (!reduceMotion) html.classList.add('motion');
  renderHeader(); renderFooter(); renderOverlays();
  applyI18n();
  // brand name has one source of truth (config.js BRAND.name): page titles and [data-brand] text follow it
  document.title = document.title.split('SEKHEM').join(BRAND.name); $$('[data-brand]').forEach(el => (el.textContent = BRAND.name));
  initScroll(); initVeil(); initReveals(); initTilt(); bindGlobal();
  renderCart(); refreshPrices(); hydrateMedia();
  // motion layer (GSAP + ScrollTrigger + Lenis, React Bits ports) starts once the page script has rendered its content
  if (window.gsap) import('./motion.js').then(m => setTimeout(m.initMotion, 0)).catch(e => console.warn('motion', e));
}

export { t, tr, L as loc, glyph, CATEGORIES, SERIES, PRODUCTS, byId, fromPrice };
