// GILTRO Atelier — the luxury phones collection (shop.html?cat=luxury-phones), owner 2026-12-03: "use everything same but
// GILTRO on all", "the landing page here". Left out on purpose: claims that are not GILTRO's (another house's
// anniversary, its celebrity clients and press), another brand's glasses and car badge. The opening film went on
// 2026-12-03 ("the hero film remove"), the slideshow and For him / For her on 2026-12-04 ("remove this banners").
// Mounted by shop.js only on the plain category page; a search or a filter shows the shop's list alone.
//
// One collection, one grid (owner, 2026-12-04: "orient the numbers, it looks like one row 3, one 1, one 2 — make them
// eye friendly, merchandise them 10 out of 10, and make the prices show outside", then "the prices only outside, place
// order outside and the storage size outside, for each phone", "delete Make it Yours"): every phone is bought from its
// card here — leather, storage, price and Place order — and its own page tells its story. Four to a row on a computer,
// two on a phone, every row full; the order is merchandised so each row mixes gold, light and dark pieces and devices,
// the signature pieces first. The collection bar shows one collection at a time.
import { t, esc, money, cart, closeLayers, reduceMotion } from './ui.js?v=fa0ed293f0';   // no VAT line on the phones: it shows at checkout (owner, 2026-12-04)
import { PRODUCTS } from './catalog.js?v=fa0ed293f0';

const page = id => `product.html?id=${encodeURIComponent(id)}`;
const COLLECTIONS = [['Zodiac', 'atl.c.zodiac', 'Zodiac'], ['Exotica', 'atl.c.exotica', 'Exotic leathers'], ['Chevron', 'atl.c.chevron', 'Chevron'],
  ['Horizon', 'atl.c.horizon', 'Horizon'], ['Floral', 'atl.c.floral', 'Floral'], ['Fauna', 'atl.c.fauna', 'Fauna'], ['Arabia', 'atl.c.arabia', 'Arabia'],
  ['Royal', 'atl.c.royal', 'Royal'], ['Automotive', 'atl.c.auto', 'Automotive'], ['Icons', 'atl.c.icons', 'Icons'], ['Colours', 'atl.c.colours', 'Colours']];
const CH = {   // each collection's line, in the maison's voice (what the phones are, nothing invented)
  Zodiac: ['atl.ch.zodiac', 'Constellations set in crystals and precious stones, over meteorite and fine leather.'],
  Exotica: ['atl.ch.exotica', 'Crocodile, python and lizard, chosen hide by hide, framed in gold, silver and titanium.'],
  Fauna: ['atl.ch.fauna', 'Sculpted lions, wolves and serpents: talismans for those who lead.'],
  Horizon: ['atl.ch.horizon', 'The skylines and symbols of great cities, in gold relief.'],
  Arabia: ['atl.ch.arabia', 'Arabesques in rose gold, set with diamonds, mother-of-pearl and enamel.'],
  Floral: ['atl.ch.floral', 'Enamel, mother-of-pearl and rose gold, set by hand.'],
  Chevron: ['atl.ch.chevron', 'Black crocodile and titanium, crossed by a single stroke of gold.'],
  Icons: ['atl.ch.icons', 'Meteorites and gold: the rarest pieces we make.'],
  Colours: ['atl.ch.colours', 'Carbon, titanium and gold: restraint as luxury.'],
  Automotive: ['atl.ch.auto', 'Built like a grand tourer.'],
};
const ORDER = ['Zodiac', 'Exotica', 'Fauna', 'Horizon', 'Arabia', 'Floral', 'Chevron', 'Icons', 'Colours', 'Automotive'];
// the merchandised order, four to a row: gold or light and dark pieces alternate along a row and down the columns,
// a fold or an Ultra in every row, the signature pieces first and the quiet colours last
const MERCH = [
  'lux-lion-deco-ultra', 'lux-scorpio-zodiac-fold', 'lux-ivory-croco-fold', 'lux-imperial-dragon',
  'lux-leo-zodiac', 'lux-westminster', 'lux-violet-croco-fold', 'lux-golden-rose',
  'lux-gold-tourbillon', 'lux-blush-arabesque', 'lux-sagittarius-zodiac-fold', 'lux-rising-tiger',
  'lux-shanghai-gold', 'lux-silver-wolf', 'lux-ivory-gold-croco', 'lux-capricorn-zodiac-fold',
  'lux-cancer-zodiac', 'lux-rose-serpent', 'lux-noir-croco-fold', 'lux-red-clover',
  'lux-swallows', 'lux-virgo-zodiac', 'lux-bordeaux-gold-fold', 'lux-gold-chevron-ultra',
  'lux-noir-chevron-ultra', 'lux-azure-deco', 'lux-air-noir-croco', 'lux-overland-titanium',
  'lux-bordeaux-weave', 'lux-noir-gold-chevron', 'lux-azure-carbon', 'lux-black-edition',
];
const rank = id => { const i = MERCH.indexOf(id); return i < 0 ? 1e3 : i; };
const sm = src => src.replace('/cutout/', '/cutout-sm/');
const collName = c => { const m = COLLECTIONS.find(x => x[0] === c); return t(m?.[1] || c, m?.[2] || c); };
const photoOf = (p, ci) => (p.colors?.length > 1 && p.photos?.[p.colors[ci]?.n]) || p.photo;
const priceOf = (p, si) => (p.price ?? 0) + (p.storage?.[si]?.add || 0);
const img = (p, ph, lazy = true) => `<img src="${esc(ph.src)}" srcset="${esc(sm(ph.src))} 640w, ${esc(ph.src)} 1600w" sizes="(max-width: 960px) 46vw, 23vw" alt="${esc(p.name)}"${lazy ? ' loading="lazy"' : ''} decoding="async" width="1600" height="2000">`;

