// GILTRO Atelier — the landing on top of the luxury phones (shop.html?cat=luxury-phones), owner 2026-12-03: "use everything
// same but GILTRO on all", "the landing page here" (the Smartphones page, which the home page's "Make it yours" card opens).
// A partner's photo set, rebranded: the slideshow (media/phones/atelier/slide-*), For him / For her and the collections
// (the opening film went on 2026-12-03, owner: "the hero film remove"). Left out on purpose: claims that are not
// GILTRO's (another house's anniversary, its celebrity clients and press), another brand's glasses and car badge.
// Mounted by shop.js only on the plain category page; a search or a filter shows the list alone.
import { t, esc, reduceMotion } from './ui.js?v=a1937222a7';
import { PRODUCTS } from './catalog.js?v=a1937222a7';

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

// The maison (owner, 2026-12-03, with Jacob & Co.'s collection and product pages as the reference: "build all this here"):
// a cinematic opening, then one chapter per collection — roman numeral, spaced capitals, large photographs on black,
// small spaced names — then the world of GILTRO (the slideshow) and For him / For her. The shop's own list is hidden
// while the maison shows (shop.js body.maison-on); a filter or a search still shows the list.
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const CH = {   // each collection's line, in the maison's voice (what the phones are, nothing invented)
  Zodiac: ['atl.ch.zodiac', 'Constellations set in crystals and precious stones, over meteorite and fine leather.'],
  Exotica: ['atl.ch.exotica', 'Crocodile and python, chosen hide by hide, framed in gold and titanium.'],
  Fauna: ['atl.ch.fauna', 'Sculpted lions, wolves and serpents: talismans for those who lead.'],
  Horizon: ['atl.ch.horizon', 'The skylines and symbols of great cities, in gold relief.'],
  Floral: ['atl.ch.floral', 'Enamel, mother-of-pearl and rose gold, set by hand.'],
  Chevron: ['atl.ch.chevron', 'Black crocodile and titanium, crossed by a single stroke of gold.'],
  Colours: ['atl.ch.colours', 'Carbon, titanium and gold: restraint as luxury.'],
  Automotive: ['atl.ch.auto', 'Built like a grand tourer.'],
};
const ORDER = ['Zodiac', 'Exotica', 'Fauna', 'Horizon', 'Floral', 'Chevron', 'Colours', 'Automotive'];
const sm = src => src.replace('/cutout/', '/cutout-sm/');
const piece = p => `<a class="mx-piece" href="${page(p.id)}">
    <span class="mx-shot"><img src="${esc(p.photo.src)}" srcset="${esc(sm(p.photo.src))} 640w, ${esc(p.photo.src)} 1600w" sizes="(max-width: 700px) 46vw, 24vw" alt="${esc(p.name)}" loading="lazy" decoding="async" width="1600" height="2000">
      ${p.photo.angles?.[1] ? `<img class="mx-alt" src="${esc(sm(p.photo.angles[1].src))}" alt="" loading="lazy" decoding="async" width="640" height="800">` : ''}</span>
    <span class="mx-cap"><small>${esc(p.device)}</small><b>${esc(p.edition)}</b>${p.colors?.length > 1 ? `<i class="mx-dots" title="${t('mx.leathers', 'In {n} leathers', { n: p.colors.length })}">${p.colors.map(c => `<i style="--sw:${esc(c.c1 || '#333')}"></i>`).join('')}</i>` : ''}${p.limited ? `<em>${t('mx.one', 'One of {n}', { n: p.limited })}</em>` : ''}</span></a>`;

