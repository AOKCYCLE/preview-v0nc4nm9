// Shared site chrome + motion system: header/mega menu, footer, market & currency, cart,
// search, page transitions, word reveals, tilt cards, lazy 3D product media.
import { BRAND, MARKETS, DEFAULT_MARKET, PAYMENTS, PAY_MARKS, TABBY, NO_SHIP, CURRENCIES, COUNTRY_CURRENCY, PARTNER_ICONS, COUNTRY_SITES } from './config.js?v=e3ae331418';
import { t, tr, tx, getLang, setLang, applyI18n, numLocale, langInfo, LANGS } from './i18n.js?v=e3ae331418';
import { reprice } from './catalog.js?v=e3ae331418';
import { shelfNet, shelfCat } from './pricing.js?v=e3ae331418';
import { CATEGORIES, GROUPS, SERIES, PRODUCTS, byId, byNumber, idOfNumber, NUMBER_QUERY, seriesProducts, fromPrice, cat, catCount, PC_FINDER, pcMatches, TIERS, OFF_LIST, SEARCHABLE, pageOf } from './catalog.js?v=e3ae331418';
import * as CATALOG from './catalog.js?v=e3ae331418';   // CATALOG.PX: every photo's sizes (read this way so an older catalog.js still loads)
import { glyph, LOGO, wordmark, productSVG, phoneArt, ACCENT_HEX } from './art.js?v=e3ae331418';
import { search } from './search.js?v=e3ae331418';
import { REMOTE, PROCESSING_FEE } from './config.js?v=e3ae331418';
import { track, gaItem } from './track.js?v=e3ae331418';
import { cmpCount, inCmp, toggleCmp, CMP_MAX } from './compare.js?v=e3ae331418';
import { serverChoices, formLabel, socketsLabel, SERVER_LINES } from './server-facts.js?v=e3ae331418';   // the Servers menu (owner, 2026-11-29)

// The server writes a storefront page's <title> for search engines (backend/seo.py marks it data-seo). In English
// it stays: page scripts that set document.title (product.js, shop.js…) leave it as Google indexed it.
{ const seoTitle = document.querySelector('title[data-seo]');
  if (seoTitle && getLang() === 'en') Object.defineProperty(document, 'title', { configurable: true, get: () => seoTitle.textContent, set() {} }); }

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
  chart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 20v-8M10 20V5M15 20v-6M20 20V9"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  user: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.3 7.5-5.3s6.1 1.7 7.5 5.3"/></svg>',
  bag: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  arrow: '<svg class="arr" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ext: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  globe: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 21s-6.5-5.7-6.5-11.2a6.5 6.5 0 0113 0C18.5 15.3 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/></svg>',
  heart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.5 15.4 12 20 12 20z"/></svg>',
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
// ── Country websites (owner, 2026-11-29, after microless.com) ─────────────────────────────────────────────────────
// uae.giltro.com, ksa.giltro.com, eg.giltro.com … open in that country: its currency, prices with its tax, delivery.
// giltro.com sends a visitor to their country's site; choosing another country moves to that site, and the cart,
// language and currency come along (each address keeps its own browser storage). Off giltro.com (this PC, the preview)
// nothing changes.
const SITES = COUNTRY_SITES, HOST = (location.hostname || '').toLowerCase();
const ON_SITE = !!SITES?.domain && (HOST === SITES.domain || HOST.endsWith('.' + SITES.domain));
const HOST_LABEL = ON_SITE && HOST !== SITES.domain && !HOST.startsWith('www.') ? HOST.slice(0, -(SITES.domain.length + 1)) : '';
const HOST_COUNTRY = Object.keys(SITES?.labels || {}).find(c => SITES.labels[c] === HOST_LABEL) || '';
// an address that is not (or no longer) a country site, e.g. ru.giltro.com: back to giltro.com
if (ON_SITE && HOST_LABEL && !HOST_COUNTRY) location.replace(`https://${SITES.domain}${location.pathname}${location.search}`);
const CARRY = ['cart.v1', 'lang', 'cur', 'curPinned'];
const b64 = { enc: s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  dec: s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))) };
const siteFor = code => `https://${SITES.labels[code] ? SITES.labels[code] + '.' : ''}${SITES.domain}`;
export const countrySite = code => (ON_SITE ? siteFor(code) : null);
function goToSite(code) {
  const carry = { country: code };
  for (const k of CARRY) { const v = localStorage.getItem(k); if (v != null) carry[k] = v; }
  location.assign(`${siteFor(code)}${location.pathname}${location.search}#carry=${b64.enc(JSON.stringify(carry))}`);
}
if (ON_SITE && location.hash.startsWith('#carry=')) {   // arriving from another country's site
  let langNow = getLang(), carried = null;
  try { carried = JSON.parse(b64.dec(location.hash.slice(7))); } catch {}
  history.replaceState(null, '', location.pathname + location.search);
  if (carried) {
    for (const k of CARRY) if (typeof carried[k] === 'string') localStorage.setItem(k, carried[k]);
    if (typeof carried.country === 'string') localStorage.setItem('country', carried.country);
    if (carried.lang && carried.lang !== langNow) location.reload();   // the page loads again in that language
  }
}
if (HOST_COUNTRY) localStorage.setItem('country', HOST_COUNTRY);      // this address is that country
else if (ON_SITE && !HOST_LABEL && !/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|lighthouse|headless/i.test(navigator.userAgent)) {   // giltro.com itself: to the visitor's country site (not crawlers: see seo.py hreflang)
  const want = localStorage.getItem('country') || guessCountry();
  if (SITES.labels[want]) goToSite(want);
}
const marketOf = c => (MARKETS[c] && !MARKETS[c].restricted ? c : 'WW');
let countryCode = localStorage.getItem('country') || (MARKETS[localStorage.getItem('market')] && localStorage.getItem('market') !== 'WW' ? localStorage.getItem('market') : guessCountry());
if (!canShip(countryCode)) countryCode = DEFAULT_MARKET;
let marketCode = marketOf(countryCode);
const defaultCur = c => (CURRENCIES[COUNTRY_CURRENCY[c]] ? COUNTRY_CURRENCY[c] : MARKETS[c] && CURRENCIES[MARKETS[c].cur] ? MARKETS[c].cur : 'USD');
let curCode = CURRENCIES[localStorage.getItem('cur')] ? localStorage.getItem('cur') : defaultCur(countryCode);
export const market = () => ({ ...MARKETS[marketCode], code: marketCode, country: countryCode, countryName: countryName(countryCode),
  cur: curCode, rate: CURRENCIES[curCode], tabby: TABBY && !!MARKETS[marketCode].tabby && curCode === MARKETS[marketCode].cur });
