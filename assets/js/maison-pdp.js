// GILTRO maison — a luxury phone's own page (product.html for luxury phones), owner 2026-12-03 with Jacob & Co.'s Twin
// Turbo Furious page as the reference: a cinematic hero (the phone large on black, its photographs one after another,
// the name in thin serif capitals, Order and Inquire), then chapters with roman numerals — The Inspiration, The Art
// of Craftsmanship, The Specifications. A phone is bought from its card in the collection (owner, 2026-12-04: "delete
// Make it Yours from all this catalogue", "only outside"): Order goes back to that card, with the leather chosen here,
// and the shop's own buying block and buy bar stay hidden on these pages. Words come from the product's own data: its
// description, materials, edition size; nothing is invented.
import { t, esc } from './ui.js?v=58a73bcc83';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const arrow = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const head = (n, small, title) => `<header class="mx-head"><span class="mx-num">${ROMAN[n]}</span><h2><small>${esc(small)}</small>${esc(title)}</h2><i class="mx-rule"></i></header>`;

export function mountMaison(p) {
  const main = document.querySelector('main'); if (!main || document.querySelector('.mp')) return;
  document.body.classList.add('maison-pdp');
  // a leather phone's photographs follow the chosen leather (owner, 2026-12-03: "6 colours as per the customer")
  const cols = p.colors?.length > 1 ? p.colors : null;
  const shotsOf = n => { const ph = (n && p.photos?.[n]) || p.photo; return (ph?.angles || (ph ? [ph] : [])).map(a => a.src); };
  const shots = shotsOf(cols?.[0]?.n);
  const mats = String(p.specs?.Materials || '').split(/,\s*/).filter(Boolean);
  const text = String(p.description || p.overview || '');
  const lead = text.split(/(?<=\.)\s+/);
  const order = i => `shop.html?cat=luxury-phones${i ? `&leather=${i}` : ''}#piece-${encodeURIComponent(p.id)}`;
  const wrap = document.createElement('div'); wrap.className = 'mp';
  wrap.innerHTML = `
  <section class="mp-hero" aria-labelledby="mp-h">
    <div class="mp-stage" data-mp-stage>
      ${shots[0] ? `<img src="${esc(shots[0])}" alt="${esc(p.name)}" class="on" data-shot="0" fetchpriority="high" decoding="async" width="1600" height="2000">` : ''}
    </div>
    <div class="mp-title">
      <p class="mp-kicker">${esc(p.collection || '')}${mats[0] && !cols ? ` · ${esc(mats[0])}` : ''}</p>
      <h1 class="mp-name" id="mp-h">${esc(p.edition || p.name)}</h1>
      <p class="mp-device">${esc(p.device || '')}${p.limited ? ` <em>${t('mx.one', 'One of {n}', { n: p.limited })}</em>` : ''}</p>
      ${cols ? `<div class="mp-leather"><span class="mp-leather-l">${t('mp.leather', 'Leather')} · <b data-mp-col-name>${esc(cols[0].n)}</b></span>
        <span class="mp-swatches" role="radiogroup" aria-label="${t('mp.leather', 'Leather')}">${cols.map((c, i) => `<button type="button" role="radio" aria-checked="${!i}" aria-label="${esc(c.n)}" title="${esc(c.n)}" data-mp-col="${i}" style="--sw:${esc(c.c1 || '#333')}"></button>`).join('')}</span></div>` : ''}
      <span class="mp-ctas"><a class="atl-btn" data-mp-order href="${order(0)}">${t('mp.order', 'Order')}</a>
        <a class="atl-btn atl-btn-line" href="contact.html?topic=atelier&product=${encodeURIComponent(p.id)}">${t('mp.inquire', 'Inquire')}</a></span>
    </div>
  </section>

  <section class="mx-chapter mp-story">
    ${head(0, t('mx.the', 'The'), t('mp.inspiration', 'Inspiration'))}
    <div class="mp-story-in">
      ${shots[1] ? `<figure class="mp-figure"><img src="${esc(shots[1])}" data-shot="1" alt="" loading="lazy" decoding="async" width="1600" height="2000"></figure>` : ''}
      <div class="mp-text"><p class="mp-lede">${esc(lead[0] || '')}</p>${lead.slice(1).map(x => `<p>${esc(x)}</p>`).join('')}</div>
    </div>
  </section>

  ${shots.length > 2 ? `<section class="mx-chapter mp-craft">
    ${head(1, t('mp.artof', 'The art of'), t('mp.craft', 'Craftsmanship'))}
    <div class="mp-craft-grid">${shots.slice(2).map((s, i) => `<figure><img src="${esc(s)}" data-shot="${i + 2}" alt="" loading="lazy" decoding="async" width="1600" height="2000">
      ${mats[i + 1] || mats[i] ? `<figcaption>${esc(mats[i + 1] || mats[i])}</figcaption>` : ''}</figure>`).join('')}</div>
  </section>` : ''}

  <section class="mx-chapter mp-specs">
    ${head(shots.length > 2 ? 2 : 1, t('mx.the', 'The'), t('mp.specs', 'Specifications'))}
    <dl class="mp-spec-list">
      ${[[t('mp.ref', 'Reference'), p.sku], [t('mp.device', 'Device'), p.device], [t('mp.collection', 'Collection'), p.collection], [t('mp.materials', 'Materials'), mats.join(' · ')],
        [t('mp.storage', 'Storage'), (p.storage || []).map(x => x.s).join(' · ')], [t('mp.edition', 'Limited edition'), p.limited ? t('mp.pieces', '{n} numbered pieces', { n: p.limited }) : ''],
        [t('mp.delivery', 'Presentation'), t('mp.box', 'Certificate of authenticity, GILTRO presentation box, 1-year warranty')]]
        .filter(([, v]) => v).map(([k, v], i) => `<div><dt><i>${ROMAN[i]}.</i>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
    </dl>
  </section>`;
  main.prepend(wrap);
  // the leather: the hero swatches change the photographs, and Order takes the chosen leather to the card
  if (cols) {
    const show = i => { const sh = shotsOf(cols[i].n); wrap.querySelectorAll('img[data-shot]').forEach(im => { const s = sh[+im.dataset.shot]; if (s) im.src = s; });
      wrap.querySelectorAll('[data-mp-col]').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.mpCol === i))); wrap.querySelector('[data-mp-col-name]').textContent = cols[i].n;
      wrap.querySelector('[data-mp-order]').href = order(i); };
    wrap.addEventListener('click', e => { const b = e.target.closest('[data-mp-col]'); if (b) show(+b.dataset.mpCol); });
  }
  // the hero's photographs, one after another (arrows, keys, swipe)
  const stage = wrap.querySelector('[data-mp-stage]'), imgs = [...stage.querySelectorAll('img')], count = wrap.querySelector('[data-mp-count]');
  let cur = 0;
  const go = n => { cur = (n + imgs.length) % imgs.length; imgs.forEach((im, i) => im.classList.toggle('on', i === cur)); if (count) count.textContent = `${String(cur + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`; };
  stage.addEventListener('click', e => { const b = e.target.closest('[data-mp-step]'); if (b) go(cur + (+b.dataset.mpStep) * (document.dir === 'rtl' ? -1 : 1)); });
  document.addEventListener('keydown', e => { if (e.target.closest('input, textarea, select')) return; if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1); });
  let x0 = null;
  stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); });
}
