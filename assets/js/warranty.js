// Extended warranty, shared by the PC pages, product pages, component pages and the PC builder.
// 1 year free · 2 years +6 % · 3 years +12 % of the product's price — rates and the AED 500 minimum live in config.js.
import { WARRANTY_YEARS, WARRANTY_EXTEND, WARRANTY_MIN_PRICE, WARRANTY_SKIP } from './config.js';
import { t, money } from './ui.js';

export const WTY_PLANS = [{ years: WARRANTY_YEARS, rate: 0 }, ...WARRANTY_EXTEND];
export const WTY_BASE = WARRANTY_YEARS;
export const WTY_MAX = Math.max(...WTY_PLANS.map(x => x.years));
export const wtyEligible = (catId, price) => price != null && price > WARRANTY_MIN_PRICE && !WARRANTY_SKIP.includes(catId);
export const wtyFee = (price, years) => { const o = WTY_PLANS.find(x => x.years === years); return o?.rate ? Math.round(price * o.rate) : 0; };
export const yearsTxt = n => (n === 1 ? t('pdp.wty1', '1 year') : n === 2 ? t('pdp.wty2', '2 years') : t('pdp.wtyN', '{n} years', { n }));
export const pctTxt = rate => `${Math.round(rate * 100)}%`;

// The choice: three buttons (radio group). Prices follow the product price and the visitor's market.
export const wtyGroupHTML = (cls = 'opt-group') => `<div class="${cls} wty" data-wty-group><span>${t('pdp.wty', 'Warranty')}</span>
  <div class="wty-row" role="radiogroup" aria-label="${t('pdp.wty', 'Warranty')}" data-wty></div></div>`;
export function renderWty(root, price, chosen) {
  const box = root?.querySelector('[data-wty]'); if (!box) return;
  box.innerHTML = WTY_PLANS.map(o => `<button class="wty-opt" type="button" role="radio" aria-checked="${o.years === chosen}" data-wty-y="${o.years}">
    <b>${yearsTxt(o.years)}</b><small>${o.rate ? `+${money(wtyFee(price, o.years))} · ${pctTxt(o.rate)}` : t('why.wtyFree', 'Free')}</small></button>`).join('');
}
// Its own cart line, next to the product it covers.
export const wtyCartLine = ({ key, name, price, years, href }) => ({
  key: `${key}|wty${years}`, id: 'warranty', name: t('pdp.wtyLine', 'Extended warranty · {y}', { y: yearsTxt(years) }), sub: name,
  price: wtyFee(price, years), sku: `WTY-${years}Y`, media: { kind: 'svg', art: 'shield', accent: 'gold' }, href });