// every price in the catalogue ends in 99 on this market's shelf, in this currency (catalog.js reprice, pricing.js)
const shelfMarket = () => ({ ...MARKETS[marketCode], rate: CURRENCIES[curCode] });
reprice(shelfMarket());
function localeChanged() {
  reprice(shelfMarket()); rechargeCart();
  paintLocale(); refreshPrices(); renderCart();
  document.dispatchEvent(new CustomEvent('market:change'));
}
// Delivery country: tax and delivery follow it; the currency follows too unless the reader picked one themselves.
export function setCountry(code) {
  if (!canShip(code)) return;
  if (ON_SITE && (SITES.labels[code] || '') !== HOST_LABEL) return goToSite(code);   // another country's website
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
// ── Flags: small silk flags in 3D (owner, 2026-11-27) ──────────────────────────
// The artwork is flag-icons (MIT, jsDelivr, pinned); the cloth — folds of light that travel across it, a gloss, a
// bevelled edge, a lean in perspective and a soft shadow — is CSS (obsidian.css → .flag). A currency shows the flag
// of the country that issues it; the euro shows the EU flag.
const FLAG_CDN = 'https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/';
const flagUrl = cc => (/^[a-z]{2}$/.test(cc) ? `url(${FLAG_CDN}${cc}.svg)` : 'none');
export const curFlag = c => ({ EUR: 'eu', ANG: 'cw', XAF: '', XOF: '', XCD: '', XPF: '', XDR: '' }[c] ?? String(c).slice(0, 2)).toLowerCase();
export const flagHTML = (cc, { cls = '', attr = '' } = {}) => `<i class="flag ${cls}" style="--flag:${flagUrl(String(cc || '').toLowerCase())}" aria-hidden="true"${attr ? ` ${attr}` : ''}></i>`;
function paintLocale() {
  $$('[data-country-flag]').forEach(el => el.style.setProperty('--flag', flagUrl(countryCode.toLowerCase())));
  $$('[data-cur-flag]').forEach(el => el.style.setProperty('--flag', flagUrl(curFlag(curCode))));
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
  // small amounts that are not whole (the AED 5 processing fee in KWD or GBP: KWD 0.43, £1.07) keep their cents
  const dp = Math.abs(v) < 10 && Math.abs(v - Math.round(v)) > 0.004 ? 2 : 0;
  const k = m.cur + getLang() + dp;
  if (!NF.has(k)) NF.set(k, new Intl.NumberFormat(numLocale(), { style: 'currency', currency: m.cur, minimumFractionDigits: dp, maximumFractionDigits: dp }));
  return NF.get(k).format(v);
}
// the AED 5 processing fee, shown before the cart too (owner, 2026-11-29: "the 5 aed processing fee its hidden should be
// showed to customer"): the same amount the cart and checkout add, in the customer's currency
export function feeNote(m = market()) {
  if (!PROCESSING_FEE) return '';
  return t('fee.note', '+ {x} processing fee per order', { x: money(PROCESSING_FEE / (m.incl ? 1 + (+m.vat || 0) : 1)) });
}
export function taxNote(m = market()) {
  if (!m.incl) return '';   // owner, 2026-11-29: VAT is mentioned on prices for UAE customers only
  if (!m.vat) return t('tax.none', 'No VAT in {country}', { country: m.countryName || L(m, 'name') });
  return t('tax.incl', 'Incl. {rate}% {tax}', { rate: Math.round(m.vat * 100), tax: m.tax });
}
export function refreshPrices(root = document) {
  $$('[data-price]', root).forEach(el => (el.textContent = money(+el.dataset.price)));
  $$('[data-quarter]', root).forEach(el => (el.textContent = money(+el.dataset.quarter / 4)));
  $$('[data-tax-note]', root).forEach(el => (el.textContent = taxNote()));
  $$('[data-fee-note]', root).forEach(el => (el.textContent = feeNote()));
  $$('[data-eta]', root).forEach(el => (el.textContent = t('ship.eta', 'Delivery to {country}: {eta} working days', { country: market().countryName, eta: market().eta })));
}

// ── Media (3D renders are hydrated lazily from studio.js) ──────────────────
// Product cut-outs are trimmed to the product, so without this a mouse would fill its card as much as a full tower.
// Every product gets the same visual area (by its shape) in the same spot, like pieces in a museum hall: no card is
// smaller because its photo is small or cropped (owner, 2026-11-27). A side where the maker's shot is cropped fades
// into the card instead of ending in a hard cut.
// box = the frame's own width / height (1 = square tile; component cards are landscape, CARD_BOX), so a product keeps its
// true shape and the same share of the frame whatever the frame's shape.
export const CARD_BOX = 16 / 10;
function fitStyle({ w, h, edge }, box = 1) {
  const ar = w / h, AREA = box > 1 ? .5 : .50, MAXW = box > 1 ? .8 : .88, MAXH = box > 1 ? .82 : .82;
  let fw = Math.sqrt(AREA * ar / box), fh = Math.sqrt(AREA * box / ar);
  if (fw > MAXW) { fw = MAXW; fh = fw * box / ar; } if (fh > MAXH) { fh = MAXH; fw = fh * ar / box; }
  const cut = (edge || []).map(v => v > .06);
  const dirs = ['to top', 'to left', 'to bottom', 'to right'];   // fade toward the cropped side: top, right, bottom, left
  const mask = cut.map((c, i) => c && `linear-gradient(${dirs[i]}, #000 80%, transparent 100%)`).filter(Boolean);
  return `--fw:${(fw * 100).toFixed(1)}%;--fh:${(fh * 100).toFixed(1)}%${mask.length ? `;--mask:${mask.join(',')}` : ''}`;
}
// Every product photo in three sizes (tools/catalog/cutouts.py; owner, 2026-11-29: "all the images 4K crispy"): the card
// copy (cutout-sm, 640 px), the page copy (cutout, 1600 px) and, where the maker's original allows, the 4K copy
// (cutout-xl, up to 3840 px). The browser takes the smallest one that is sharp at the size and screen it is shown on.
const PHOTO = /^media\/products\/(cutout|cutout-hi)\/([^/]+)\.webp$/;
export const SM_PX = 640;
export function srcsetOf(src, ownW) {
  const m = PHOTO.exec(src || ''), d = m && CATALOG.PX?.[m[2]];
  if (!d) return '';
  const [w, h, xl] = d, sw = Math.round(w * Math.min(1, SM_PX / Math.max(w, h))), set = [];
  if (sw < w * .87) set.push(`media/products/cutout-sm/${m[2]}.webp ${sw}w`);
  set.push(`media/products/cutout/${m[2]}.webp ${w}w`);
  if (m[1] === 'cutout-hi' && ownW > w && !(xl > ownW)) set.push(`${src} ${ownW}w`);   // the house PCs' large first view
  if (xl) set.push(`media/products/cutout-xl/${m[2]}.webp ${xl}w`);
  return set.join(', ');
}
// the largest copy there is of a photo: what the product pages' zoom opens
export function largestOf(src) {
  const m = PHOTO.exec(src || ''), d = m && CATALOG.PX?.[m[2]];
  return d?.[2] ? `media/products/cutout-xl/${m[2]}.webp` : src;
}
// a card or 4K copy the server does not have yet (a photo added since the last deploy/photos.py): use the page copy
document.addEventListener('error', e => { const im = e.target;
  if (im?.tagName === 'IMG' && im.hasAttribute('srcset') && /\/cutout-(?:sm|xl)\//.test(im.currentSrc || '')) { im.removeAttribute('srcset'); im.removeAttribute('sizes'); } }, true);
// no "auto" in sizes: browsers lay out an auto-sized image as 300 × 150 (contain: size), which pushed the card photos
// down out of their frame on phones (2026-11-30); the card is about half the screen on a phone, its size/2 px elsewhere
const sizesAttr = (src, size, own, sizes) => { const s = srcsetOf(src, own); return s ? ` srcset="${esc(s)}" sizes="${sizes || `(max-width: 700px) 46vw, ${Math.round(Math.min(size, 1400) / 2)}px`}"` : ''; };
export function mediaHTML(media, { size = 640, alt = '', cls = '', box = 1, sizes = '' } = {}) {
  if (!media) return '';
  if (media.kind === 'svg') return `<div class="media media-svg ${cls}">${productSVG(media.art, media.accent)}</div>`;
  if (media.kind === 'phone') return `<div class="media media-phone ${cls}">${phoneArt(media)}</div>`;
  // Real product photo, or a replaceable placeholder file (assets/img/placeholders/<category>.svg).
  if (media.kind === 'img') return `<div class="media media-img ${media.placeholder ? 'is-placeholder' : ''}${media.dark ? ' is-dark' : ''}${media.stage ? ' is-stage' : ''} ${cls}"><img src="${esc(media.src)}"${media.placeholder ? '' : sizesAttr(media.src, size, media.w, sizes)} alt="${esc(alt || media.alt || '')}" loading="lazy" decoding="async"${media.cut && media.w ? ` style="${fitStyle(media, box)}"` : ''}></div>`;
  const spec = JSON.stringify({ ...media, size }).replace(/'/g, '&#39;');
  return `<div class="media media-3d ${cls}" data-shot='${spec}' role="img" aria-label="${esc(alt)}"><i class="skel"></i></div>`;
}
let studio;
const mio = new IntersectionObserver(entries => entries.forEach(async e => {
  if (!e.isIntersecting) return; mio.unobserve(e.target);
  const el = e.target, { size, ...spec } = JSON.parse(el.dataset.shot);
  try {
    studio ||= await import('./studio.js?v=e3ae331418');
    const url = await studio.shot(spec, size);
    const img = new Image(); img.alt = el.getAttribute('aria-label') || ''; img.src = url;
    await img.decode().catch(() => {});
    el.querySelector('img')?.remove(); el.append(img); el.classList.add('loaded');
  } catch (err) { console.warn('render failed', err); el.classList.add('failed'); }
}), { rootMargin: '300px' });
export function hydrateMedia(root = document) {
  // Component cards no longer turn to a second angle on hover (owner, 2026-11-27): a card's picture changes only when a
  // colour is picked. The turn lives on in lab/assembly.html (assembly.js) if it is ever wanted back.
  // Menu media render only once their panel opens (hidden panels still "intersect").
  $$('[data-shot]:not([data-h])', root).filter(el => root !== document || !el.closest('.mega')).forEach(el => { el.dataset.h = 1; mio.observe(el); });
}

// ── Product card ────────────────────────────────────────────────────────────
const TAG = { new: ['tag.new', 'New'], best: ['tag.best', 'Best seller'], offer: ['tag.offer', 'Offer'] };
// "KYC applicable" on every server, small (owner, 2026-11-29: "add this KYC applicable small on all servers")
export const kycChip = () => `<span class="kyc-chip" title="${esc(tr('End-user verification applies before we quote', 'يخضع للتحقق من المستخدم النهائي قبل عرض السعر'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3 4 6v6c0 4.6 3.4 8.4 8 9 4.6-.6 8-4.4 8-9V6l-8-3Z"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/></svg>${esc(tr('KYC applicable', 'يخضع لـ KYC'))}</span>`;
export const stockLabel = s => ({ in: t('stock.in', 'In stock'), low: t('stock.low', 'Only a few left'), made: t('stock.made', 'Built to order'), quote: t('stock.quote', 'Configured with an engineer'), ask: t('stock.ask', 'Availability on request'), out: t('stock.out', 'Out of stock'),
  usa: t('stock.usa', 'Ships from outside the UAE') }[s] || '');   // no price (price on request / quotation): sourced from abroad (owner, 2026-11-29)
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
const TYPE_WORDS = /\s+(?:(?:E-ATX|ATX|Micro-ATX|Mini-ITX|mATX|ITX|Dual-Chamber|Mid-Tower|Full-Tower|Mini-Tower|Super-Tower|Compact|Internal|External|Portable|High-Performance)\s+)*(?:Desktop Processor|Processor|Graphics Card|Video Card|Gaming Laptop|Creator Laptop|Laptop|Notebook|Motherboard|(?:Midi|Micro|Mini|Mid|Full|Super)[- ]Tower|Tower(?!\s*\d)|(?:PC |Computer )?Case|Chassis|All-in-One CPU Liquid Cooler|All-in-One Liquid Cooler|CPU Liquid Cooler|Liquid Cooler|CPU Air Cooler|CPU Cooler|Air Cooler|Power Supply|PSU|Solid State Drive|SSD|Hard Drive|Gaming Monitor|Monitor|Gaming Mouse|Wireless Mouse|Mouse|Gaming Keyboard|Mechanical Keyboard|Keyboard|Gaming Headset|Wireless Headset|Headset|Gaming Chair|Case Fans?|Fan Pack|Thermal Paste|Thermal Compound|Thermal Grease|Heat ?sink Compound|Memory Kit|Desktop Memory|Memory|RAM)\b.*$/i;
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
    if (p.attrs?.grams && !/\d\s?g\b/i.test(s)) s += ` · ${p.attrs.grams} g`;   // thermal paste: 3 g and 20 g of one compound
    // what really tells them apart (owner, 2026-11-28): wattage, the console a headset is for, wired or wireless, memory speed
    if (p.attrs?.watt && !/\d\s?W\b/i.test(s)) s += ` · ${p.attrs.watt} W`;
    if (p.attrs?.platform && !s.includes(p.attrs.platform)) s += ` · ${p.attrs.platform}`;
    if (p.attrs?.connect && !new RegExp(p.attrs.connect, 'i').test(s)) s += ` · ${p.attrs.connect}`;
    if (p.kind === 'ram' && p.attrs?.speed && !s.includes(String(p.attrs.speed))) s += ` · ${p.attrs.speed} MT/s`;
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
    // part codes, also those starting with letters (TUF-RTX5090-O32G-GAMING), and the chip maker before GeForce / Radeon
    // a code's own edition words stay (ASTRAL-LC-… -> Astral LC, …-BTF-WHITE -> BTF, …-COD-BO7 -> COD BO7) unless already in the name
    s = s.replace(/\s(?=[A-Z0-9-]*\d)(?=[A-Z0-9]*[A-Z])([A-Z0-9]+-[A-Z0-9-]+)(?=\s)/g, (m, code) => {
      const keep = code.split('-').filter(x => x && !/(RTX|RX|GTX|ARC)\d|^O?\d+G[BD]?$|^(GAMING|WHITE|BLACK|EVO|V\d|A|OC)$/i.test(x) && !new RegExp(`\\b${x}\\b`, 'i').test(s.replace(code, ' ')));
      return keep.length ? ' ' + keep.map(w => (w.length <= 3 || /\d/.test(w) ? w : w[0] + w.slice(1).toLowerCase())).join(' ') : '';
    }).replace(/\b(NVIDIA|AMD)\s+(?=GeForce|Radeon)/g, '')
        .replace(/\s\d{1,2}G\b(?=.*\b\d+\s?GB\b)/i, '').replace(/\s(?:NVIDIA|AMD)(?=\s+\d+\s?GB\b)/, '');   // 'Radeon RX 7600 OC 8G AMD 8 GB' -> 'Radeon RX 7600 OC 8 GB'
  // power supply part codes read as words: 'ROG STRIX-850G-WHITE-N' -> 'ROG Strix 850 W Gold White', 'PRO-WS-3000P' -> 'Pro WS 3000 W Platinum'
  if (p.kind === 'psu') s = s.replace(/\b([A-Z]+(?:-[A-Z]+)*)-(\d{3,4})([GPTB]\d?)?((?:-[A-Z0-9]+)*)(?=\s|$)/, (m, series, w, grade, rest) => {
    const nice = x => x.split('-').filter(Boolean).map(t => (t.length <= 3 || /\d/.test(t) ? t : t[0] + t.slice(1).toLowerCase())).join(' ');
    const other = s.replace(m, ' ');
    const tail = rest.split('-').filter(t => t && !/^(N|E|GAMING)$/i.test(t) && !new RegExp(`\\b${t}\\b`, 'i').test(other)).join('-');
    const gen = +(grade || '')[1] > 1 ? ['', '', 'II', 'III', 'IV'][+(grade || '')[1]] : '';   // THOR-1000P3 = the third generation
    return [nice(series), `${w} W`, { G: 'Gold', P: 'Platinum', T: 'Titanium', B: 'Bronze' }[(grade || '')[0]] || '', gen, nice(tail)].filter(Boolean).join(' ');
  }).replace(/\b(\d{3,4})([GPTB])(\d?)(?:-(?:GAMING|E|N))*(?=\s|$)/, (m, w, g, gen) => `${w} W ${{ G: 'Gold', P: 'Platinum', T: 'Titanium', B: 'Bronze' }[g]}${gen > 1 ? ' ' + ['', '', 'II', 'III', 'IV'][gen] : ''}`)   // 'THOR 1000P2-GAMING' -> 'Thor 1000 W Platinum II'
    .replace(/\b(\d{3,4})W\b/g, '$1 W').replace(/\b([A-Z])([A-Z]{3,})\b/g, (m, a, b) => (p.kind === 'psu' && m !== String(p.brand).toUpperCase() ? a + b.toLowerCase() : m));   // 850W -> 850 W, THOR -> Thor
  if (p.kind === 'ram') s = s.replace(/\s+(?:Desktop\s+)?(?:RAM|Memory(?: Kit)?)\b/i, '');   // keep the capacity: it is the product
  else if (p.kind === 'mobo') s = s.replace(/\s+(?:Intel|AMD)\s+(?:[A-Z]\d{3}\w*|Socket)\b.*$/i, '').replace(TYPE_WORDS, '');   // the platform is in the spec line
  else if (p.kind === 'storage') s = s.replace(/\s+(?:M\.2|PCI(?:e| Express)|Internal|SATA)\b.*$/i, '').replace(TYPE_WORDS, '');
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
// Colour editions on a card (owner, 2026-11-27): a model in two or three colours is ONE card. Its swatches are always
// visible, and picking one switches the photo, name, price, stock and links in place, without waiting on a hover. The
// card never changes size: the new photo fades in over the old one inside the same square frame.
//   imported components: p.cv (catalog.js) · gaming PC families: p.family.colors, same tier in the other colour
const PC_HEX = { black: ['#2b2b30', '#0b0b0d'], white: ['#f4f2ee', '#c9c6bf'] };
// colour names in the reader's language (written out so tools/i18n/extract.py finds every one)
export const colourName = c => ({ Black: t('col.black', 'Black'), White: t('col.white', 'White'), Silver: t('col.silver', 'Silver'), Grey: t('col.grey', 'Grey'),
  Graphite: t('col.graphite', 'Graphite'), Titanium: t('col.titanium', 'Titanium'), Pink: t('col.pink', 'Pink'), Jade: t('col.jade', 'Jade'), Red: t('col.red', 'Red'),
  Blue: t('col.blue', 'Blue'), Navy: t('col.navy', 'Navy'), Brown: t('col.brown', 'Brown'), 'Dark Brown': t('col.darkBrown', 'Dark Brown'), Beige: t('col.beige', 'Beige'),
  Gold: t('col.gold', 'Gold'), Bronze: t('col.bronze', 'Bronze'), Aluminium: t('col.aluminium', 'Aluminium'), Multicolour: t('col.multi', 'Multicolour'),
  'Snow White': t('col.snow', 'Snow White'), 'Chalk White': t('col.chalk', 'Chalk White'), 'Charcoal Black': t('col.charcoal', 'Charcoal Black') }[c] || c);
function cardEditions(p) {
  if (p.cv?.length > 1) return p.cv.map(v => ({ key: v.id, label: colourName(v.color), hex: v.hex, item: { ...p, ...v, cv: p.cv }, href: `product.html?id=${encodeURIComponent(v.id)}`, price: v.price, from: false }));
  const f = p.family; if (!(f?.colors?.length > 1)) return null;
  const tier = p.pickTier || f.default.tier;
  return f.colors.map(c => {
    const all = f.variants.filter(v => v.color === c), v = all.find(x => x.tier === tier) || all[0];
    const film = p.assembly && { ...p.assembly, src: p.assembly.src.replace(`-${p.color}-build`, `-${c}-build`) };
    return { key: c, label: c === 'white' ? t('pdp.white', 'White') : t('pdp.black', 'Black'), hex: PC_HEX[c] || PC_HEX.black, variant: v.sku,
      item: { ...p, media: v.photo || v.media, photo: null, video: v.photo ? null : p.video, assembly: v.photo ? null : film }, price: p.pickTier ? v.price : Math.min(...all.map(x => x.price)), from: !p.pickTier && all.length > 1,
      href: `product.html?id=${encodeURIComponent(p.id)}${p.pickTier ? `&tier=${encodeURIComponent(v.tier)}` : ''}&color=${c}` };
  });
}
// the shop's product number (the SKU a customer reads out) and the short model code, under every product title
// cards show the model only; the SKU (shop number) is on the product page (owner, 2026-11-28) — searching it still opens the product
// Compliance forms (compliance.html): advanced GPUs, AI servers and workstations are export-controlled, so business
// buyers may be asked for three short certifications. A quiet notice on those pages and in the cart (owner, 2026-11-28).
const PRO_GPU = /\b(RTX\s*PRO|RTX\s*A\d{3,4}|RTX\s*\d{4}\s*Ada|A100|A800|H100|H200|H800|H20|B100|B200|B300|GB200|L4|L40S?|Instinct|MI\d{3}|Tesla|Quadro|Radeon\s*PRO)\b/i;
export const controlled = p => !!p && (['servers', 'workstations'].includes(p.cat) || (p.cat === 'graphics-cards' && PRO_GPU.test(`${p.name} ${p.chip || ''}`)));
export const complianceHTML = (lead = t('cf.n.lead', 'Buying for a business?')) => `<p class="cf-notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3 4 6v6c0 4.6 3.4 8.4 8 9 4.6-.6 8-4.4 8-9V6l-8-3Z"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/></svg>
  <span><b>${lead}</b> ${t('cf.n.text', 'Advanced GPUs and servers are export-controlled, so we may ask for three short compliance forms before we ship.')} <a href="compliance.html">${t('cf.n.link', 'See the forms')}</a></span></p>`;
export const idsHTML = q => (q.model ? `<p class="card-ids" data-ids><span title="${esc(q.model)}">${t('card.model', 'Model')} <b>${esc(q.model)}</b></span></p>` : '');
const shortOf = p => String(p.short || '').split(' · ').filter(x => x && !/^(TBC|to be confirmed|n\/a)$/i.test(x.trim())).join(' · ');
const priceHTML = (price, from, was) => (price == null ? `<span class="quote">${t('price.quote', 'Price on request')}</span>`
  : `${from ? `<small class="from">${t('pan.from', 'From')}</small>` : ''}<span data-price="${price}">${money(price)}</span>${was ? `<s data-price="${was}">${money(was)}</s>` : ''}`);
const addHTML = (q, href, variant) => (q.price == null || q.system ? `<a class="card-add" href="${href}" aria-label="${t('a11y.quote', 'Request a quote')}">${ICON.arrow}</a>`
  : `<button class="card-add" data-add="${esc(q.id)}"${variant ? ` data-variant="${esc(variant)}"` : ''} aria-label="${t('a11y.add', 'Add to cart')}: ${esc(q.name)}">${ICON.plus}</button>`);
const filmAttr = q => (q.photo ? '' : q.assembly ? `data-video="${q.assembly.src}" data-once` : q.video ? `data-video="${q.video.src}"` : '');
// Component and accessory cards use one landscape picture frame (owner, 2026-11-28: "all my processor picture boxes
// oriented like hyperpc.ae"): the availability sits at the top left of every card, the product stands centred in the
// same frame at the same visual size. PCs, workstations, servers and phones keep their tall frames (a tower fills them).
const TALL = new Set(['gaming-pcs', 'workstations', 'servers', 'luxury-phones', 'smartphones']);
export const isWide = p => !TALL.has(p.cat);
export function productCard(p, { size = 560, pick } = {}) {
  const eds = cardEditions(p), ed = eds && (eds.find(e => e.key === pick) || eds[0]);
  const q = ed ? ed.item : p, href = ed && !OFF_LIST.has(p.series) ? ed.href : pageOf(p);
  const price = ed ? ed.price : p.price, from = ed ? ed.from : p.fromPrice;
  const accent = ACCENT_HEX[p.media?.accent] || '#C8A96E', [s1, s2] = studioOf(p.cat), wide = isWide(p);
  const tags = (p.tags || []).map(x => TAG[x] && `<span class="tag tag-${x}">${t(...TAG[x])}</span>`).join('');
  return `<article class="card tilt${wide ? ' card-wide' : ''}" style="--ca:${accent};--s1:${s1};--s2:${s2}"${eds ? ` data-card="${esc(p.id)}" data-size="${size}"${p.pickTier ? ` data-tier="${esc(p.pickTier)}"` : ''}` : ''}>
    <a class="card-media" href="${href}" tabindex="-1" aria-hidden="true" ${filmAttr(q)}>${mediaHTML(q.photo || q.media, { size, alt: q.name, box: wide ? CARD_BOX : 1 })}<span class="card-sheen"></span>${(eds ? eds.some(e => e.item.illustration) : p.illustration) ? `<span class="illus-tag"${q.illustration ? '' : ' hidden'}>${t('img.illus', 'Illustration')}</span>` : ''}</a>
    <span class="stock card-stock stock-${q.stock}">${stockLabel(q.stock)}</span>
    <button class="card-cmp" type="button" data-cmp="${esc(p.id)}" aria-pressed="${inCmp(p.id)}" aria-label="${tr('Compare', 'قارن')}: ${esc(q.name)}" title="${tr('Add to compare', 'أضف إلى المقارنة')}">${ICON.chart}</button>
    ${REMOTE ? `<button class="card-wish" type="button" data-wish="${esc(p.id)}" aria-pressed="false" aria-label="${t('wish.save', 'Save to wishlist')}: ${esc(q.name)}" title="${t('wish.save', 'Save to wishlist')}">${ICON.heart}</button>` : ''}
    <div class="card-tags">${tags}</div>
    <div class="card-body">
      <div class="card-meta"><span>${esc(p.brand)}</span>${p.cat === 'servers' ? kycChip() : ''}</div>
      <h3 class="card-title" title="${esc(q.name)}"><a href="${href}">${esc(cardName(q))}</a></h3>
      ${idsHTML(q)}
      <p class="card-short">${esc(shortOf(q))}</p>
      ${eds ? `<div class="card-colors" role="radiogroup" aria-label="${t('pdp.colors', 'Colours')}">${eds.map(e => `<button type="button" class="card-sw" role="radio" aria-checked="${e === ed}" data-sw="${esc(e.key)}" aria-label="${esc(e.label)}" title="${esc(e.label)}" style="--c1:${e.hex[0]};--c2:${e.hex[1]}"><i></i></button>`).join('')}<span class="card-sw-name" data-sw-name>${esc(ed.label)}</span></div>` : '<div class="card-colors is-empty" aria-hidden="true"></div>'}
      <div class="card-foot">
        <div class="price">${priceHTML(price, from, q.was)}</div>
        ${addHTML(q, href, ed?.variant)}
      </div>
    </div>
  </article>`;
}
// a swatch on a card: switch that card to the colour, in place. The next picture is fully loaded (a photo decoded,
// a 3D render finished) before it fades in, so the frame never flashes empty.
const preload = new Map();
const warm = m => { if (m?.kind !== 'img') return Promise.resolve(); if (!preload.has(m.src)) { const i = new Image(); i.decoding = 'async'; i.src = m.src; preload.set(m.src, i.decode().catch(() => {})); } return preload.get(m.src); };
function readyMedia(media, size, alt, frameBox = 1) {
  const box = document.createElement('div'); box.innerHTML = mediaHTML(media, { size, alt, box: frameBox });
  const el = box.firstElementChild; if (!el) return { el: null, ready: Promise.resolve() };
  if (!el.matches('[data-shot]')) return { el, ready: warm(media) };
  el.dataset.h = 1;
  const ready = (async () => {
    const { size: s, ...spec } = JSON.parse(el.dataset.shot);
    studio ||= await import('./studio.js?v=e3ae331418');
    const img = new Image(); img.alt = alt || ''; img.src = await studio.shot(spec, s); await img.decode().catch(() => {});
    el.append(img); el.classList.add('loaded');
  })().catch(() => el.classList.add('failed'));
  return { el, ready };
}
const warmCard = card => {
  if (!card || card._warm) return; card._warm = 1;
  const p = byId(card.dataset.card); cardEditions(p || {})?.forEach(e => warm(e.item.media));
};
function cardSwatch(btn) {
  const card = btn.closest('[data-card]'), group = btn.closest('.card-colors'); if (!card || btn.getAttribute('aria-checked') === 'true') return;
  const p = byId(card.dataset.card); if (!p) return;
  const e = cardEditions(card.dataset.tier ? { ...p, pickTier: card.dataset.tier } : p)?.find(x => x.key === btn.dataset.sw); if (!e) return;
  const q = e.item, sws = $$('.card-sw', group);
  // the photo slides toward the side of the dot that was picked: a dot to the right brings the next colour in from the right
  const was = sws.findIndex(b => b.getAttribute('aria-checked') === 'true'), now = sws.indexOf(btn);
  $('.card-media', card)?.style.setProperty('--sd', now < was ? -1 : 1);
  sws.forEach(b => b.setAttribute('aria-checked', b === btn));
  const name = $('[data-sw-name]', group); if (name) name.textContent = e.label;
  $$('a[href^="product.html"]', card).forEach(a => a.setAttribute('href', e.href));
  const title = $('.card-title', card); title.title = q.name; $('a', title).textContent = cardName(q);
  $('.card-short', card).textContent = shortOf(q);
  const ids = $('[data-ids]', card); if (ids) ids.outerHTML = idsHTML(q) || '<p class="card-ids" data-ids></p>';
  const st = $('.card-stock', card); if (st) { st.className = `stock card-stock stock-${q.stock}`; st.textContent = stockLabel(q.stock); }
  $('.card-foot .price', card).innerHTML = priceHTML(e.price, e.from, q.was);
  $('.card-add', card)?.insertAdjacentHTML('afterend', addHTML(q, e.href, e.variant)); $('.card-add', card)?.remove();
  // the picture: the new one slides in over the old, inside the same frame (the card never changes size)
  const frame = $('.card-media', card);
  if (frame.dataset.video || q.assembly) {   // PC cards: the hover film follows the colour too (none over a real photo)
    frame.classList.remove('playing'); $('video', frame)?.remove();
    if (q.assembly) { frame.dataset.video = q.assembly.src; frame.setAttribute('data-once', ''); }
    else { delete frame.dataset.video; frame.removeAttribute('data-once'); }
  }
  const tag = $('.illus-tag', frame); if (tag) tag.hidden = !q.illustration;
  swapMedia(frame, q.media, { size: +card.dataset.size || 560, alt: q.name, box: card.classList.contains('card-wide') ? CARD_BOX : 1 });
}
// Swap the picture inside a frame (a card, a comparison column): the next one loads first, then fades in over the old
// one in the same place. A newer swap started meanwhile wins.
export function swapMedia(frame, media, { size = 560, alt = '', box = 1 } = {}) {
  const token = (frame._sw = (frame._sw || 0) + 1);
  const { el, ready } = readyMedia(media, size, alt, box); if (!el) return;
  el.classList.add('sw-in');
  Promise.race([ready, new Promise(r => setTimeout(r, 1200))]).then(() => {
    if (frame._sw !== token) return;
    const shown = $$(':scope > .media', frame), from = shown.at(-1);
    shown.forEach(m => m !== from && m.remove());
    if (!from) return frame.prepend(el), el.classList.remove('sw-in');
    from.classList.remove('sw-in', 'on'); from.classList.add('sw-out'); from.after(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.contains('sw-in') && el.classList.add('on')));
    setTimeout(() => { if (frame._sw !== token) return; from.remove(); el.classList.remove('sw-in', 'on'); }, reduceMotion ? 0 : 560);
  });
}

// ── Header / footer / overlays ──────────────────────────────────────────────
// Three drop-down menus open when the pointer rests on Gaming PCs, Workstations or Catalog (owner, 2026-11-27):
// big "model range" links on the left, then columns of ways in. Every finder link opens the shop filtered by the real
// builds (catalog.js → PC_FINDER), and a choice that matches no build is left out.
const MEGA_SERIES = ['anubis', 'osiris', 'horus', 'bastet', 'amun'].filter(k => !OFF_LIST.has(k));   // the phone menu's series row (not ELIXIR: catalog.js OFF_LIST)
const finderCol = (cat, pcs, title, key, extra = '') => {
  const items = Object.entries(PC_FINDER[key]).filter(([v]) => pcs.some(p => pcMatches(p, { [key]: v })))
    .map(([v, [label]]) => `<li><a href="shop.html?cat=${cat}&${key}=${v}">${esc(t(`finder.${key}.${v}`, label))}</a></li>`).join('');
  return items || extra ? `<div class="mc-col"><span class="mc-head">${title}</span><ul>${items}${extra}</ul></div>` : '';
};
const rangeCol = links => `<div class="mc-col mc-range"><span class="mc-head">${t('mc.range', 'Model range')}</span><ul>${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul></div>`;
function megaGaming() {
  const pcs = PRODUCTS.filter(p => p.cat === 'gaming-pcs'), col = (...a) => finderCol('gaming-pcs', pcs, ...a);
  // no "Series" column in this drop-down (owner, 2026-11-29: "remove this series, no need here")
  return `<div class="mega mega-catalog" id="mega-pcs"><div class="container mc-grid">
    ${rangeCol([['shop.html?cat=gaming-pcs', t('mc.all', 'All models')], ['shop.html?cat=gaming-pcs&stock=1', t('mc.stock', 'In stock')],
      ['shop.html?cat=gaming-pcs&help=1', t('mc.help', 'Help me choose')], ['configure.html', t('mc.cfg', 'Configurator')]])}
    <div class="mc-stack">${col(t('mc.tasks', 'Select by task'), 'task')}${col(t('mc.feature', 'Select by feature'), 'feature')}</div>
    <div class="mc-stack">${col(t('mc.game', 'Select by game'), 'game', `<li><a href="shop.html?cat=gaming-pcs&help=1">${t('mc.allGames', 'View all games')}</a></li>`)}${col(t('mc.price', 'Select by price'), 'under')}</div>
    <div class="mc-stack">${col(t('mc.gpu', 'Select by graphics card'), 'gpu')}${col(t('mc.cpu', 'Select by processor'), 'cpu')}</div>
  </div></div>`;
}
function megaWork() {
  const pcs = PRODUCTS.filter(p => p.cat === 'workstations'), col = (...a) => finderCol('workstations', pcs, ...a);
  return `<div class="mega mega-catalog" id="mega-work"><div class="container mc-grid">
    ${rangeCol([['workstations.html', t('mc.ak', 'AK workstations')], ['shop.html?cat=workstations', t('mc.all', 'All models')], ['servers.html', t('mc.servers', 'GPU servers')],
      ['shop.html?cat=workstations&stock=1', t('mc.stock', 'In stock')], ['configure.html?preset=thoth-pro', t('mc.cfg', 'Configurator')]])}
    <div class="mc-stack">${col(t('mc.use', 'Select by purpose'), 'use')}</div>
    <div class="mc-stack">${col(t('mc.app', 'Select by software'), 'app', `<li><a href="shop.html?cat=workstations">${t('mc.allApps', 'View all programs')}</a></li>`)}</div>
    <div class="mc-stack">${col(t('mc.gpu', 'Select by graphics card'), 'wgpu')}${col(t('mc.cpu', 'Select by processor'), 'wcpu')}</div>
  </div></div>`;
}
// Catalog: every part and accessory we sell, the way a flagship store files them (accessories · hardware · modding).
const MODDING = ['liquid-cooling', 'thermal-paste', 'pc-accessories', 'case-fans'];
function megaCatalog() {
  const list = ids => ids.filter(id => catCount(id)).map(id => `<li><a href="shop.html?cat=${id}">${esc(L(cat(id)))}</a></li>`).join('');
  const ofGroup = g => CATEGORIES.filter(c => c.group === g).map(c => c.id);
  return `<div class="mega mega-catalog" id="mega-catalog"><div class="container mc-grid">
    <div class="mc-col mc-range"><span class="mc-head">${t('mc.catalogue', 'Catalogue')}</span><ul>
      <li><a href="shop.html?cat=peripherals">${t('mc.accessories', 'Accessories')}</a></li>
      <li><a href="shop.html?cat=components">${t('mc.hardware', 'Hardware')}</a></li>
      <li><a href="shop.html?cat=luxury-phones">${esc(L(cat('luxury-phones')))}</a></li></ul></div>
    <div class="mc-stack"><div class="mc-col"><span class="mc-head">${t('mc.accessories', 'Accessories')}</span><ul>${list(ofGroup('peripherals'))}</ul></div></div>
    <div class="mc-stack"><div class="mc-col"><span class="mc-head">${t('mc.hardware', 'Hardware')}</span><ul>${list(ofGroup('components').filter(id => !MODDING.includes(id)))}</ul></div></div>
    <div class="mc-stack"><div class="mc-col"><span class="mc-head">${t('mc.modding', 'Modding')}</span><ul>${list(MODDING)}</ul></div></div>
  </div></div>`;
}

// Servers (owner, 2026-11-29: "when i click server it should scroll down show the related … as per what i have"): every
// way in comes from the servers we sell (server-facts.js) and opens servers.html on just those servers, or on that line
function megaServers() {
  const srv = PRODUCTS.filter(p => p.cat === 'servers' && SERVER_LINES.includes(p.series)), C = serverChoices(srv);   // what servers.html shows
  const lines = SERVER_LINES.filter(k => SERIES[k] && srv.some(p => p.series === k));
  const li = (href, label) => `<li><a href="${href}">${esc(label)}</a></li>`;
  const col = (head, items) => (items ? `<div class="mc-col"><span class="mc-head">${head}</span><ul>${items}</ul></div>` : '');
  const q = (k, v) => `servers.html?${k}=${encodeURIComponent(v)}#sv-results`;
  return `<div class="mega mega-catalog" id="mega-servers"><div class="container mc-grid">
    ${rangeCol([['servers.html', t('mc.allServers', 'All servers')], ['server.html', t('mc.srvCfg', 'Server configurator')],
      ['servers.html#sv-compare', t('mc.srvCmp', 'Compare servers')], ['compliance.html', t('mc.kyc', 'KYC and compliance')]])}
    <div class="mc-stack">${col(t('mc.line', 'Select by line'), lines.map(k => li(`servers.html#sv-${k}`, L(SERIES[k], 'name'))).join(''))}</div>
    <div class="mc-stack">${col(t('mc.gpu', 'Select by graphics card'), C.gpu.map(v => li(q('gpu', v), v)).join(''))}</div>
    <div class="mc-stack">${col(t('mc.cpu', 'Select by processor'), C.cpu.map(v => li(q('cpu', v), v)).join('') + C.cpus.map(n => li(q('cpus', n), socketsLabel(n))).join(''))}
      ${col(t('mc.height', 'Select by height'), C.u.map(v => li(q('u', v), formLabel(v))).join(''))}</div>
  </div></div>`;
}

// The menu word of the page you are on, in lime (owner, 2026-11-29: "when i click … server word should be highlighted,
// clicked on catalog then the word highlighted"): the page's own section, worked out from its address
const SERVICE_PAGES = ['services', 'upgrade', 'modding', 'maintenance', 'repairs', 'assembly'];
const SUPPORT_PAGES = ['service-center', 'warranty', 'returns', 'answers', 'contact', 'support'];
export function activeNav() {
  const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase(), q = new URLSearchParams(location.search);
  const id = q.get('id'), s = q.get('series');
  const p = file === 'product.html' && id ? byId(id) : file === 'configure.html' && q.get('preset') ? byId(q.get('preset')) : null;
  const pc = p?.cat || q.get('cat') || (s && (SERIES[s]?.cat || 'gaming-pcs'));
  if (/^servers?\.html$/.test(file) || file === 'compliance.html' || pc === 'servers') return 'servers';
  if (file === 'workstations.html' || pc === 'workstations') return 'work';
  if (pc === 'gaming-pcs' || file === 'configure.html') return 'pcs';
  if (pc === 'luxury-phones' || pc === 'smartphones') return 'phones';
  if (file === 'catalog.html' || pc) return 'catalog';
  if (file === 'page.html' && SERVICE_PAGES.includes(id)) return 'services';
  if ((file === 'page.html' && SUPPORT_PAGES.includes(id)) || ['shipping.html', 'contact.html', 'order.html'].includes(file)) return 'support';
  return null;
}

// Smartphones (owner, 2026-11-28): Custom iPhone · Custom Samsung · Other · Choice — built from the editions we actually
// sell (partner-phones.js), so the menu never lists a phone we don't have; Choice filters by who it's for.
function megaPhones() {
  const lux = PRODUCTS.filter(p => p.cat === 'luxury-phones');
  const devices = re => [...new Set(lux.map(p => p.device).filter(d => re.test(d)))];
  const grouped = list => { const out = new Map(); list.forEach(d => { const base = d.replace(/ (Pro Max|Pro)$/, ''); const k = /Pro/.test(d) ? `${base} Pro` : d;
    out.set(k, out.has(k) && /Pro/.test(d) ? `${base} Pro / Pro Max` : out.get(k) || d); }); return [...out.entries()]; };
  const link = (q, label) => `<li><a href="shop.html?cat=luxury-phones&q=${encodeURIComponent(q)}">${esc(label)}</a></li>`;
  const col = (head, items) => `<div class="mc-stack"><div class="mc-col"><span class="mc-head">${head}</span><ul>${items}</ul></div></div>`;
  const iphone = grouped(devices(/^iPhone/)).map(([q, label]) => link(q, `${t('ph.custom', 'Custom')} ${label}`)).join('');
  const samsung = devices(/^Galaxy/).map(d => link(d, `Samsung ${d}`)).join('')
    || `<li><a href="phone-configurator.html?c=v1.s26u.0.black.c.none.none.signature...">${t('ph.s26', 'Design your Galaxy S26 Ultra')}</a></li><li><a href="phone-configurator.html?c=v1.zfold.0.black.l-croc-black.none.none.signature...">${t('ph.fold', 'Design your Galaxy Z Fold')}</a></li>`;
  const other = devices(/^(?!iPhone|Galaxy)/).map(d => link(d, `${t('ph.custom', 'Custom')} ${d}`)).join('')
    || `<li><a href="page.html?id=about#contact">${t('ph.other', 'Other phones, on request')}</a></li>`;
  return `<div class="mega mega-catalog mega-phones" id="mega-phones"><div class="container mc-grid">
    ${col(t('ph.iphone', 'Custom iPhone'), iphone)}${col(t('ph.samsung', 'Custom Samsung'), samsung)}${col(t('ph.otherH', 'Other'), other)}
    ${col(t('ph.choice', 'Choice'), `<li><a href="shop.html?cat=luxury-phones&for=him">${t('ph.him', 'For him')}</a></li><li><a href="shop.html?cat=luxury-phones&for=her">${t('ph.her', 'For her')}</a></li><li><a href="phone-configurator.html"><b>${t('ph.configure', 'Design your own phone')}</b></a></li>`)}
  </div></div>`;
}

function renderHeader() {
  const h = $('#site-header'); if (!h) return;
  const m = market();
  h.innerHTML = `
  <div class="topbar"><div class="container topbar-in">
    <button class="tb-btn tb-loc tb-geo" data-open-locale="country" aria-haspopup="dialog"><svg class="tb-pin" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 3 10.5l7.5 3 3 7.5z"/></svg><span class="tb-k sr-only">${t('tb.deliver', 'Deliver to')}</span><b class="tb-country" data-country-label>${esc(m.countryName)}</b><b class="tb-code" data-country-code>${m.country}</b></button>
    <div class="tb-end">
      <nav class="tb-help" aria-label="${t('tb.help', 'Help')}"><a href="shipping.html">${t('tb.ship', 'Shipping')}</a><a href="page.html?id=warranty">${t('foot.warrantyOnly', 'Warranty')}</a><a href="page.html?id=returns">${t('tb.returns', 'Returns')}</a></nav>
      <span class="tb-sep" aria-hidden="true"></span>
      <button class="tb-btn tb-loc" data-open-locale="currency" aria-haspopup="dialog"><span class="tb-k">${t('tb.currency', 'Currency')}</span>${flagHTML(curFlag(m.cur), { cls: 'flag-xs', attr: 'data-cur-flag' })}<b data-cur-label>${m.cur}</b>${ICON.chev}</button>
      <button class="tb-btn tb-loc" data-open-locale="language" aria-haspopup="dialog">${ICON.globe}<b>${esc(langInfo().name)}</b>${ICON.chev}</button>
    </div>
  </div></div>
  <nav class="nav" aria-label="Main"><div class="container nav-in">
    <a class="brand" href="index.html" aria-label="${BRAND.name}"><span>${wordmark(BRAND.name)}</span></a>
    <ul class="menu">
      <!-- no arrows: the list drops down when the pointer rests on the word (owner, 2026-11-29: "remove this ugly arrow") -->
      <li data-nav="pcs" data-mega="pcs"><a href="shop.html?cat=gaming-pcs" aria-haspopup="true">${t('nav.gaming', 'Gaming PCs')}</a></li>
      <li data-nav="work" data-mega="work"><a href="workstations.html" aria-haspopup="true">${t('nav.work', 'Workstations')}</a></li>
      <li data-nav="servers" data-mega="servers"><a href="servers.html" aria-haspopup="true">${t('nav.servers', 'Servers')}</a></li>
      <li data-nav="catalog" data-mega="catalog"><a href="catalog.html" aria-haspopup="true">${t('nav.catalog', 'Catalog')}</a></li>
      <li data-nav="phones" data-mega="phones"><a href="shop.html?cat=luxury-phones" aria-haspopup="true">${t('nav.phones', 'Smartphones')}</a></li>
      <li data-nav="services"><a href="page.html?id=services">${t('nav.services', 'Services')}</a></li>
      <li data-nav="support"><a href="page.html?id=service-center">${t('nav.support', 'Support')}</a></li>
    </ul>
    <div class="nav-actions">
      <button class="icon-btn" data-open-search aria-label="${t('a11y.search', 'Search')}">${ICON.search}</button>
      ${REMOTE   // with the back office: the buyer's own orders page (orders placed in this browser); the static preview keeps the note (QA audit 2026-11-29)
        // customer accounts (retail audit 2026-11-30): sign in / your account, and the wishlist beside it
        ? `<a class="icon-btn hide-sm" href="account.html" data-acc-link aria-label="${t('acc.signin', 'Sign in or create an account')}" title="${t('acc.title', 'Your account')}">${ICON.user}</a>
           <a class="icon-btn hdr-wish" href="account.html#wishlist" aria-label="${t('wish.title', 'Wishlist')}" title="${t('wish.title', 'Wishlist')}">${ICON.heart}<span class="cart-count wish-count" data-wish-count>0</span></a>`
        : `<button class="icon-btn hide-sm" data-toast="${t('toast.account', 'Accounts, wishlists and saved builds connect to the backend in production.')}" aria-label="${t('a11y.account', 'Account')}">${ICON.user}</button>`}
      <a class="icon-btn hdr-cmp" href="compare.html" aria-label="${tr('Compare', 'قارن')}" title="${tr('Compare', 'قارن')}">${ICON.chart}<span class="cart-count cmp-count" data-cmp-count>0</span></a>
      <button class="icon-btn cart-btn" data-open-cart aria-label="${t('a11y.cart', 'Cart')}">${ICON.bag}<span class="cart-count" data-cart-count>0</span></button>
      <button class="icon-btn burger" data-open-menu aria-label="${t('a11y.menu', 'Menu')}"><i></i><i></i></button>
    </div>
  </div>${megaGaming()}${megaWork()}${megaServers()}${megaCatalog()}${megaPhones()}</nav>`;

  // every drop-down keeps the same width, columns and type sizes (owner, 2026-11-29: "do my gaming PC and others same
  // sizes without removing anything"), and each one ends just under its own last link: stretching them all to the
  // tallest one's height left a big empty black space under the shorter ones (owner, 2026-11-29: "minimise this empty")

  // the page's own menu word in lime, and the word you click lights at once (also for a link inside its drop-down)
  const lightNav = key => $$('.menu > li[data-nav]', h).forEach(li => { const on = li.dataset.nav === key, a = $('a', li);
    li.classList.toggle('is-active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  lightNav(activeNav());
  h.addEventListener('click', e => {
    const li = e.target.closest('.menu > li[data-nav]'), mega = e.target.closest('.mega a') && e.target.closest('.mega');
    const key = li?.dataset.nav || (mega && $(`[data-mega="${mega.id.replace('mega-', '')}"]`, h)?.dataset.nav);
    if (key) lightNav(key);
  });

  // Mega menus: rest the pointer on a menu item for a moment and its panel drops down (a pass over the bar on the way
  // somewhere else opens nothing); once one is open, moving along the bar switches at once. Keyboard: focus opens it.
  let hoverT;
  $$('[data-mega]', h).forEach(li => {
    const panel = $(`#mega-${li.dataset.mega}`, h); let timer;
    const show = () => { clearTimeout(timer); clearTimeout(hoverT); $$('.mega.open', h).forEach(x => x !== panel && x.classList.remove('open'));
      panel.classList.add('open'); h.classList.add('mega-open'); li.classList.add('on'); $$('[data-mega]', h).forEach(x => x !== li && x.classList.remove('on')); hydrateMedia(panel); };
    const open = () => { clearTimeout(timer); clearTimeout(hoverT); if ($('.mega.open', h)) show(); else hoverT = setTimeout(show, 180); };
    const close = () => { clearTimeout(hoverT); timer = setTimeout(() => { panel.classList.remove('open'); li.classList.remove('on'); if (!$('.mega.open', h)) h.classList.remove('mega-open'); }, 220); };
    li.addEventListener('mouseenter', open); li.addEventListener('mouseleave', close);
    panel.addEventListener('mouseenter', () => clearTimeout(timer)); panel.addEventListener('mouseleave', close);
    li.addEventListener('focusin', show); panel.addEventListener('focusout', e => !panel.contains(e.relatedTarget) && !li.contains(e.relatedTarget) && close());
    li.addEventListener('keydown', e => { if (e.key === 'Escape') { panel.classList.remove('open'); li.classList.remove('on'); h.classList.remove('mega-open'); } });
  });
}

// ── Product lists (owner, 2026-11-29: analytics built in): any container marked data-track-list="<name>" reports the
// products it shows when it comes into view — and again when its products change (a filter) — as view_item_list, and
// a click on one of them as select_item, with its place in the list. Product links are product.html?id=… links.
const listIds = el => { const ids = []; el.querySelectorAll('a[href*="product.html?id="]').forEach(a => {
  const id = new URL(a.getAttribute('href'), location.href).searchParams.get('id'); if (id && !ids.includes(id)) ids.push(id); }); return ids; };
const listSent = new WeakMap(), listShown = new WeakSet(), listWatched = new WeakSet();
function sendList(el) {
  const ids = listIds(el).slice(0, 30), sig = ids.join(','), name = el.dataset.trackList || 'List';
  if (!ids.length || listSent.get(el) === sig) return;
  listSent.set(el, sig);
  track('view_item_list', { list: name, items: ids.map((id, i) => gaItem(byId(id) || { id }, { index: i, list: name })) });
}
let listIO = null;
function watchLists() {
  if (listIO) return;
  // any part of a list on screen counts (a 24-card grid is taller than the screen, so a share of it never would)
  listIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { listShown.add(e.target); sendList(e.target); } else listShown.delete(e.target); }), { threshold: 0, rootMargin: '0px 0px -80px 0px' });
  const scan = () => $$('[data-track-list]').forEach(el => {
    if (!listWatched.has(el)) { listWatched.add(el); listIO.observe(el); }
    else if (listShown.has(el)) sendList(el);              // its products changed while in view
  });
  let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 400); }).observe(document.body, { childList: true, subtree: true });
  scan();
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href*="product.html?id="]'), el = a?.closest('[data-track-list]'); if (!el) return;
    const id = new URL(a.getAttribute('href'), location.href).searchParams.get('id'), name = el.dataset.trackList || 'List';
    track('select_item', { list: name, items: [gaItem(byId(id) || { id }, { index: Math.max(0, listIds(el).indexOf(id)), list: name })] });
  }, true);
}

