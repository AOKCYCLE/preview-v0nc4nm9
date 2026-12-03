// GILTRO Atelier — the landing on top of the luxury phones (shop.html?cat=luxury-phones), owner 2026-12-03: "use everything
// same but GILTRO on all", "the landing page here" (the Smartphones page, which the home page's "Make it yours" card opens).
// A partner's photo set, rebranded: the looping hero film (media/video/atelier-hero-*), the slideshow
// (media/phones/atelier/slide-*), For him / For her and the collections. Left out on purpose: claims that are not
// GILTRO's (another house's anniversary, its celebrity clients and press), another brand's glasses and car badge.
// Mounted by shop.js only on the plain category page; a search or a filter shows the list alone.
import { t, esc, reduceMotion } from './ui.js?v=5b6f982e54';
import { PRODUCTS } from './catalog.js?v=5b6f982e54';

const IMG = 'media/phones/atelier/';
// "For him": the AI model in a gold face mask once it is made (tools/media/phones/prompts, gemini_finish.py generate);
// until then the Imperial Dragon phone stands in. Set this to 'media/phones/atelier/for-him.webp' when the file exists.
const HIM_MODEL = '';
// exact filters (facets.js: Model, Collection), never the fuzzy search: "Fold" must not also find "Gold"
const shopF = (...kv) => `shop.html?cat=luxury-phones&f=${encodeURIComponent(kv.map(([k, v]) => `${k}~${v}`).join('|'))}`;
const coll = c => shopF(['Collection', c]);
const page = id => `product.html?id=${encodeURIComponent(id)}`;
const SLIDES = [
  { k: 'bespoke', t: ['atl.s.bespoke', 'GILTRO Bespoke Studio'], s: ['atl.s.bespoke.x', 'Made exclusively to your order'], href: 'phone-configurator.html', cta: ['atl.cta.design', 'Design yours'] },
  { k: 'zodiac', t: ['atl.s.zodiac', 'Zodiac Collection'], s: ['atl.s.zodiac.x', 'Smartphones inspired by your constellation'], href: coll('Zodiac') },
  { k: 'fold', t: ['atl.s.fold', 'iPhone Fold by GILTRO'], s: ['atl.s.fold.x', 'A new form of self-expression'], href: shopF(['Model', 'iPhone Fold']) },
  { k: 'horizon', t: ['atl.s.horizon', 'Horizon Collection'], s: ['atl.s.horizon.x', 'Symbols of great cultures'], href: coll('Horizon') },
  { k: 'airline', t: ['atl.s.airline', 'Airline'], s: ['atl.s.airline.x', 'The slimmest. The lightest.'], href: page('lux-air-noir-croco') },
  { k: 'treasures', t: ['atl.s.treasures', 'Treasures of the World'], s: ['atl.s.treasures.x', 'Enamel, mother-of-pearl and gold, set by hand'], href: coll('Floral') },
  { k: 'panels', t: ['atl.s.panels', 'iPhone 18 Pro Max magnetic panels'], s: ['atl.s.panels.x', 'A new look in one simple motion'], href: coll('Chevron') },
  { k: 'samsung', t: ['atl.s.samsung', 'Samsung S26 Ultra / Z Fold8'], s: ['atl.s.samsung.x', 'New editions by GILTRO'], href: shopF(['Model', 'Samsung Galaxy S26 Ultra'], ['Model', 'Samsung Galaxy Z Fold8']) },
  { k: 'black', t: ['atl.s.black', 'Black Edition'], s: ['atl.s.black.x', 'A colour that always works'], href: page('lux-black-edition') },
  { k: 'delivery', t: ['atl.s.delivery', 'Delivered with care'], s: ['atl.s.delivery.x', 'Insured delivery across the Gulf and worldwide'], href: 'shipping.html', cta: ['atl.cta.how', 'How it works'] },
];
// the collections, in the order a visitor meets them; a collection with no phone in the shop is not shown
const COLLECTIONS = [['Zodiac', 'atl.c.zodiac', 'Zodiac'], ['Exotica', 'atl.c.exotica', 'Exotic leathers'], ['Chevron', 'atl.c.chevron', 'Chevron'],
  ['Horizon', 'atl.c.horizon', 'Horizon'], ['Floral', 'atl.c.floral', 'Floral'], ['Fauna', 'atl.c.fauna', 'Fauna'], ['Arabia', 'atl.c.arabia', 'Arabia'],
  ['Royal', 'atl.c.royal', 'Royal'], ['Icons', 'atl.c.icons', 'Icons'], ['Colours', 'atl.c.colours', 'Colours']];
