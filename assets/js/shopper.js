// The shopper (retail audit 2026-11-30): the signed-in customer, the wishlist, the cart that follows a customer from
// device to device, and the products seen recently. Loaded by ui.js initPage() on the live shop (it needs the API).
//
// * Wishlist: a guest's hearts are kept in this browser; once signed in they move to the account (backend/accounts.py)
//   and show on every device. The heart is on every product card and product page ([data-wish]).
// * Cart: the browser keeps the guest cart (ui.js, "cart.v1"); for a signed-in customer each change is also saved to
//   the account, and on sign-in the saved cart and this browser's cart are merged (same line: the larger quantity).
// * Recently viewed: the last 12 product pages opened in this browser (kept, but no page shows them since 2026-12-02).
import { API_BASE } from './config.js?v=58a73bcc83';
import { $$, ICON, cart, esc, t, toast, byId, productCard, hydrateMedia } from './ui.js?v=58a73bcc83';

if (!document.querySelector('link[href*="retail.css"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('../css/retail.css', import.meta.url).href }));

const WISH_KEY = 'wish.v1', SEEN_KEY = 'seen.v1';
const read = k => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, 500) : []; } catch { return []; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

export const state = { account: null, csrf: '', wish: new Set(read(WISH_KEY)), ready: null, loaded: false,
  rules: { require_account: true, require_terms: true } };

// one place for the account API: JSON in and out, the CSRF token on every change, a clear error otherwise
export async function api(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && state.csrf) headers['X-CSRF-Token'] = state.csrf;
  let r;
  try { r = await fetch(API_BASE + path, { method, headers, credentials: 'same-origin', body: body === undefined ? undefined : JSON.stringify(body) }); }
  catch { throw Object.assign(new Error(t('acc.offline', 'We could not reach the shop. Check your connection and try again.')), { status: 0 }); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || t('acc.failed', 'Something went wrong. Please try again.')), { status: r.status, fields: j.fields || {} });
  return j;
}

export function setMe(j) {
  state.account = j?.account || null;
  state.me = state.account ? j : null;
  if (j?.csrf) state.csrf = j.csrf;
  if (state.account && Array.isArray(j.wishlist)) state.wish = new Set(j.wishlist);
  paint();
  document.dispatchEvent(new CustomEvent('account:change', { detail: state.account }));
}

// ── Wishlist ──────────────────────────────────────────────────────────────────────────────────────────────────────
export const inWish = id => state.wish.has(id);
function paint() {
  const n = state.wish.size;
  $$('[data-wish-count]').forEach(el => { el.textContent = n; el.classList.toggle('has', n > 0); });
  $$('[data-wish]').forEach(b => b.setAttribute('aria-pressed', String(state.wish.has(b.dataset.wish))));
  $$('.pdp-wish span').forEach(s => { s.textContent = state.wish.has(s.parentElement.dataset.wish) ? t('wish.saved', 'Saved to your wishlist') : t('wish.save', 'Save to wishlist'); });
  $$('[data-acc-name]').forEach(el => { el.textContent = state.account ? (state.account.name || '').split(' ')[0] : ''; });
  $$('[data-acc-link]').forEach(a => a.setAttribute('aria-label', state.account ? t('acc.mine', 'Your account') : t('acc.signin', 'Sign in or create an account')));
}
export async function toggleWish(id) {
  const on = !state.wish.has(id);
  if (on) state.wish.add(id); else state.wish.delete(id);
  paint();
  if (!state.account) { write(WISH_KEY, [...state.wish]); return on; }
  try {
    const j = on ? await api('account/wishlist', { method: 'POST', body: { id } }) : await api(`account/wishlist/${encodeURIComponent(id)}`, { method: 'DELETE' });
    state.wish = new Set(j.wishlist); paint();
  } catch (e) { if (on) state.wish.delete(id); else state.wish.add(id); paint(); toast(e.message); }
  return on;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-wish]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const id = b.dataset.wish, p = byId(id), on = await toggleWish(id);
  toast(on ? t('wish.added', 'Saved to your wishlist: {name}', { name: p?.name || '' }) : t('wish.removed', 'Removed from your wishlist'));
  $$('.hdr-wish').forEach(x => { x.classList.remove('bump'); void x.offsetWidth; x.classList.add('bump'); });
}, true);