// Popular searches — shown in the search panel and the footer; only searches that find products are listed
// The footer's payment tiles (owner, 2026-12-02: "make what I have the same logos like this"): one white tile per way to
// pay, the card one as Visa + Mastercard. Wordmarks are simple-icons used as a mask in the brand's colour; an official
// file listed in PAY_MARKS (config.js, from the brand's merchant kit) replaces the drawn tile.
const PAY_TILES = { card: ['visa', 'mastercard'], bank: ['bank'], crypto: ['crypto'], apple: ['apple'], google: ['google'] };
function payTile(k, label) {
  if (PAY_MARKS[k]) return `<span class="pm"><img src="${esc(PAY_MARKS[k])}" alt="${esc(label)}" loading="lazy"></span>`;
  const mark = n => `<i aria-hidden="true" style="--logo:url(${PARTNER_ICONS}${n}.svg)"></i>`;
  const tile = (inner, name = label) => `<span class="pm pm-${k}" role="img" aria-label="${esc(name)}">${inner}</span>`;
  switch (k) {
    case 'visa': return tile(mark('visa'), 'Visa');
    case 'mastercard': return tile('<svg viewBox="0 0 32 20" aria-hidden="true"><circle cx="11" cy="10" r="8" fill="#EB001B"/><circle cx="21" cy="10" r="8" fill="#F79E1B"/>'
      + '<path d="M16 3.755A8 8 0 0 1 16 16.245 8 8 0 0 1 16 3.755z" fill="#FF5F00"/></svg>', 'Mastercard');
    case 'apple': return tile(`${mark('apple')}<b>Pay</b>`);
    case 'google': return tile(mark('googlepay'));
    case 'crypto': return tile(`${mark('bitcoin')}<b>${esc(label)}</b>`);
    case 'bank': return tile(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 9.5 12 4l9 5.5M5.5 11v6.5M10 11v6.5M14 11v6.5M18.5 11v6.5M3 20h18"/></svg><b>${esc(label)}</b>`);
  }
  return tile(`<b>${esc(label)}</b>`);
}
// cards and wallets first, then bank transfer and crypto: where the footer column is narrow they wrap as two tidy rows
const PAY_ORDER = ['visa', 'mastercard', 'apple', 'google', 'bank', 'crypto'];
const payMarks = () => PAYMENTS.flatMap(p => (PAY_TILES[p.key] || [p.key]).map(k => [k, k === 'visa' || k === 'mastercard' ? k : t('pay.' + p.key, p.en)]))
  .sort((a, b) => (PAY_ORDER.indexOf(a[0]) + 1 || 99) - (PAY_ORDER.indexOf(b[0]) + 1 || 99)).map(([k, l]) => payTile(k, l)).join('');

const POPULAR = ['RTX 5090', 'RTX 5080', 'RTX 5070 Ti', 'RX 9070 XT', '9800X3D', 'Core Ultra 9', 'OLED monitor', '240Hz', 'Wireless headset',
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
    [group(t('nav.gaming', 'Gaming PCs'), [['shop.html?cat=gaming-pcs', t('foot.allModels', 'All models')], ['gaming-pcs.html', t('foot.series', 'Compare the series')],
        ['configure.html', t('foot.configurator', 'Configurator')], ['shop.html?cat=gaming-pcs&help=1', t('mc.help', 'Help me choose')], ['configure.html?mode=guided', t('foot.ka', 'Build with Ra')]]),
     group(t('nav.work', 'Workstations'), [['workstations.html', t('mc.ak', 'AK workstations')], ['shop.html?cat=workstations', t('foot.allModels', 'All models')], ['configure.html?preset=thoth-pro', t('foot.configurator', 'Configurator')],
        ['page.html?id=business#studios', t('foot.studios', 'For studios & engineering')]])],
    [group(t('nav.servers', 'Servers & AI'), [['servers.html', t('mc.akr', 'AK R servers')], ['shop.html?cat=servers', t('foot.allServers', 'All servers')], ['server.html', t('foot.serverCfg', 'Server configurator')]]),
     group(t('nav.components', 'Components'), [catLink('graphics-cards'), catLink('processors'),
        catLink('motherboards'), catLink('memory'), catLink('storage'),
        catLink('hdd'), catLink('power-supplies'), catLink('cases'), catLink('cooling')])],
    [group(t('foot.peripherals', 'Peripherals'), [catLink('monitors'), catLink('keyboards'), catLink('mice'),
        catLink('headsets'), catLink('gaming-chairs')]),
     group(t('foot.devices', 'Devices'), [catLink('luxury-phones')])],
    [group(t('foot.services', 'Services'), [['page.html?id=services', t('foot.allServices', 'All services')], ['page.html?id=services#upgrades', t('sv.1t', 'Upgrades')],
        ['page.html?id=services#maintenance', t('sv.2t', 'Maintenance')], ['page.html?id=service-center', t('sv.5t', 'Repairs')], ['page.html?id=services#customisation', t('sv.3t', 'Customisation')]]),
     group(t('foot.buyers', 'For buyers'), [['shipping.html', t('foot.payDelivery', 'Payment & delivery')], ['page.html?id=instalments', tr('Instalments', 'التقسيط')], ['page.html?id=warranty', t('foot.warrantyOnly', 'Warranty')],
        ['page.html?id=returns', t('foot.returns', 'Returns & exchange')], ['page.html?id=terms', t('foot.terms', 'Terms of sale')],
        ['page.html?id=privacy', t('foot.privacy', 'Privacy Policy')], ['index.html#faq', t('foot.faq', 'FAQ')]])],
    [group(t('foot.company', 'Company'), [['page.html?id=about', t('foot.aboutUs', 'About us')], [REMOTE ? 'contact.html' : 'page.html?id=about#contact', t('foot.contact', 'Contact')],
        ['index.html#atelier', t('foot.atelier', 'Custom atelier')], ['index.html#news', t('foot.news', 'News')], ['sitemap.html', t('foot.sitemap', 'Site map')]]),
     group(t('foot.business', 'For business'), [['page.html?id=business', t('foot.corporate', 'Corporate orders')], ['page.html?id=business#esports', t('foot.clubs', 'Game clubs & esports')],
        ['page.html?id=business#servers', t('nav.servers', 'Servers & AI')], ['compliance.html', t('foot.compliance', 'Compliance forms')]])],
  ];
  f.innerHTML = `<div class="container">
    <div class="foot-top">
      <div class="foot-brand">
        <!-- the footer logo and the "Power, forged by hand…" line are gone (owner, 2026-12-02: "no need") -->
        <form class="news" data-newsletter><label class="sr-only" for="nl">${t('foot.email', 'Email address')}</label>
          <input id="nl" type="email" required placeholder="${t('foot.email', 'Email address')}"><button class="btn btn-sm btn-gold">${t('foot.subscribe', 'Subscribe')}</button></form>
        <!-- popular searches fill the space under the brand (owner, 2026-11-28) -->
        <div class="foot-popular"><h4>${t('search.popular', 'Popular searches')}</h4><div class="foot-chips">${popularSearches().map(q => `<a class="chip" href="shop.html?q=${encodeURIComponent(q)}">${esc(q)}</a>`).join('')}</div></div>
        <!-- the ways to pay as logo tiles, under Popular searches instead of a row of words on the bottom line (owner, 2026-12-02) -->
        <div class="foot-paybox"><h4>${tr('Ways to pay', 'طرق الدفع')}</h4><div class="foot-pay">${payMarks()}</div></div>
      </div>
      <nav class="foot-map" aria-label="${t('foot.sitemap', 'Site map')}">${cols.map(c => `<div class="foot-col">${c.join('')}</div>`).join('')}
</nav>
    </div>
    <div class="foot-bottom">
      <span>© ${new Date().getFullYear()} ${BRAND.name}. ${t('foot.rights', 'All rights reserved.')}</span>
      <div class="foot-ctrl"><button class="tb-btn" data-open-locale="country">${ICON.pin}<span data-market-label>${market().country} · ${market().cur}</span></button><button class="tb-btn" data-open-locale="language">${ICON.globe}<span>${esc(langInfo().name)}</span></button></div>
    </div></div>`;
  // the knife on the footer line only at the end of a page (owner, 2026-11-30: "when I move from page to page this should
  // be removed from up, I only asked it down"): while a page is still loading its footer sits right under the header, so
  // the knife waits until there is about a screen of content above it (main.css → .footer.knife-on)
  if (!f.dataset.knife) {
    f.dataset.knife = '1';
    const knife = () => f.classList.toggle('knife-on', f.getBoundingClientRect().top + scrollY > innerHeight * .9);
    // measured on the next frame, not inside the observer: Safari reported "ResizeObserver loop completed with undelivered
    // notifications" on most pages when the page grew while this measured it (2026-12-01 browser check)
    let kf = 0; const knifeSoon = () => { if (!kf) kf = requestAnimationFrame(() => { kf = 0; knife(); }); };
    knife(); if ('ResizeObserver' in window) new ResizeObserver(knifeSoon).observe(document.body); addEventListener('resize', knifeSoon, { passive: true });
  }
}