const piece = p => {
  const cols = p.colors?.length > 1 ? p.colors : null;
  return `<article class="mx-piece" id="piece-${esc(p.id)}" data-id="${esc(p.id)}" data-coll="${esc(p.collection || '')}" data-ci="0" data-si="0">
    <a class="mx-shot" href="${page(p.id)}" aria-label="${esc(p.name)}">${img(p, p.photo)}</a>
    <div class="mx-cap"><small>${esc(p.device)}</small><a class="mx-name" href="${page(p.id)}"><b>${esc(p.edition)}</b></a>${p.limited ? `<em>${t('mx.one', 'One of {n}', { n: p.limited })}</em>` : ''}</div>
    <div class="mx-buy">
      ${cols ? `<div class="mx-cols" role="radiogroup" aria-label="${t('mp.leather', 'Leather')}">${cols.map((c, i) => `<button type="button" role="radio" aria-checked="${!i}" data-mx-col="${i}" title="${esc(c.n)}" aria-label="${esc(c.n)}" style="--sw:${esc(c.c1 || '#333')}"></button>`).join('')}</div>`
        : '<div class="mx-cols is-none" aria-hidden="true"></div>'}
      <div class="mx-sizes" role="radiogroup" aria-label="${t('mp.storage', 'Storage')}">${(p.storage || []).map((s, i) => `<button type="button" role="radio" aria-checked="${!i}" data-mx-size="${i}">${esc(s.s)}</button>`).join('')}</div>
      <p class="mx-price"><span data-price="${priceOf(p, 0)}">${money(priceOf(p, 0))}</span></p>
      <button type="button" class="mx-order" data-mx-order>${t('mx.order', 'Place order')}</button>
    </div>
  </article>`;
};

