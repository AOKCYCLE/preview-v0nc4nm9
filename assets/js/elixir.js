// ELIXIR, the custom-loop line (series id 'elixir'; its product ids are amun-1/2/3/x): coolant colours, edition prices and the build time, shared by the
// ELIXIR page (concept.js), the product pages (product.js) and the cart. Prices: elixir-data.js (also read by the server).
// Photos: the owner's builds in black and white (AMUN-<k>-<BLK|WHT>.webp) and every coolant colour of each
// (AMUN-<k>-<BLK|WHT>-<colour>.webp; the scratch tools elixir_photos.py and turn_promax.py made them).
import DATA from './elixir-data.js?v=6110aa18bb';
import { shelfNet } from './pricing.js?v=6110aa18bb';
import { t } from './i18n.js?v=6110aa18bb';

export const ELIXIR = DATA;
export const BUILD_DAYS = DATA.buildDays || 21;
export const isElixir = p => p?.series === 'elixir';
// [key, configurator accent, swatch colour, i18n key, English]
export const COOLANTS = [['yellow', 'gold', '#F2C200', 'cc.c.yellow', 'Yellow'], ['red', 'crimson', '#D7262E', 'cc.c.red', 'Red'],
  ['blue', 'lapis', '#2F6BFF', 'cc.c.blue', 'Blue'], ['teal', 'teal', '#19C3C9', 'cc.c.teal', 'Teal'],
  ['green', 'emerald', '#2DBE4E', 'cc.c.green', 'Green'], ['purple', 'amethyst', '#8E4DFF', 'cc.c.purple', 'Purple'],
  ['white', 'ivory', '#F4F4F2', 'cc.c.white', 'White']];
export const coolant = k => COOLANTS.find(c => c[0] === k) || COOLANTS[0];
export const coolKey = k => coolant(k)[0];
const OWN_PHOTO = /\/AMUN-[^/]+-(?:BLK|WHT)\.webp$/;
export const hasCoolants = src => OWN_PHOTO.test(src || '');
export const coolSrc = (src, k) => (k && k !== 'yellow' && hasCoolants(src) ? src.replace(/\.webp$/, `-${k}.webp`) : src);
// the option SKU in the cart: the edition's SKU, plus the coolant unless it is the signature yellow
export const coolSku = (sku, k) => (k && k !== 'yellow' ? `${sku}-${k.toUpperCase()}` : sku);
// what a coolant adds, in AED incl. VAT, and the AED net of an edition with it, on this market's shelf (nearest 50)
export const coolExtra = k => +(DATA.coolants?.[coolKey(k)] || 0);
export const editionIncl = (id, col) => DATA.editions?.[id]?.[col === 'white' ? 'white' : 'black'];
export const elixirNet = (incl, k, m) => (incl == null ? null : shelfNet((incl + coolExtra(k)) / 1.05, m, 'elixir'));
export const extraNet = (k, m) => shelfNet(coolExtra(k) / 1.05, m, 'elixir');
// a build's hardline fittings: [part, how many, what it does] (elixir-data.js → loop, loopQty), and how many in all
export const loopOf = id => (DATA.loop || []).map(([n, why], i) => [n, +(DATA.loopQty?.[id]?.[i] || 0), why, i]).filter(([, k]) => k > 0);
export const loopCount = id => loopOf(id).reduce((n, [, k]) => n + k, 0);
// the build time, highlighted on the cards and product pages (owner, 2026-11-30: "make the 21 days show more,
// highlighted, but take care of the colours we use"): the shop's lime accent, styles in obsidian.css → .cc-made
export const madeBadge = () => `<div class="cc-made" role="note"><span class="cc-made-n"><b>${BUILD_DAYS}</b><small>${t('cc.days', 'days')}</small></span>
      <span class="cc-made-t"><b>${t('cc.madeT', 'Built to order for you')}</b><small>${t('cc.madeS', 'Hand-built, leak-tested and tuned · ready in up to {d} days', { d: BUILD_DAYS })}</small></span></div>`;