function renderOverlays() {
  const wrap = document.createElement('div');
  const cs = countries(), m = market();
  const cBtn = x => `<button type="button" class="loc-opt" role="radio" aria-checked="${x.code === m.country}" data-loc-country="${x.code}" data-name="${esc(x.name.toLowerCase())}">${flagHTML(x.code)}<span>${esc(x.name)}</span><b>${x.code}</b></button>`;
  const curBtn = c => `<button type="button" class="loc-opt" role="radio" aria-checked="${c === m.cur}" data-loc-cur="${c}" data-name="${esc(currencyName(c).toLowerCase())}">${flagHTML(curFlag(c))}<span>${esc(currencyName(c))}</span><b>${c}</b></button>`;
  // languages carry their own script, not a country's flag (Arabic is not one country, English not one flag)
  const GLYPH = { en: 'En', ar: 'ع', fr: 'Fr', es: 'Es', de: 'De', ru: 'Ру', zh: '中', hi: 'हि' };
  const langBtn = l => `<button type="button" class="loc-opt loc-lang" role="radio" aria-checked="${l.code === getLang()}" data-loc-lang="${l.code}"><i class="lang-glyph" lang="${l.code}" aria-hidden="true">${GLYPH[l.code] || l.code}</i><span lang="${l.code}" dir="${l.dir || 'ltr'}">${esc(l.name)}</span><small>${esc(langLabel(l.code))}</small></button>`;
  const locDialog = `
  <dialog class="modal loc-modal" id="locale-modal" aria-labelledby="loc-h">
    <header><h3 id="loc-h">${t('loc.title', 'Delivery, currency & language')}</h3><button class="icon-btn" data-close-modal aria-label="${t('a11y.close', 'Close')}">${ICON.close}</button></header>
    <div class="loc-tabs" role="tablist">
      <button type="button" role="tab" data-loc-tab="country" aria-selected="true">${flagHTML(m.country, { cls: 'flag-tab', attr: 'data-country-flag' })}<span>${t('tb.deliver', 'Deliver to')}</span><small data-country-label>${esc(m.countryName)}</small></button>
      <button type="button" role="tab" data-loc-tab="currency" aria-selected="false">${flagHTML(curFlag(m.cur), { cls: 'flag-tab', attr: 'data-cur-flag' })}<span>${t('tb.currency', 'Currency')}</span><small data-cur-label>${m.cur}</small></button>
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
    ['shop.html?cat=gaming-pcs', t('nav.gaming', 'Gaming PCs'), 'pcs'], ['workstations.html', t('nav.work', 'Workstations'), 'work'], ['servers.html', t('nav.servers', 'Servers'), 'servers'],
    ['catalog.html', t('nav.catalog', 'Catalog'), 'catalog'], ['shop.html?cat=components', t('nav.components', 'Components')], ['shop.html?cat=luxury-phones', t('nav.phones', 'Smartphones'), 'phones'],
    ['shop.html?cat=peripherals', t('nav.peripherals', 'Peripherals')], ['configure.html', t('nav.configure', 'Configure')]];
  const navNow = activeNav();
  wrap.innerHTML = `
  <aside class="drawer" id="cart" aria-hidden="true"><div class="scrim" data-close></div>
    <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="${t('cart.title', 'Your cart')}">
      <header class="drawer-head"><h3>${t('cart.title', 'Your cart')}</h3><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></header>
      <div class="drawer-body" data-cart-items></div><footer class="drawer-foot" data-cart-foot></footer>
    </div></aside>
  <div class="search" id="search" aria-hidden="true"><div class="scrim" data-close></div>
    <div class="search-panel" role="dialog" aria-modal="true" aria-label="${t('a11y.search', 'Search')}">
      <div class="search-bar">${ICON.search}<input type="search" autocomplete="off" data-search-input placeholder="${t('search.ph2', 'What are you looking for?')}"><button class="search-close" data-close>${t('search.close', 'Close')}</button></div>
      <div class="search-home" data-search-home>${searchHome()}</div>
      <div class="search-results" data-search-results data-track-list="Search" hidden></div>
    </div></div>
  <div class="mmenu" id="mmenu" aria-hidden="true"><div class="scrim" data-close></div>
    <div class="mmenu-panel" role="dialog" aria-modal="true">
      <div class="mmenu-head"><a class="brand" href="index.html" aria-label="${BRAND.name}"><span>${wordmark(BRAND.name)}</span></a><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
      <nav class="mmenu-links">${mobileLinks.map(([h, l, k], i) => `<a href="${h}" style="--i:${i}"${k && k === navNow ? ' class="is-active" aria-current="page"' : ''}>${l}${ICON.arrow}</a>`).join('')}</nav>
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
  if (id === 'search') hydrateMedia(el);   // the featured PCs' renders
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
// The saved cart can also arrive in a #carry link from another country site, so keep only well-formed lines: a known
// shape, 1–10 of each (the checkout's limit), a real price, and links to our own pages only (QA audit 2026-11-29).
const OWN_LINK = /^(product|configure|server)\.html(\?[^"'<>\s`]*)?$/;
items = (Array.isArray(items) ? items : []).filter(i => i && typeof i === 'object' && typeof i.key === 'string' && typeof i.id === 'string'
  && Number.isFinite(Number(i.price)) && Number(i.price) >= 0).map(i => ({ ...i, name: String(i.name ?? ''), price: Number(i.price),
  qty: Math.max(1, Math.min(10, Math.floor(Number(i.qty)) || 1)), href: OWN_LINK.test(i.href || '') ? i.href : `product.html?id=${encodeURIComponent(i.id)}`,
  // a line for one of our products under a key that is neither the product nor one of its variants: the product itself (its price is refreshed below)
  key: byId(i.id) && i.key !== i.id && !i.key.startsWith(i.id + '|') ? i.id : i.key }));
// a price changed in the back office since the item was added: the cart shows today's price
if (REMOTE) for (const i of items) { if (i.key === i.id) { const p = byId(i.id); if (p && typeof p.price === 'number' && !p.cv && !p.family) i.price = p.price; } }
// …in this market's 99 endings: a product line takes the product's price, a tier / colour / storage line its variant's
// (both already repriced for this market); a build or set keeps the amount it was added at (_net) and takes that to the
// nearest …99 here — always from _net, so switching country back and forth never drifts (warranty lines follow their item)
function rechargeCart() {
  const m = shelfMarket();
  for (const i of items) {
    const p = byId(i.id);
    if (i.key === i.id && p && typeof p.price === 'number' && !p.cv && !p.family) { i.price = p.price; continue; }
    if (i.id === 'warranty') continue;
    const sku = i.key.startsWith(i.id + '|') ? i.key.slice(i.id.length + 1) : null;
    const v = sku && [...(p?.family?.variants || []), ...(p?.variants || [])].find(x => x.sku === sku);
    if (v && typeof v.price === 'number') { i.price = v.price; continue; }
    if (i._net == null) i._net = i.price;
    i.price = shelfNet(i._net, m, shelfCat(p) || (i.id === 'phone-builder' ? 'luxury-phones' : undefined));   // a configured phone: phones keep their figures
  }
}
rechargeCart();
const saveCart = () => { localStorage.setItem(CART_KEY, JSON.stringify(items)); renderCart(); document.dispatchEvent(new CustomEvent('cart:change')); };
export const cart = {
  get items() { return items; },
  add(item) { const ex = items.find(i => i.key === item.key); if (ex) ex.qty = Math.min(10, ex.qty + (item.qty || 1)); else items.push({ qty: 1, ...item }); saveCart();
    if (item.id !== 'warranty') { const n = item.qty || 1; track('add_to_cart', { items: [cartItem(item, n)], value: +(item.price * n).toFixed(2) }); } },
  setQty(key, q) { const it = items.find(i => i.key === key); if (!it) return; const was = it.qty; it.qty = Math.max(0, Math.min(10, q)); if (!it.qty) items = items.filter(i => i !== it); saveCart();
    if (it.qty < was && it.id !== 'warranty') track('remove_from_cart', { items: [cartItem(it, was - it.qty)], value: +(it.price * (was - it.qty)).toFixed(2) });
    else if (it.qty > was && it.id !== 'warranty') track('add_to_cart', { items: [cartItem(it, it.qty - was)], value: +(it.price * (it.qty - was)).toFixed(2) }); },
  remove(key) { const it = items.find(i => i.key === key); items = items.filter(i => i.key !== key); saveCart();
    if (it && it.id !== 'warranty') track('remove_from_cart', { items: [cartItem(it, it.qty)], value: +(it.price * it.qty).toFixed(2) }); },
  clear() { items = []; saveCart(); },                 // after an order: emptied, not reported as removed
  count: () => items.reduce((n, i) => n + i.qty, 0),
  subtotal: () => items.reduce((s, i) => s + i.price * i.qty, 0),
};
// a cart line as a GA4 item (the shop's product when it knows it, else the line itself), and the whole cart
export const cartItem = (i, qty = i.qty) => gaItem(byId(i.id) || { id: i.id, name: i.name }, { qty, price: i.price });
export const cartItems = () => items.filter(i => i.id !== 'warranty').map(i => cartItem(i));
// the quantity chosen on a product page ([data-pdp-qty], pdp-extras.js), 1 elsewhere
export const pageQty = () => Math.max(1, Math.min(10, Math.floor(+document.querySelector('[data-pdp-qty]')?.value || 1)));
export function addProduct(p, variant, qty = 1) {
  cart.add({ qty, key: p.id + (variant ? '|' + variant.sku : ''), id: p.id, name: p.name, href: `product.html?id=${p.id}`,
    sub: variant ? `${variant.color} · ${variant.storage}` : p.short, price: variant?.price ?? p.price, sku: variant?.sku || p.sku,
    media: variant ? { ...p.media, c1: variant.c1, c2: variant.c2 } : p.media });
}
// Items no UAE shop has in stock ship from the USA (stock "usa"). Owner, 2026-11-29: the whole order then waits for them —
// 21 days plus the market's usual working days — and the cart and checkout say so, naming the items, so the customer
// knows before paying. Recomputed on every cart or country change; backend/orders.py notes the same on the order.
export const USA_DAYS = 21;
export function orderEta(list = items, m = market()) {
  const usa = list.filter(i => byId(i.id)?.stock === 'usa');
  // ELIXIR builds are built to order (owner, 2026-11-30): up to 21 days before they ship (elixir-data.js buildDays)
  const built = list.filter(i => byId(i.id)?.series === 'elixir');
  if (!usa.length && built.length) {
    const [lo, hi = lo] = (String(m.eta || '').match(/\d+/g) || []).map(Number);
    const total = lo ? (hi > lo ? `${lo + USA_DAYS}–${hi + USA_DAYS}` : `${lo + USA_DAYS}`) : `${USA_DAYS}+`;
    const shown = esc([...new Set(built.map(i => i.name))].join(', '));
    return { total, names: built.map(i => i.name), html: `<div class="cart-eta" role="note"><b>${t('cart.etaTitle', 'Delivery in about {total} days', { total })}</b><span>${t('cart.etaBuilt', 'Built to order for you ({items}): up to {d} days to build and test, then {eta} working days for delivery.', { items: shown, d: USA_DAYS, eta: m.eta })}</span></div>` };
  }
  if (!usa.length) return null;
  const [lo, hi = lo] = (String(m.eta || '').match(/\d+/g) || []).map(Number);
  const total = lo ? (hi > lo ? `${lo + USA_DAYS}–${hi + USA_DAYS}` : `${lo + USA_DAYS}`) : `${USA_DAYS}+`;
  const names = usa.map(i => i.name), shown = esc(names.length > 3 ? `${names.slice(0, 3).join(', ')}…` : names.join(', '));
  const why = usa.length === 1
    ? t('cart.etaUsa1', '{items} ships from the USA, so your whole order ships together: about {usa} days + {eta} working days.', { items: shown, usa: USA_DAYS, eta: m.eta })
    : t('cart.etaUsaN', '{n} items ship from the USA ({items}), so your whole order ships together: about {usa} days + {eta} working days.', { n: usa.length, items: shown, usa: USA_DAYS, eta: m.eta });
  return { total, names, html: `<div class="cart-eta" role="note"><b>${t('cart.etaTitle', 'Delivery in about {total} days', { total })}</b><span>${why}</span></div>` };
}
// checkout: true for the cart and checkout — in the GCC, VAT added as a percentage (owner, 2026-11-29) — and, in the
// checkout, the order's processing fee (AED 5 as the customer sees it); backend/orders.py totals charges exactly this.
// The fee shows only in the checkout's last step, right before paying, never on product pages or in the cart (owner,
// 2026-12-02: "the processing fee only at checkout … outside it looks like a scam"): the cart passes fee: false.
// Elsewhere (the builder) a total is a price: VAT only where the shelf includes it (the UAE), no fee.
export function totals(sub, m = market(), { checkout = false, fee: withFee = checkout } = {}) {
  const ship = !sub || m.ship === 0 || (m.freeShip && sub >= m.freeShip) ? 0 : m.ship;
  const fee = withFee && sub ? PROCESSING_FEE / (m.incl ? 1 + (+m.vat || 0) : 1) : 0;
  const rate = m.incl || (checkout && m.vatAtCheckout) ? (+m.vat || 0) : 0;
  const tax = (sub + fee + ship) * rate;
  return { sub, ship, fee, tax, total: sub + fee + ship + tax };
}
// a cart line's link; an ELIXIR build has no product page, so its line opens the ELIXIR page at that build
const lineHref = i => { const p = byId(i.id); return p && OFF_LIST.has(p.series) ? pageOf(p) : i.href; };
export function renderCart() {
  const n = cart.count();
  paintCmp();
  $$('[data-cart-count]').forEach(el => { el.textContent = n; el.classList.toggle('has', n > 0); });
  const body = $('[data-cart-items]'), foot = $('[data-cart-foot]'); if (!body) return;
  if (!items.length) {
    // an empty cart: Ra, a little sad, asks the customer to come back (owner, 2026-11-28) — two clean ways forward
    body.innerHTML = `<div class="cart-empty">
      <span class="cart-ra" data-cart-ra aria-hidden="true"></span>
      <p class="cart-empty-t">${t('cart.emptyT', 'Your cart is empty 🥺')}</p>
      <p class="cart-empty-s">${t('cart.emptyS', 'Ra is a little sad… let’s find you something amazing.')}</p>
      <div class="cart-empty-acts">
        <a class="btn btn-gold" href="configure.html" data-cart-ra-mood="happy">${t('cta.configure', 'Configure your PC')} ${ICON.arrow}</a>
        <button type="button" class="btn btn-ghost" data-cart-help data-cart-ra-mood="wave">${t('cart.help', 'Help me choose, Ra')}</button>
      </div></div>`;
    foot.innerHTML = '';
    import('./ka.js?v=e3ae331418').then(({ kaSVG }) => {   // loaded on demand: ka.js itself imports this file
      const spot = $('[data-cart-ra]', body); if (!spot || spot.firstChild) return;
      spot.innerHTML = kaSVG(132); const ra = $('.ka', spot); if (!ra) return;
      ra.dataset.mood = 'sad';
      $$('[data-cart-ra-mood]', body).forEach(b => {   // he cheers up as the customer points at a way forward
        b.addEventListener('pointerenter', () => { ra.dataset.mood = b.dataset.cartRaMood; });
        b.addEventListener('pointerleave', () => { ra.dataset.mood = 'sad'; });
      });
    }).catch(() => {});
    $('[data-cart-help]', body)?.addEventListener('click', () => {
      closeLayers();
      if (window.kaAsk) window.kaAsk('recommend a gaming pc'); else location.href = 'shop.html?cat=gaming-pcs&help=1';
    });
    return;
  }
  body.innerHTML = items.map(i => `<div class="cart-item">
      <a class="cart-thumb" href="${esc(lineHref(i))}">${mediaHTML(i.media, { size: 240, alt: i.name })}</a>
      <div class="cart-info"><a href="${esc(lineHref(i))}" class="cart-name">${esc(i.name)}</a><span class="muted">${esc(i.sub || '')}</span>${byId(i.id)?.stock === 'usa' ? `<span class="stock stock-usa cart-usa">${stockLabel('usa')}</span>` : ''}
        <div class="qty"><button data-qty="${esc(i.key)}" data-d="-1" aria-label="−">${ICON.minus}</button><span>${i.qty}</span><button data-qty="${esc(i.key)}" data-d="1" aria-label="+">${ICON.plus}</button>
        <button class="rm" data-rm="${esc(i.key)}" aria-label="${t('cart.remove', 'Remove')}">${ICON.trash}</button></div></div>
      <strong data-price="${i.price * i.qty}">${money(i.price * i.qty)}</strong></div>`).join('');
  const m = market(), tt = totals(cart.subtotal(), m, { checkout: true, fee: false });
  // the delivery price and the processing fee show in the checkout's last step, right before paying (owner, 2026-11-30
  // and 2026-12-02); the cart says when delivery is free and how far the free-delivery line is, and its total is before
  // delivery
  const pre = tt.ship ? totals(cart.subtotal(), { ...m, ship: 0 }, { checkout: true, fee: false }) : tt;
  const left = m.freeShip ? Math.max(0, m.freeShip - tt.sub) : 0;
  // several graphics cards, or any server, workstation or professional GPU: the business may need the compliance forms
  const gpus = items.reduce((n, i) => n + (byId(i.id)?.cat === 'graphics-cards' ? i.qty : 0), 0), needsForms = gpus >= 3 || items.some(i => controlled(byId(i.id)));
  foot.innerHTML = `
    ${m.freeShip ? `<div class="ship-bar"><span>${left ? t('cart.toFree', '{x} away from free delivery', { x: money(left) }) : t('cart.free', 'Free insured delivery unlocked')}</span><i style="--p:${Math.min(1, tt.sub / m.freeShip)}"></i></div>` : ''}
    <dl class="totals">
      <dt>${t('cart.sub', 'Subtotal')}</dt><dd>${money(tt.sub)}</dd>
      <dt>${t('cart.ship', 'Delivery')}</dt><dd>${tt.ship ? t('cart.shipAtCheckout', 'At checkout') : t('cart.freeShort', 'Free')}</dd>
      ${!m.incl && pre.tax ? `<dt>${t('cart.vatAdd', 'VAT ({rate}%)', { rate: Math.round(m.vat * 100) })}</dt><dd>${money(pre.tax, { tax: false })}</dd>` : ''}
      <dt class="grand">${tt.ship ? t('cart.totalPre', 'Total before delivery') : t('cart.total', 'Total')}</dt><dd class="grand">${money(pre.total, { tax: false })}</dd>
    </dl>
    ${orderEta(items, m)?.html || ''}
    ${m.incl && m.vat ? `<p class="muted small">${t('cart.vatIncl', 'Includes {tax} of {x}', { tax: m.tax, x: money(pre.tax, { tax: false }) })}</p>` : ''}
    ${needsForms ? complianceHTML(t('cf.n.cart', 'Ordering for a business?')) : ''}
    ${m.tabby ? `<p class="tabby">${t('cart.tabby', 'or 4 interest-free payments of {x} with Tabby', { x: money(tt.total / 4, { tax: false }) })}</p>` : ''}
    <button class="btn btn-gold btn-block" ${REMOTE ? 'data-checkout' : `data-toast="${t('toast.checkout', 'Checkout connects to card, bank transfer, crypto, Apple Pay and Google Pay in production.')}"`}>${t('cart.checkout', 'Secure checkout')} ${ICON.arrow}</button>`;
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
// Before anything is typed the panel is a small shop window (owner, 2026-11-28): popular searches, four featured gaming
// PCs with what is inside them, and gaming PCs by graphics card. Typing swaps it for live results.
const PC_GPU_CHIPS = [['nvidia', [['5060', '5060 / Ti'], ['5070', '5070 / Ti'], ['5080', '5080'], ['5090', '5090']]],
  ['amd', [['9060', '9060 XT'], ['9070', '9070 / XT']]]];
function pcSpecLine(p) {
  const s = p.family?.default?.specs || p.specs || {}, a = p.attrs || {};
  const short = v => String(v || '').replace(/^(NVIDIA|AMD|Intel)\s+/i, '').replace(/\s*\[.*$/, '').replace(/\s*\(.*$/, '').replace(/^GeForce\s+/, 'GeForce ').trim();
  const g = short(s.Graphics || a.gpu), gpu = (g.match(/(GeForce )?RTX (PRO )?\d{4}( Ti| SUPER)?|(Radeon )?RX \d{4}( XT| GRE)?/) || [g])[0], cpu = short(s.Processor || a.cpu).replace(/\s+(Processor|\d+ Cores.*)$/i, ''), ram = (String(s.Memory || a.ram || '').match(/\d+\s?GB/) || [''])[0].replace(' ', '');
  return [gpu, cpu.split(/\s+·\s*/)[0], ram].filter(Boolean).join(' · ') || p.short || '';
}
function searchHome() {
  const pcs = PRODUCTS.filter(p => p.cat === 'gaming-pcs' && p.price != null).sort((a, b) => a.price - b.price);
  // four across the range: the best sellers first, then one from each price quarter
  const picks = [...pcs.filter(p => p.tags?.includes('best')), ...[.15, .45, .7, .92].map(f => pcs[Math.floor(f * (pcs.length - 1))])]
    .filter((p, i, a) => p && a.indexOf(p) === i).slice(0, 4).sort((a, b) => a.price - b.price);
  const chips = PC_GPU_CHIPS.map(([maker, list]) => {
    const live = list.filter(([k]) => PC_FINDER.gpu[k] && pcs.some(p => pcMatches(p, { gpu: k })));
    // the makers' logos in their own colours (owner, 2026-12-02): NVIDIA green, AMD red — the icon used as a mask
    return live.length ? `<span class="sh-maker sh-${maker}" role="img" aria-label="${maker === 'amd' ? 'AMD' : 'NVIDIA'}" style="--logo:url(${PARTNER_ICONS}${maker}.svg)"></span>${live.map(([k, l]) => `<a class="sh-chip" href="shop.html?cat=gaming-pcs&gpu=${k}">${l}</a>`).join('')}` : '';
  }).join('');
  return `<div class="sh-grid">
      <div class="sh-pop"><h4>${t('search.popular', 'Popular searches')}</h4><div class="sh-pop-list">${popularSearches().slice(0, 12).map(x => `<button type="button" data-q="${esc(x)}">${ICON.search}<span>${esc(x)}</span></button>`).join('')}</div></div>
      <div class="sh-feat">${picks.map(p => `<a class="sh-card" href="product.html?id=${p.id}"><span class="sh-img">${mediaHTML(p.photo || p.media, { size: 260, alt: p.name })}</span>
        <span class="sh-txt"><small>${t('search.gamingPc', 'Gaming PC')}</small><strong>${esc(p.name)}</strong><span>${esc(pcSpecLine(p))}</span>
        <b>${p.fromPrice ? `${t('pan.from', 'From')} ` : ''}<span data-price="${p.price}">${money(p.price)}</span></b></span></a>`).join('')}</div></div>
    ${chips ? `<div class="sh-gpu"><h4>${t('search.byGpu', 'Gaming PCs by graphics card')}</h4><div class="sh-chips">${chips}</div></div>` : ''}`;
}
function runSearch(q) {
  const box = $('[data-search-results]'); if (!box) return;
  const home = $('[data-search-home]'); if (home) home.hidden = !!q.trim(); box.hidden = !q.trim();
  if (!q.trim()) { box.innerHTML = ''; return; }
  const num = q.trim().match(/^(?:#|sku\s*:?\s*|no\.?\s*)?(\d{1,6})$/i)?.[1], byNo = num && byNumber(num);
  const all = byNo ? [byNo, ...search(q, SEARCHABLE).filter(p => p !== byNo)] : search(q, SEARCHABLE), res = all.slice(0, 7);   // ELIXIR too
  clearTimeout(runSearch.t); runSearch.t = setTimeout(() => q.trim().length > 1 && track('search', { query: q.trim().slice(0, 80), value: all.length }), 1500);
  box.innerHTML = res.length ? res.map(p => `<a class="sr" href="${pageOf(p)}">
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
    const sw = e.target.closest('[data-sw]');
    if (sw) { e.preventDefault(); cardSwatch(sw); return; }
    const el = e.target.closest('[data-checkout],[data-open-search],[data-open-cart],[data-open-menu],[data-open-market],[data-open-locale],[data-loc-tab],[data-loc-country],[data-loc-cur],[data-loc-lang],[data-close-modal],[data-lang-toggle],[data-close],[data-add],[data-toast],[data-acc],[data-qty],[data-rm],[data-market],[data-q]');
    if (!el) return;
    if (el.matches('[data-open-search]')) { openLayer('search'); }
    else if (el.matches('[data-open-cart]')) { renderCart(); openLayer('cart'); if (items.length) track('view_cart', { items: cartItems(), value: +cart.subtotal().toFixed(2) }); }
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
      const id = el.dataset.add, home = byId(id); if (!home) return;
      const ed = home.cv?.find(v => v.id === id), pc = el.dataset.variant && home.family?.variants.find(v => v.sku === el.dataset.variant);
      const p = ed ? { ...home, ...ed } : home;   // a colour edition picked on the card goes in as itself
      if (pc) cart.add({ key: `${p.id}|${pc.sku}`, id: p.id, name: p.name, href: `product.html?id=${encodeURIComponent(p.id)}&tier=${pc.tier}&color=${pc.color}`,
        sub: [TIERS[pc.tier], pc.color === 'white' ? t('pdp.white', 'White') : t('pdp.black', 'Black')].filter(Boolean).join(' · '), price: pc.price, sku: pc.sku, media: pc.media });
      else addProduct(p, p.variants?.[0]);
      flyToCart(el.closest('.card')?.querySelector('.media') || el);
      toast(t('toast.added', 'Added to cart: {name}', { name: p.name }));
    }
    else if (el.matches('[data-toast]')) { e.preventDefault(); toast(el.dataset.toast); }
    else if (el.matches('[data-checkout]')) { e.preventDefault(); closeLayers(); import('./checkout.js?v=e3ae331418').then(m => m.openCheckout()).catch(err => { console.error(err); toast(t('co.fail', 'The checkout could not open. Please try again.')); }); }
    else if (el.matches('[data-acc]')) { const open = el.getAttribute('aria-expanded') === 'true'; if (el.closest('[data-acc-single]')) $$('[data-acc]', el.closest('[data-acc-single]')).forEach(b => b.setAttribute('aria-expanded', 'false')); el.setAttribute('aria-expanded', String(!open)); }
    else if (el.matches('[data-qty]')) { const it = items.find(i => i.key === el.dataset.qty); it && cart.setQty(it.key, it.qty + +el.dataset.d); }
    else if (el.matches('[data-rm]')) cart.remove(el.dataset.rm);
    else if (el.matches('[data-q]')) { const inp = $('[data-search-input]'); inp.value = el.dataset.q; runSearch(inp.value); inp.focus(); }
  });
  // card swatches: warm the other colours' pictures as soon as the pointer or focus reaches them; arrows move between them
  document.addEventListener('pointerover', e => warmCard(e.target.closest?.('.card-colors')?.closest('[data-card]')), { passive: true });
  document.addEventListener('focusin', e => warmCard(e.target.closest?.('[data-sw]')?.closest('[data-card]')));
  document.addEventListener('keydown', e => {
    const sw = e.target.closest?.('[data-sw]'); if (!sw || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
    e.preventDefault();
    const all = $$('[data-sw]', sw.parentElement), fwd = /Down/.test(e.key) || (/Right/.test(e.key) !== (document.dir === 'rtl')) && !/Up/.test(e.key);
    const to = all[(all.indexOf(sw) + (fwd ? 1 : -1) + all.length) % all.length]; to.focus(); cardSwatch(to);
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
    // a shop number ("416", "#416", "SKU 416") opens that product straight away; anything else lists the results
    if (e.key === 'Enter' && e.target.matches?.('[data-search-input]') && e.target.value.trim()) {
      const v = e.target.value.trim(), m = v.match(NUMBER_QUERY), id = m && idOfNumber(+m[1]);
      location.href = id ? `product.html?id=${encodeURIComponent(id)}` : `shop.html?q=${encodeURIComponent(v)}`;
    }
  });
  document.addEventListener('submit', e => { if (e.target.matches('[data-newsletter]')) { e.preventDefault(); e.target.reset(); toast(t('toast.news', 'Thanks — you are on the list.')); } });
}

export function initPage() {
  const html = document.documentElement;
  html.classList.add('js'); if (!reduceMotion) html.classList.add('motion');
  renderHeader(); renderFooter(); renderOverlays();
  // today's occasion, if any: Ra's outfit, the logo, the snow (all automatic). A ?event= preview is kept for the visit
  // right away, before a page rewrites its address.
  try { const ev = new URLSearchParams(location.search).get('event'); if (ev) sessionStorage.setItem('sekhem.event', ev); } catch { /* private mode */ }
  import('./events.js?v=e3ae331418').catch(() => {});
  applyI18n();
  // brand name has one source of truth (config.js BRAND.name): page titles and [data-brand] text follow it
  document.title = document.title.split('GILTRO').join(BRAND.name); $$('[data-brand]').forEach(el => (el.textContent = BRAND.name)); $$('[data-wordmark]').forEach(el => (el.innerHTML = wordmark(BRAND.name)));
  initScroll(); initVeil(); initReveals(); initTilt(); bindGlobal();
  renderCart(); refreshPrices(); hydrateMedia();
  track('page_view');
  const pid = /product\.html$/.test(location.pathname) && new URLSearchParams(location.search).get('id');
  if (pid) { const pp = byId(pid); track('view_item', { items: [gaItem(pp || { id: pid })], value: pp?.price ?? undefined }); }
  watchLists();
  if (REMOTE) import('./shopper.js?v=e3ae331418').then(m => m.init()).catch(e => console.warn('shopper', e));
  // motion layer (GSAP + ScrollTrigger + Lenis, React Bits ports) starts once the page script has rendered its content
  if (window.gsap) import('./motion.js?v=e3ae331418').then(m => setTimeout(m.initMotion, 0)).catch(e => console.warn('motion', e));
  // Ra, the offline chat assistant (kabot.js): every page but the catalogue and the PC builder, which have Ra built in
  if (!document.body.matches('.page-catalog, .page-cfg')) setTimeout(() => import('./kabot.js?v=e3ae331418').then(m => m.mountKa()).catch(e => console.warn('Ra', e)), 1200);
}

export { t, tr, L as loc, glyph, CATEGORIES, SERIES, PRODUCTS, byId, fromPrice };

// ── Compare (owner, 2026-11-29: "this comparison beside my cart"; compare.js keeps the list, compare.html shows it) ──
// compare.css styles the header icon, the card and product-page buttons and compare.html; it is loaded from here so no
// page head has to change
if (!document.querySelector('link[href*="compare.css"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('../css/compare.css', import.meta.url).href }));
function paintCmp() {
  const n = cmpCount();
  $$('[data-cmp-count]').forEach(el => { el.textContent = n; el.classList.toggle('has', n > 0); });
  $$('[data-cmp]').forEach(b => b.setAttribute('aria-pressed', String(inCmp(b.dataset.cmp))));
}
document.addEventListener('compare:change', paintCmp);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cmp]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const p = byId(b.dataset.cmp); if (!p) return;
  const r = toggleCmp(p);
  const msg = r.full ? tr(`Up to ${CMP_MAX} of a kind can be compared: remove one first.`, `يمكن مقارنة ${CMP_MAX} منتجات من النوع نفسه كحد أقصى: احذف واحداً أولاً.`)
    : r.on ? tr(`Added to compare · ${r.n} of ${CMP_MAX}`, `أُضيف إلى المقارنة · ${r.n} من ${CMP_MAX}`) : tr('Removed from compare', 'أُزيل من المقارنة');
  const box = $('.toasts');
  if (box) {
    const el = document.createElement('div'); el.className = 'toast';
    el.innerHTML = `${ICON.chart}<span>${esc(msg)}</span>${r.on || r.full ? `<a class="toast-link" href="compare.html#${esc(r.group)}">${tr('Compare now', 'قارن الآن')}</a>` : ''}`;
    box.append(el); requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 500); }, 3800);
  }
  $$('.hdr-cmp').forEach(x => { x.classList.remove('bump'); void x.offsetWidth; x.classList.add('bump'); });
}, true);