function html() {
  const lux = PRODUCTS.filter(p => p.cat === 'luxury-phones' && p.photo?.src).sort((a, b) => rank(a.id) - rank(b.id) || (b.price || 0) - (a.price || 0));
  const hero = lux.find(p => p.id === 'lux-lion-deco-ultra') || lux[0];
  const colls = ORDER.filter(c => lux.some(p => p.collection === c));
  const chip = (c, label, n, on) => `<button type="button" class="mx-chip" data-mx-filter="${esc(c)}" aria-pressed="${on}">${esc(label)} <i>${n}</i></button>`;
  return `
  <section class="mx-intro" aria-labelledby="mx-h">
    <div class="mx-intro-shot"><img src="${esc(hero.photo.src)}" alt="${esc(hero.name)}" fetchpriority="high" decoding="async" width="1600" height="2000"></div>
    <div class="mx-intro-copy">
      <p class="mx-kicker">${t('atl.kicker', 'GILTRO Atelier')}</p>
      <h1 class="mx-title" id="mx-h">${t('mx.title', 'The art of personal technology')}</h1>
      <p class="mx-sub">${t('mx.sub', 'Exceptional smartphones transformed into extraordinary expressions of individuality.')}</p>
      <p class="mx-facts">${t('mx.facts', '{n} numbered pieces · {c} collections', { n: lux.length, c: colls.length })}</p>
      <span class="mx-ctas"><a class="mx-btn" href="#mx-all">${t('mx.explore', 'Explore the collection')}</a><a class="mx-btn mx-btn-line" href="phone-configurator.html">${t('atl.cta.design', 'Design yours')}</a></span>
    </div>
    <a class="mx-scroll" href="#mx-all" aria-label="${t('mx.scroll', 'Discover the collections')}"><span></span></a>
  </section>

  <section class="mx-chapter mx-all" id="mx-all" aria-labelledby="mx-c">
    <header class="mx-head"><h2 id="mx-c"><small>${t('atl.kicker', 'GILTRO Atelier')}</small>${t('mx.coll', 'The Collection')}</h2><i class="mx-rule"></i>
      <p data-mx-line>${t('mx.allline', 'Each piece made to order, hand-finished and numbered.')}</p></header>
    <nav class="mx-bar" aria-label="${t('atl.colls', 'The collections')}">${chip('', t('mx.all', 'All'), lux.length, true)}${colls.map(c => chip(c, collName(c), lux.filter(p => p.collection === c).length, false)).join('')}</nav>
    <div class="mx-grid">${lux.map(piece).join('')}</div>
  </section>

  <section class="mx-bespoke" aria-labelledby="mx-b">
    <p class="mx-kicker">${t('mx.bespoke.k', 'GILTRO Bespoke')}</p>
    <h2 class="mx-bespoke-t" id="mx-b">${t('atl.cta.design', 'Design yours')}</h2><i class="mx-rule"></i>
    <p class="mx-bespoke-x">${t('mx.bespoke.x', 'Choose the device, the metal, the leather and the engraving: a phone made for you alone, in the GILTRO configurator.')}</p>
    <a class="mx-btn" href="phone-configurator.html">${t('mx.bespoke.go', 'Start your design')}</a>
  </section>`;
}

