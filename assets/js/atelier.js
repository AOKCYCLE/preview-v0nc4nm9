// GILTRO Atelier — the landing on top of the luxury phones (shop.html?cat=luxury-phones), owner 2026-12-03: "use everything
// same but GILTRO on all", "the landing page here" (the Smartphones page, which the home page's "Make it yours" card opens).
// A partner's photo set, rebranded: the slideshow (media/phones/atelier/slide-*), For him / For her and the collections
// (the opening film went on 2026-12-03, owner: "the hero film remove"). Left out on purpose: claims that are not
// GILTRO's (another house's anniversary, its celebrity clients and press), another brand's glasses and car badge.
// Mounted by shop.js only on the plain category page; a search or a filter shows the list alone.
import { t, esc, reduceMotion } from './ui.js?v=ac1295c2f0';
import { PRODUCTS } from './catalog.js?v=ac1295c2f0';

const IMG = 'media/phones/atelier/';
// exact filters (facets.js: Model, Collection), never the fuzzy search: "Fold" must not also find "Gold"
const shopF = (...kv) => `shop.html?cat=luxury-phones&f=${encodeURIComponent(kv.map(([k, v]) => `${k}~${v}`).join('|'))}`;
const coll = c => shopF(['Collection', c]);
const page = id => `product.html?id=${encodeURIComponent(id)}`;
const SLIDES = [
  { k: 'bespoke', t: ['atl.s.bespoke', 'GILTRO Bespoke Studio'], s: ['atl.s.bespoke.x', 'Made exclusively to your order'], href: 'phone-configurator.html', cta: ['atl.cta.design', 'Design yours'] },
  { k: 'zodiac', t: ['atl.s.zodiac', 'Zodiac Collection'], s: ['atl.s.zodiac.x', 'Smartphones inspired by your constellation'], href: coll('Zodiac') },
  { k: 'fold', t: ['atl.s.fold', 'iPhone Duo by GILTRO'], s: ['atl.s.fold.x', 'A new form of self-expression'], href: shopF(['Model', 'iPhone Duo']) },
  { k: 'horizon', t: ['atl.s.horizon', 'Horizon Collection'], s: ['atl.s.horizon.x', 'Symbols of great cultures'], href: coll('Horizon') },
  { k: 'airline', t: ['atl.s.airline', 'Airline'], s: ['atl.s.airline.x', 'The slimmest. The lightest.'], href: page('lux-air-noir-croco') },
  { k: 'treasures', t: ['atl.s.treasures', 'Treasures of the World'], s: ['atl.s.treasures.x', 'Enamel, mother-of-pearl and gold, set by hand'], href: coll('Floral') },
  { k: 'samsung', t: ['atl.s.samsung', 'Samsung S26 Ultra / Z Fold8'], s: ['atl.s.samsung.x', 'New editions by GILTRO'], href: shopF(['Model', 'Samsung Galaxy S26 Ultra'], ['Model', 'Samsung Galaxy Z Fold8']) },
  { k: 'black', t: ['atl.s.black', 'Black Edition'], s: ['atl.s.black.x', 'A colour that always works'], href: page('lux-black-edition') },
  { k: 'delivery', t: ['atl.s.delivery', 'Delivered with care'], s: ['atl.s.delivery.x', 'Insured delivery across the Gulf and worldwide'], href: 'shipping.html', cta: ['atl.cta.how', 'How it works'] },
];
// the collections, in the order a visitor meets them; a collection with no phone in the shop is not shown
const COLLECTIONS = [['Zodiac', 'atl.c.zodiac', 'Zodiac'], ['Exotica', 'atl.c.exotica', 'Exotic leathers'], ['Chevron', 'atl.c.chevron', 'Chevron'],
  ['Horizon', 'atl.c.horizon', 'Horizon'], ['Floral', 'atl.c.floral', 'Floral'], ['Fauna', 'atl.c.fauna', 'Fauna'], ['Arabia', 'atl.c.arabia', 'Arabia'],
  ['Royal', 'atl.c.royal', 'Royal'], ['Automotive', 'atl.c.auto', 'Automotive'], ['Icons', 'atl.c.icons', 'Icons'], ['Colours', 'atl.c.colours', 'Colours']];
const arrow = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