function html() {
  const lux = PRODUCTS.filter(p => p.cat === 'luxury-phones' && p.photo?.src);
  const hero = lux.find(p => p.id === 'lux-lion-deco-ultra') || lux[0];
  const chapters = ORDER.filter(c => lux.some(p => p.collection === c));
  return `
  <section class="mx-intro" aria-labelledby="mx-h">
    <div class="mx-intro-shot"><img src="${esc(hero.photo.src)}" alt="${esc(hero.name)}" fetchpriority="high" decoding="async" width="1600" height="2000"></div>
    <div class="mx-intro-copy">
      <p class="mx-kicker">${t('atl.kicker', 'GILTRO Atelier')}</p>
      <h1 class="mx-title" id="mx-h">${t('mx.title', 'The art of personal technology')}</h1>
      <p class="mx-sub">${t('mx.sub', 'Exceptional smartphones transformed into extraordinary expressions of individuality.')}</p>
      <nav class="mx-index" aria-label="${t('atl.colls', 'The collections')}">${chapters.map((c, i) => `<a href="#mx-${c.toLowerCase()}"><i>${ROMAN[i]}</i>${esc(t(COLLECTIONS.find(x => x[0] === c)?.[1] || c, COLLECTIONS.find(x => x[0] === c)?.[2] || c))}</a>`).join('')}</nav>
    </div>
    <a class="mx-scroll" href="#mx-${chapters[0]?.toLowerCase()}" aria-label="${t('mx.scroll', 'Discover the collections')}"><span></span></a>
  </section>

  ${chapters.map((c, i) => { const items = lux.filter(p => p.collection === c).sort((a, b) => (b.price || 0) - (a.price || 0)); const meta = COLLECTIONS.find(x => x[0] === c) || [c, c, c];
    return `<section class="mx-chapter" id="mx-${c.toLowerCase()}" aria-labelledby="mx-c-${i}">
    <header class="mx-head"><span class="mx-num">${ROMAN[i]}</span><h2 id="mx-c-${i}"><small>${t('mx.the', 'The')}</small>${esc(t(meta[1], meta[2]))}</h2><i class="mx-rule"></i>
      ${CH[c] ? `<p>${esc(t(...CH[c]))}</p>` : ''}</header>
    <div class="mx-grid${items.length < 3 ? ' is-few' : ''}">${items.map(piece).join('')}</div>
  </section>`; }).join('')}

  <section class="mx-world" aria-labelledby="mx-world-h">
    <header class="mx-head"><span class="mx-num">${ROMAN[chapters.length]}</span><h2 id="mx-world-h"><small>${t('mx.the', 'The')}</small>${t('mx.world', 'World of GILTRO')}</h2><i class="mx-rule"></i></header>
  <div class="atl-slider" aria-roledescription="carousel" aria-label="${t('atl.slides', 'GILTRO Atelier collections')}" data-atl-slider>
    <div class="atl-track">
      ${SLIDES.map((s, i) => `<article class="atl-slide${i ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${SLIDES.length}" ${i ? 'aria-hidden="true"' : ''} data-i="${i}">
        <img src="${IMG}slide-${s.k}.webp" srcset="${IMG}slide-${s.k}-960.webp 960w, ${IMG}slide-${s.k}.webp 1920w" sizes="100vw" alt="" loading="lazy" decoding="async" width="1920" height="1080">
        <div class="atl-slide-copy">
          <h3>${esc(t(...s.t))}</h3><p>${esc(t(...s.s))}</p>
          <a class="atl-btn atl-btn-sm" href="${s.href}" ${i ? 'tabindex="-1"' : ''}>${esc(t(...(s.cta || ['atl.cta.more', 'View more'])))}</a>
        </div>
      </article>`).join('')}
    </div>
    <button class="atl-nav atl-prev" type="button" data-atl-step="-1" aria-label="${t('atl.prev', 'Previous')}">${arrow('M15 6l-6 6 6 6')}</button>
    <button class="atl-nav atl-next" type="button" data-atl-step="1" aria-label="${t('atl.next', 'Next')}">${arrow('M9 6l6 6-6 6')}</button>
    <div class="atl-dots" role="tablist" aria-label="${t('atl.slides', 'GILTRO Atelier collections')}">${SLIDES.map((s, i) => `<button type="button" role="tab" aria-selected="${!i}" aria-label="${esc(t(...s.t))}" data-atl-go="${i}"><i></i></button>`).join('')}</div>
  </div>
  </section>

  <section class="atl-choice" aria-label="${t('atl.choice', 'Choose for whom')}">
    <a class="atl-tile" href="shop.html?cat=luxury-phones&for=him">
      <img src="${IMG}for-him.webp" alt="" loading="lazy" decoding="async" width="1200" height="1500">
      <span class="atl-tile-copy"><b>${t('atl.him', 'For him')}</b><small>${t('atl.him.x', 'Gold, meteorite and leather')}</small></span></a>
    <a class="atl-tile" href="shop.html?cat=luxury-phones&for=her">
      <img src="${IMG}for-her.webp" alt="" loading="lazy" decoding="async" width="1200" height="1500">
      <span class="atl-tile-copy"><b>${t('atl.her', 'For her')}</b><small>${t('atl.her.x', 'Enamel, pearls and rose gold')}</small></span></a>
  </section>
  <p class="mx-bespoke"><a class="atl-btn" href="phone-configurator.html">${t('atl.cta.design', 'Design yours')}</a></p>`;
}

export function mountAtelier(el) {
  if (!el || el.dataset.on) return;
  el.dataset.on = '1'; el.className = 'atl'; el.innerHTML = html(); document.body.classList.add('maison-on');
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
export function unmountAtelier(el) { document.body.classList.remove('maison-on'); if (el?.dataset.on) { el.innerHTML = ''; el.className = ''; delete el.dataset.on; } }