export function mountAtelier(el) {
  if (!el || el.dataset.on) return;
  el.dataset.on = '1'; el.className = 'atl'; el.innerHTML = html(); document.body.classList.add('maison-on');
  const byId = id => PRODUCTS.find(p => p.id === id);
  const line = el.querySelector('[data-mx-line]'), allLine = line.textContent;
  const bar = el.querySelector('.mx-bar'), grid = el.querySelector('.mx-grid');
  const filter = c => {
    el.querySelectorAll('.mx-piece').forEach(a => { a.hidden = !!c && a.dataset.coll !== c; if (!a.hidden) a.classList.add('mx-in'); });
    el.querySelectorAll('.mx-bar [data-mx-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mxFilter === c)));
    line.textContent = c ? (CH[c] ? t(...CH[c]) : collName(c)) : allLine;
    const under = bar.getBoundingClientRect().bottom + 24, top = grid.getBoundingClientRect().top;
    if (top < under) window.scrollTo({ top: scrollY + top - under, behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  // the collection bar stays under the site's header while the grid scrolls (the header's height changes as it scrolls)
  const hdr = document.querySelector('.site-header');
  let hb = -1; const pin = () => { const b = Math.max(0, Math.round(hdr?.getBoundingClientRect().bottom || 0)); if (b !== hb) { hb = b; el.style.setProperty('--mx-top', `${b}px`); } };
  pin(); addEventListener('scroll', pin, { passive: true }); addEventListener('resize', pin); el._unpin = () => { removeEventListener('scroll', pin); removeEventListener('resize', pin); };
  // the pieces rise into place as they come into view, a row at a time
  if (!reduceMotion && 'IntersectionObserver' in window) {
    el.classList.add('mx-reveal');
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('mx-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .08 });
    el.querySelectorAll('.mx-piece').forEach((a, i) => { a.style.setProperty('--mx-d', `${(i % 4) * 90}ms`); io.observe(a); });
  }
  const setCol = (card, p, i) => {
    card.dataset.ci = i; const ph = photoOf(p, i), im = card.querySelector('.mx-shot img');
    if (ph && im) { im.srcset = `${sm(ph.src)} 640w, ${ph.src} 1600w`; im.src = ph.src; }
    card.querySelectorAll('[data-mx-col]').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.mxCol === i)));
  };
  el.addEventListener('click', e => {
    const f = e.target.closest('[data-mx-filter]');
    if (f) { filter(f.dataset.mxFilter); if (f.closest('.mx-index')) { e.preventDefault(); el.querySelector('#mx-all').scrollIntoView({ behavior: 'smooth' }); } return; }
    const card = e.target.closest('.mx-piece'); if (!card) return;
    const p = byId(card.dataset.id); if (!p) return;
    const col = e.target.closest('[data-mx-col]'), size = e.target.closest('[data-mx-size]');
    if (col) setCol(card, p, +col.dataset.mxCol);
    else if (size) {
      const i = +size.dataset.mxSize; card.dataset.si = i;
      card.querySelectorAll('[data-mx-size]').forEach(b => b.setAttribute('aria-checked', String(b === size)));
      const pr = card.querySelector('[data-price]'); pr.dataset.price = priceOf(p, i); pr.textContent = money(priceOf(p, i));
    } else if (e.target.closest('[data-mx-order]')) {
      // the leather and the storage chosen on the card, straight to checkout (the same line the product page adds)
      const ci = +card.dataset.ci || 0, st = p.storage?.[+card.dataset.si || 0];
      const v = p.variants?.find(x => (x.ci ?? 0) === ci && x.storage === st?.s) || p.variants?.[0];
      const ph = photoOf(p, ci);
      cart.add({ qty: 1, key: `${p.id}|${v?.sku || p.sku}`, id: p.id, name: p.name, href: page(p.id), sub: v ? `${v.color} · ${v.storage}` : p.short,
        price: v?.price ?? p.price, sku: v?.sku || p.sku, media: ph ? { kind: 'img', src: sm(ph.src), dark: true } : p.media });
      closeLayers(); import('./checkout.js?v=fa0ed293f0').then(m => m.openCheckout()).catch(err => console.warn('checkout', err));
    }
  });
  // a phone's own page sends its visitor back to its card (product page "Order", maison-pdp.js), with the leather chosen there
  // (the shop tidies the address bar before this runs, so the address the visitor arrived at is read from the navigation)
  let u; try { u = new URL(performance.getEntriesByType?.('navigation')?.[0]?.name || location.href); } catch { u = new URL(location.href); }
  if (!/^#piece-/.test(u.hash) && /^#piece-/.test(location.hash)) u = new URL(location.href);
  const m = u.hash.match(/^#piece-([\w-]+)$/), card = m && el.querySelector(`#piece-${CSS.escape(m[1])}`);
  if (card) {
    const p = byId(card.dataset.id), lc = +u.searchParams.get('leather') || 0;
    if (p && lc > 0 && lc < (p.colors?.length || 0)) setCol(card, p, lc);
    card.classList.add('mx-in');
    requestAnimationFrame(() => { card.scrollIntoView({ block: 'center' }); card.classList.add('is-lit'); setTimeout(() => card.classList.remove('is-lit'), 2600); });
  }
}
export function unmountAtelier(el) { document.body.classList.remove('maison-on'); el?._unpin?.(); if (el?.dataset.on) { el.innerHTML = ''; el.className = ''; delete el.dataset.on; } }