function html() {
  const lux = PRODUCTS.filter(p => p.cat === 'luxury-phones');
  const count = c => lux.filter(p => p.collection === c).length;
  return `
  <section class="atl-slider" aria-roledescription="carousel" aria-label="${t('atl.slides', 'GILTRO Atelier collections')}" data-atl-slider>
    <div class="atl-track">
      ${SLIDES.map((s, i) => `<article class="atl-slide${i ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${SLIDES.length}" ${i ? 'aria-hidden="true"' : ''} data-i="${i}">
        <img src="${IMG}slide-${s.k}.webp" srcset="${IMG}slide-${s.k}-960.webp 960w, ${IMG}slide-${s.k}.webp 1920w" sizes="100vw" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" width="1920" height="1080">
        <div class="atl-slide-copy">
          <h3>${esc(t(...s.t))}</h3><p>${esc(t(...s.s))}</p>
          <a class="atl-btn atl-btn-sm" href="${s.href}" ${i ? 'tabindex="-1"' : ''}>${esc(t(...(s.cta || ['atl.cta.more', 'View more'])))}</a>
        </div>
      </article>`).join('')}
    </div>
    <button class="atl-nav atl-prev" type="button" data-atl-step="-1" aria-label="${t('atl.prev', 'Previous')}">${arrow('M15 6l-6 6 6 6')}</button>
    <button class="atl-nav atl-next" type="button" data-atl-step="1" aria-label="${t('atl.next', 'Next')}">${arrow('M9 6l6 6-6 6')}</button>
    <div class="atl-dots" role="tablist" aria-label="${t('atl.slides', 'GILTRO Atelier collections')}">${SLIDES.map((s, i) => `<button type="button" role="tab" aria-selected="${!i}" aria-label="${esc(t(...s.t))}" data-atl-go="${i}"><i></i></button>`).join('')}</div>
  </section>

  <section class="atl-choice" aria-label="${t('atl.choice', 'Choose for whom')}">
    <a class="atl-tile" href="shop.html?cat=luxury-phones&for=him">
      <img src="${IMG}for-him.webp" alt="" loading="lazy" decoding="async" width="1200" height="1500">
      <span class="atl-tile-copy"><b>${t('atl.him', 'For him')}</b><small>${t('atl.him.x', 'Gold, meteorite and leather')}</small></span></a>
    <a class="atl-tile" href="shop.html?cat=luxury-phones&for=her">
      <img src="${IMG}for-her.webp" alt="" loading="lazy" decoding="async" width="1200" height="1500">
      <span class="atl-tile-copy"><b>${t('atl.her', 'For her')}</b><small>${t('atl.her.x', 'Enamel, pearls and rose gold')}</small></span></a>
  </section>

  <section class="atl-colls" aria-labelledby="atl-colls-h">
    <h2 class="atl-colls-h" id="atl-colls-h">${t('atl.colls', 'The collections')}</h2>
    <div class="atl-colls-row">${COLLECTIONS.filter(([c]) => count(c)).map(([c, key, en]) => {
      const p = lux.find(x => x.collection === c && x.photo?.src);
      return `<a class="atl-coll" href="${coll(c)}">${p ? `<img src="${p.photo.src.replace('/cutout/', '/cutout-sm/')}" alt="" loading="lazy" decoding="async">` : ''}<b>${t(key, en)}</b><small>${count(c) === 1 ? t('atl.n1', '1 edition') : t('atl.n', '{n} editions', { n: count(c) })}</small></a>`;
    }).join('')}</div>
  </section>`;
}

export function mountAtelier(el) {
  if (!el || el.dataset.on) return;
  el.dataset.on = '1'; el.className = 'atl'; el.innerHTML = html();
  // the slideshow: one slide at a time, every 6 s unless the visitor is on it or prefers less motion; swipe on touch
  const root = el.querySelector('[data-atl-slider]'), slides = [...root.querySelectorAll('.atl-slide')], dots = [...root.querySelectorAll('[data-atl-go]')];
  let cur = 0, timer = null;
  const go = n => {
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { const on = i === cur; s.classList.toggle('on', on); s.toggleAttribute('aria-hidden', !on); s.querySelector('a').tabIndex = on ? 0 : -1; });
    dots.forEach((d, i) => d.setAttribute('aria-selected', String(i === cur)));
    root.style.setProperty('--atl-run', '0'); void root.offsetWidth; root.style.removeProperty('--atl-run');
  };
  const start = () => { if (reduceMotion) return; clearInterval(timer); timer = setInterval(() => go(cur + 1), 6000); };
  const stop = () => clearInterval(timer);
  root.addEventListener('click', e => {
    const s = e.target.closest('[data-atl-step]'); if (s) { go(cur + +s.dataset.atlStep); start(); }
    const d = e.target.closest('[data-atl-go]'); if (d) { go(+d.dataset.atlGo); start(); }
  });
  root.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const rtl = document.dir === 'rtl'; go(cur + ((e.key === 'ArrowRight') !== rtl ? 1 : -1)); start(); } });
  root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop); root.addEventListener('focusout', start);
  let x0 = null;
  root.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
  root.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(cur + ((dx < 0) !== (document.dir === 'rtl') ? 1 : -1)); start(); });
  start();
}
export function unmountAtelier(el) { if (el?.dataset.on) { el.innerHTML = ''; el.className = ''; delete el.dataset.on; } }