const arrow = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

function html() {
  const lux = PRODUCTS.filter(p => p.cat === 'luxury-phones');
  const count = c => lux.filter(p => p.collection === c).length;
  const cover = (p, fallback) => p?.photo?.src || fallback;
  const pick = id => lux.find(p => p.id === id);
  return `
  <section class="atl-hero" aria-labelledby="atl-h">
    <video class="atl-hero-vid" autoplay muted loop playsinline preload="auto" poster="media/video/atelier-hero-wide.jpg" aria-hidden="true" tabindex="-1" data-atl-vid>
      <source media="(max-width: 700px)" src="media/video/atelier-hero-tall.mp4" type="video/mp4">
      <source src="media/video/atelier-hero-wide.mp4" type="video/mp4">
    </video>
    <div class="atl-hero-shade" aria-hidden="true"></div>
    <div class="atl-hero-copy">
      <p class="atl-kicker">${t('atl.kicker', 'GILTRO Atelier')}</p>
      <h2 class="atl-title" id="atl-h">${t('atl.title', 'Made exclusively to your order')}</h2>
      <p class="atl-sub">${t('atl.sub', 'Numbered editions in gold, leather, enamel and meteorite, engraved GILTRO and finished by hand.')}</p>
      <span class="atl-ctas"><a class="atl-btn" href="#shop-list">${t('atl.cta.explore', 'Explore the collection')}</a><a class="atl-btn atl-btn-line" href="phone-configurator.html">${t('atl.cta.design', 'Design yours')}</a></span>
    </div>
    <button class="atl-pause" type="button" data-atl-pause aria-pressed="false" aria-label="${t('atl.pause', 'Pause the film')}">${arrow('M9 6v12M15 6v12')}</button>
  </section>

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
      ${HIM_MODEL ? `<img src="${HIM_MODEL}" alt="" loading="lazy" decoding="async">` : `<img class="is-product" src="${cover(pick('lux-imperial-dragon'), 'media/products/cutout/lux-imperial-dragon-1.webp')}" alt="" loading="lazy" decoding="async">`}
      <span class="atl-tile-copy"><b>${t('atl.him', 'For him')}</b><small>${t('atl.him.x', 'Gold, meteorite and leather')}</small></span></a>
    <a class="atl-tile" href="shop.html?cat=luxury-phones&for=her">
      <img src="${IMG}for-her.webp" alt="" loading="lazy" decoding="async" width="770" height="770">
      <span class="atl-tile-copy"><b>${t('atl.her', 'For her')}</b><small>${t('atl.her.x', 'Enamel, pearls and rose gold')}</small></span></a>
  </section>

  <section class="atl-colls" aria-labelledby="atl-colls-h">
    <h2 class="atl-colls-h" id="atl-colls-h">${t('atl.colls', 'The collections')}</h2>
    <div class="atl-colls-row">${COLLECTIONS.filter(([c]) => count(c)).map(([c, key, en]) => {
      const p = lux.find(x => x.collection === c && x.photo?.src);
      return `<a class="atl-coll" href="${coll(c)}">${p ? `<img src="${p.photo.src.replace('/cutout/', '/cutout-sm/')}" alt="" loading="lazy" decoding="async">` : ''}<b>${t(key, en)}</b><small>${t('atl.n', '{n} editions', { n: count(c) })}</small></a>`;
    }).join('')}</div>
  </section>`;
}

export function mountAtelier(el) {
  if (!el || el.dataset.on) return;
  el.dataset.on = '1'; el.className = 'atl'; el.innerHTML = html();
  // the film keeps playing (owner: "keep playing"): started again whenever the browser pauses it on its own
  const v = el.querySelector('[data-atl-vid]'), pauseBtn = el.querySelector('[data-atl-pause]');
  let userPaused = false;
  const play = () => { if (!userPaused) v?.play?.().catch(() => {}); };
  v?.addEventListener('pause', () => setTimeout(play, 300)); v?.addEventListener('canplay', play);
  document.addEventListener('visibilitychange', () => !document.hidden && play()); play();
  pauseBtn?.addEventListener('click', () => {
    userPaused = !userPaused; pauseBtn.setAttribute('aria-pressed', String(userPaused));
    pauseBtn.setAttribute('aria-label', userPaused ? t('atl.play', 'Play the film') : t('atl.pause', 'Pause the film'));
    pauseBtn.innerHTML = arrow(userPaused ? 'M8 5v14l11-7z' : 'M9 6v12M15 6v12');
    if (userPaused) v?.pause(); else play();
  });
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