// ── Cart that follows the customer ────────────────────────────────────────────────────────────────────────────────
let cartTimer = null, merging = false;
const pushCart = () => {
  if (!state.account || merging) return;
  clearTimeout(cartTimer);
  cartTimer = setTimeout(() => api('account/cart', { method: 'PUT', body: { items: cart.items } }).catch(() => {}), 600);
};
document.addEventListener('cart:change', pushCart);
function mergeCart(saved) {
  if (!Array.isArray(saved) || !saved.length) return pushCart();
  merging = true;
  for (const line of saved) {
    if (!line || typeof line.key !== 'string' || typeof line.id !== 'string') continue;
    const here = cart.items.find(i => i.key === line.key);
    if (!here) { if (line.id === 'warranty' || line.id === 'custom' || byId(line.id)) cart.add({ ...line, qty: Math.max(1, Math.min(10, +line.qty || 1)) }); }
    else if ((+line.qty || 1) > here.qty) cart.setQty(here.key, Math.min(10, +line.qty));
  }
  merging = false;
  pushCart();
}

// ── Recently viewed ───────────────────────────────────────────────────────────────────────────────────────────────
export function remember(id) {
  if (!id || !byId(id)) return;
  const list = [id, ...read(SEEN_KEY).filter(x => x !== id)].slice(0, 12);
  write(SEEN_KEY, list);
}
export const recent = (except = null) => read(SEEN_KEY).filter(id => id !== except).map(byId).filter(p => p && !p.unlisted);
export function recentHTML(except = null, title = t('seen.title', 'Recently viewed')) {
  const list = recent(except).slice(0, 8);
  if (list.length < 2) return '';
  return `<section class="seen container" data-seen aria-label="${esc(title)}">
    <div class="seen-head"><h2 class="h-3">${esc(title)}</h2><button type="button" class="seen-clear" data-seen-clear>${t('seen.clear', 'Clear')}</button></div>
    <div class="seen-row">${list.map(p => productCard(p, { size: 420 })).join('')}</div></section>`;
}
document.addEventListener('click', e => {
  if (!e.target.closest('[data-seen-clear]')) return;
  write(SEEN_KEY, []); e.target.closest('[data-seen]')?.remove();
});
export function mountRecent(where, except = null) {
  if (!where || document.querySelector('[data-seen]')) return;
  const html = recentHTML(except); if (!html) return;
  where.insertAdjacentHTML('beforebegin', html);
  hydrateMedia(document.querySelector('[data-seen]'));
  paint();
}

// ── Start ─────────────────────────────────────────────────────────────────────────────────────────────────────────
export function init() {
  if (state.ready) return state.ready;
  paint();
  state.ready = api('account/me').then(async j => {
    setMe(j);
    if (j.checkout) state.rules = j.checkout;          // what checkout asks: an account, the terms (accounts.checkout_rules)
    if (!state.account) return;
    // a guest's hearts and cart join the account on the first page after signing in
    const guestWish = read(WISH_KEY).filter(id => !state.wish.has(id));
    if (guestWish.length) {
      try { const w = await api('account/wishlist', { method: 'POST', body: { ids: guestWish } }); state.wish = new Set(w.wishlist); write(WISH_KEY, []); paint(); } catch { /* keep them local */ }
    }
    mergeCart(j.cart);
    // back from "sign in to order": checkout opens again where the customer left it
    let reopen = false; try { reopen = sessionStorage.getItem('co.reopen') === '1'; sessionStorage.removeItem('co.reopen'); } catch { /* private mode */ }
    if (reopen && cart.items.length) import('./checkout.js?v=58a73bcc83').then(m => m.openCheckout()).catch(() => {});
  }).catch(() => { /* the shop works without the account service */ }).finally(() => { state.loaded = true; });
  // the home page's "Recently viewed" row is gone (owner, 2026-12-02: "remove recently viewed"); mountRecent() stays for later
  return state.ready;
}
export const heartIcon = ICON.heart || '';
