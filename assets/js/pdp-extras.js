// Product page extras (retail audit 2026-11-30), added beside what product.js / component.js already show — nothing
// of theirs is removed: a quantity picker and "Buy now" next to Add to cart, the wishlist heart, a line on delivery,
// warranty and returns, customer reviews (backend/reviews.py: written by signed-in customers, shown after staff
// approve them, "Verified buyer" when they bought it) and the products seen recently. The page re-renders itself when
// an edition or colour is picked, so everything here is (re)attached whenever it is missing.
import { API_BASE, REMOTE } from './config.js?v=ac1295c2f0';
import { $, esc, t, toast, market, ICON, byId, closeLayers } from './ui.js?v=ac1295c2f0';
import { state as shopper, api, remember, init as initShopper } from './shopper.js?v=ac1295c2f0';

const pidNow = () => new URLSearchParams(location.search || document.querySelector('meta[name="sekhem-page"]')?.content || '').get('id');
const stars = n => `<span class="rv-stars" aria-label="${t('rv.of5', '{n} out of 5', { n })}">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= Math.round(n) ? '' : 'off'}">★</span>`).join('')}</span>`;
const addBtn = () => document.querySelector('main [data-cp-add], main [data-buy]');

// ── Buy now + Add to cart · quantity · wishlist · assurance ──────────────────────────────────────────────────────
// Buy now and Add to cart side by side, the same size and shape — Buy now filled, Add to cart outlined — on every
// product page (owner, 2026-12-02: "Add to cart and Buy now the same thing, fix this in all products"). Below them one
// row: quantity, the page's other buttons (Customise, Compare, Use in PC builder, Contact a manager) and the wishlist.
function pairUp(btn) {
  if (btn.disabled) return null;
  let pair = btn.closest('.pdp-pair');
  if (!pair) { pair = document.createElement('div'); pair.className = 'pdp-pair'; btn.before(pair); pair.append(btn); }
  if (!pair.querySelector('[data-buynow]')) {
    btn.insertAdjacentHTML('beforebegin', `<button type="button" class="${esc(btn.className.replace(/\b(ghost|pdp-add2)\b/g, '').trim())} pdp-buynow" data-buynow>${t('pdp.buyNow', 'Buy now')}</button>`);
    btn.classList.add('pdp-add2');
  }
  return pair;
}
function buyRow() {
  const btn = addBtn(), id = pidNow(); if (!btn || !id) return;
  const pair = pairUp(btn), acts = btn.closest('.buy-actions');
  // under the buying buttons, never inside their row (owner, 2026-12-02: inside, the row squeezed Add to cart,
  // Customise and Compare into cut-off circles)
  const host = acts || pair || btn;
  // the page's other buttons move down into the row (a re-rendered page brings them back up: they move again)
  const moveDown = row => {
    const extra = acts ? [...acts.children].filter(x => !x.matches('.pdp-pair')) : [];
    if (extra.length) row.querySelector('[data-pdp-more]')?.replaceChildren(...extra);
  };
  const next = host.nextElementSibling;
  if (next?.matches('.pdp-buyrow') && next.dataset.for === id) { moveDown(next); return; }
  if (next?.matches('.pdp-buyrow')) next.remove();
  const canBuy = !btn.disabled, m = market();
  host.insertAdjacentHTML('afterend', `<div class="pdp-buyrow" data-for="${esc(id)}">
    ${canBuy ? `<div class="pdp-qty" role="group" aria-label="${t('pdp.qty', 'Quantity')}"><button type="button" data-q="-1" aria-label="${t('pdp.less', 'One less')}">${ICON.minus}</button>
      <input type="number" inputmode="numeric" min="1" max="10" value="1" data-pdp-qty aria-label="${t('pdp.qty', 'Quantity')}"><button type="button" data-q="1" aria-label="${t('pdp.more', 'One more')}">${ICON.plus}</button></div>` : ''}
    <span class="pdp-more" data-pdp-more></span>
    ${REMOTE ? `<button type="button" class="pdp-wish" data-wish="${esc(id)}" aria-pressed="${shopper.wish.has(id)}">${ICON.heart}<span>${t('wish.save', 'Save to wishlist')}</span></button>` : ''}
    <ul class="pdp-assure"><li>${byId(id)?.series === 'elixir'   // ELIXIR: built to order (owner, 2026-11-30)
      ? t('pdp.aBuilt', 'Built to order: up to 21 days, then {eta} working days to {country}', { country: esc(m.countryName), eta: esc(m.eta || '3–7') })
      : t('pdp.aDelivery', 'Delivered to {country} in {eta} working days', { country: esc(m.countryName), eta: esc(m.eta || '3–7') })}</li>
      <li><a href="page.html?id=warranty">${t('pdp.aWarranty', 'GILTRO warranty')}</a></li><li><a href="page.html?id=returns">${t('pdp.aReturns', 'Returns & exchange')}</a></li>
      <li>${t('pdp.aSecure', 'Secure checkout · pay after we confirm')}</li></ul></div>`);
}
document.addEventListener('click', e => {
  const q = e.target.closest('.pdp-qty [data-q]');
  if (q) { const input = q.parentElement.querySelector('input'); input.value = Math.max(1, Math.min(10, (+input.value || 1) + +q.dataset.q)); return; }
  if (e.target.closest('[data-buynow]')) {
    const btn = addBtn(); if (!btn || btn.disabled) return;
    btn.click();                                         // the page's own Add to cart (with the warranty and options chosen)
    setTimeout(() => { closeLayers(); import('./checkout.js?v=ac1295c2f0').then(m => m.openCheckout()); }, 150);
  }
});
document.addEventListener('change', e => { if (e.target.matches('[data-pdp-qty]')) e.target.value = Math.max(1, Math.min(10, Math.floor(+e.target.value) || 1)); });

// ── reviews ──────────────────────────────────────────────────────────────────────────────────────────────────────
let shownFor = null, page = 1, sort = 'new';
async function reviews(force = false) {
  const id = pidNow(), p = id && byId(id); if (!p || !REMOTE) return;
  let sec = document.querySelector('[data-reviews]');
  if (sec && shownFor === id && !force) return;
  if (!sec) {
    const host = document.querySelector('main'); if (!host) return;
    host.insertAdjacentHTML('beforeend', `<section class="rv container" id="reviews" data-reviews aria-labelledby="rv-h"></section>`);
    sec = document.querySelector('[data-reviews]');
  }
  if (shownFor !== id) { page = 1; sort = 'new'; }
  shownFor = id;
  let j;
  try { j = await (await fetch(`${API_BASE}store/reviews/${encodeURIComponent(id)}?page=${page}&sort=${sort}`, { credentials: 'same-origin' })).json(); }
  catch { sec.innerHTML = ''; return; }
  const s = j.summary || { count: 0 }, n = s.count || 0;
  sec.innerHTML = `<div class="rv-head"><div><p class="eyebrow">${t('rv.eyebrow', 'Customer reviews')}</p><h2 class="h-2" id="rv-h">${t('rv.title', 'What owners say')}</h2></div>
      ${n > 1 ? `<label class="small muted">${t('rv.sort', 'Sort')} <select data-rv-sort><option value="new" ${sort === 'new' ? 'selected' : ''}>${t('rv.new', 'Newest')}</option><option value="high" ${sort === 'high' ? 'selected' : ''}>${t('rv.high', 'Highest rating')}</option><option value="low" ${sort === 'low' ? 'selected' : ''}>${t('rv.low', 'Lowest rating')}</option></select></label>` : ''}</div>
    <div class="rv-grid"><div class="rv-sum">${n ? `<div class="rv-avg">${s.average.toFixed(1)}</div>${stars(s.average)}<p class="small muted">${t('rv.count', '{n} review(s)', { n })}</p>
        <div class="rv-bars">${[5, 4, 3, 2, 1].map(k => `<div class="rv-bar"><span>${k}★</span><i style="--p:${n ? s.dist[k] / n : 0}"><b></b></i><span>${s.dist[k]}</span></div>`).join('')}</div>`
        : `<p class="rv-empty">${t('rv.none', 'No reviews yet. Bought it? Be the first to tell others.')}</p>`}
        <div data-rv-cta style="margin-top:14px"></div></div>
      <div><div class="rv-list">${(j.items || []).map(r => `<article class="rv-item"><div class="rv-meta">${stars(r.rating)}<b>${esc(r.name)}</b>${r.verified_buyer ? `<span class="rv-verified">✓ ${t('rv.verified', 'Verified buyer')}</span>` : ''}<time datetime="${esc(r.created_at)}">${esc(new Date(r.created_at).toLocaleDateString())}</time></div>
          ${r.title ? `<h4>${esc(r.title)}</h4>` : ''}<p>${esc(r.body)}</p>${r.reply ? `<div class="rv-reply"><b>${t('rv.reply', 'GILTRO answers')}:</b> ${esc(r.reply)}</div>` : ''}</article>`).join('')}</div>
        ${n > page * (j.per || 10) ? `<p style="margin-top:12px"><button type="button" class="btn btn-ghost" data-rv-more>${t('rv.more', 'More reviews')}</button></p>` : ''}
        <div data-rv-form></div></div></div>`;
  sec.querySelector('[data-rv-sort]')?.addEventListener('change', e => { sort = e.target.value; page = 1; reviews(true); });
  sec.querySelector('[data-rv-more]')?.addEventListener('click', () => { page += 1; reviews(true); });
  const cta = sec.querySelector('[data-rv-cta]'), formBox = sec.querySelector('[data-rv-form]');
  if (!shopper.account) { cta.innerHTML = `<a class="btn btn-ghost btn-sm" href="account.html">${t('rv.signin', 'Sign in to write a review')}</a>`; return; }
  if (!shopper.account.verified) { cta.innerHTML = `<p class="small muted">${t('rv.verifyFirst', 'Confirm your e-mail (we sent you a link) to write a review.')}</p>`; return; }
  const mine = j.mine;
  cta.innerHTML = mine ? `<p class="small muted">${mine.status === 'pending' ? t('rv.pending', 'Your review is waiting for approval.') : mine.status === 'rejected' ? t('rv.rejected', 'Your review was not published. You can edit it.') : t('rv.yours', 'You reviewed this product.')}</p>` : '';
  cta.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-gold btn-sm" data-rv-write>${mine ? t('rv.edit', 'Edit your review') : t('rv.write', 'Write a review')}</button>`);
  cta.querySelector('[data-rv-write]').onclick = () => {
    formBox.innerHTML = `<form class="rv-form" novalidate><b>${t('rv.yourRating', 'Your rating')}</b>
      <fieldset class="rv-rate">${[5, 4, 3, 2, 1].map(k => `<input type="radio" name="rating" id="rv-${k}" value="${k}" ${mine?.rating === k ? 'checked' : ''}><label for="rv-${k}" title="${k}">★</label>`).join('')}</fieldset>
      <label>${t('rv.titleL', 'Title (optional)')}<input name="title" maxlength="120" value="${esc(mine?.title || '')}"></label>
      <label>${t('rv.bodyL', 'Your review')}<textarea name="body" rows="4" minlength="10" maxlength="3000" required>${esc(mine?.body || '')}</textarea></label>
      ${j.bought ? `<p class="small rv-verified">✓ ${t('rv.boughtNote', 'Shown as a verified buyer: you bought this product from us.')}</p>` : ''}
      <div><button class="btn btn-gold" type="submit">${t('rv.send', 'Send review')}</button></div><p class="rv-msg" hidden></p></form>`;
    const f = formBox.querySelector('form'), msg = f.querySelector('.rv-msg');
    f.querySelector('textarea').focus();
    f.onsubmit = async e => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(f));
      if (!d.rating) { msg.hidden = false; msg.className = 'rv-msg err'; msg.textContent = t('rv.pick', 'Choose 1 to 5 stars.'); return; }
      const b = f.querySelector('[type=submit]'); b.disabled = true;
      try {
        const r = await api('store/reviews', { method: 'POST', body: { product_id: id, rating: +d.rating, title: d.title, body: d.body, country: market().country } });
        msg.hidden = false; msg.className = 'rv-msg ok'; msg.textContent = r.message; toast(t('rv.thanks', 'Thank you for your review'));
        setTimeout(() => reviews(true), 1800);
      } catch (er) { msg.hidden = false; msg.className = 'rv-msg err'; msg.textContent = Object.values(er.fields || {})[0] || er.message; }
      finally { b.disabled = false; }
    };
  };
}

// ── attach, and keep attached when the page re-renders ───────────────────────────────────────────────────────────
let lastId = null, timer = null;
function enhance() {
  const id = pidNow();
  buyRow();
  if (id && id !== lastId) { lastId = id; remember(id); }
  reviews();
  // no "Recently viewed" row under the reviews any more (owner, 2026-12-02: "remove recently viewed")
}
new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(enhance, 120); }).observe(document.body, { childList: true, subtree: true });
initShopper()?.then(() => { shownFor = null; enhance(); });
document.addEventListener('account:change', () => { shownFor = null; reviews(true); });
document.addEventListener('market:change', () => setTimeout(() => { const r = document.querySelector('.pdp-buyrow'); r?.remove(); buyRow(); }, 50));
enhance();
