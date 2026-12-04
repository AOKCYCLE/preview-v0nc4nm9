// First-party visit statistics for the back office's Marketing page (backend/api_ext.py → track).
// Owner, 2026-11-29: "built in, no APIs" — what GoatCounter and Google Analytics 4 would measure, measured by the shop
// itself and sent to nobody else: page views (also on in-page navigation) and the twelve GA4 e-commerce events with their
// products — page_view, view_item_list, select_item, view_item, search, add_to_cart, remove_from_cart, view_cart,
// begin_checkout, add_shipping_info, add_payment_info, purchase. Prices are in AED, as the shop keeps them.
// No cookies and no personal data: a random browser id (localStorage) and a random visit id (sessionStorage, renewed
// after 30 minutes without activity). The server stores a keyed hash of both, never the IP address. Respects
// "Do Not Track" / Global Privacy Control. Silent when the shop runs without its back office (static copy).
import { REMOTE, API_BASE } from './config.js?v=58a73bcc83';

const OFF = !REMOTE || navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || /bot|crawl|spider|headless/i.test(navigator.userAgent);
// a browser driven by a program (Selenium, Puppeteer, Playwright — the shop's own test robots too) is not a visitor: what it
// sends is marked, and the shop leaves it out of every number (owner, 2026-12-03; backend/bots.py)
export const AUTO = (() => {
  try {
    return navigator.webdriver === true || !!(window.callPhantom || window._phantom || window.__nightmare || window.domAutomation || window.domAutomationController || window.Cypress)
      || document.documentElement.hasAttribute('webdriver');
  } catch { return false; }
})();
const rid = () => (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '') : Math.random().toString(36).slice(2) + Date.now().toString(36));
const store = (s, k, make) => { try { let v = s.getItem(k); if (!v) { v = make(); s.setItem(k, v); } return v; } catch { return make(); } };

function visit() {
  const now = Date.now();
  let last = 0; try { last = +sessionStorage.getItem('sk.last') || 0; } catch { /* private mode */ }
  if (now - last > 30 * 60 * 1000) {
    try {
      sessionStorage.setItem('sk.sid', rid());
      const u = new URLSearchParams(location.search);
      const ref = document.referrer ? new URL(document.referrer).hostname : '';
      sessionStorage.setItem('sk.src', JSON.stringify({ ref: ref === location.hostname ? '' : ref,
        utm: { source: u.get('utm_source') || '', medium: u.get('utm_medium') || '', campaign: u.get('utm_campaign') || '' } }));
    } catch { /* private mode */ }
  }
  try { sessionStorage.setItem('sk.last', String(now)); } catch { /* ignore */ }
  let src = {}; try { src = JSON.parse(sessionStorage.getItem('sk.src') || '{}'); } catch { /* ignore */ }
  return { sid: store(sessionStorage, 'sk.sid', rid), ...src };
}

const queue = [];
let timer = null;
function flush() {
  timer = null; if (!queue.length) return;
  const body = JSON.stringify({ events: queue.splice(0, 25) });
  const url = API_BASE + 'store/events';
  if (!(navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: 'application/json' })))) {
    fetch(url, { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true, credentials: 'same-origin' }).catch(() => {});
  }
}
/** A product as a GA4 item: gaItem(p, { index, list, qty, price }) */
export const gaItem = (p, { index, list, qty = 1, price } = {}) => (p ? {
  item_id: p.id, item_name: p.name || p.id, item_category: p.cat || '', item_brand: p.brand || '', price: price ?? p.price ?? null, quantity: qty,
  ...(index != null ? { index } : {}), ...(list ? { item_list_name: list } : {}) } : null);
const SHOP_EVENTS = new Set(['view_item_list', 'select_item', 'view_item', 'add_to_cart', 'remove_from_cart', 'view_cart', 'begin_checkout',
  'add_shipping_info', 'add_payment_info', 'purchase']);
/** track('page_view') · track('view_item', {items, value}) · track('add_to_cart', {items, value}) · track('search', {query, value}) … */
export function track(type, data = {}) {
  if (OFF) return;
  const v = visit();
  let lang = 'en', market = ''; try { lang = localStorage.getItem('lang') || 'en'; market = localStorage.getItem('market') || ''; } catch { /* ignore */ }
  queue.push({ type, vid: store(localStorage, 'sk.vid', rid), sid: v.sid, path: location.pathname.replace(/^.*\//, '') + location.search, ref: v.ref || '', utm: v.utm || {},
    lang, market, w: innerWidth, ...(SHOP_EVENTS.has(type) ? { currency: 'AED' } : {}), ...(AUTO ? { auto: 1 } : {}), ...data });
  if (!timer) timer = setTimeout(flush, type === 'page_view' ? 400 : 1200);
}
addEventListener('pagehide', flush);
// a page that changes its address without loading (history.pushState, back / forward) counts as a page view too;
// replaceState (a filter tweak on the same page) does not
if (!OFF) {
  const push = history.pushState;
  history.pushState = function (...a) { const before = location.href, r = push.apply(this, a); if (location.href !== before) setTimeout(() => track('page_view'), 0); return r; };
  addEventListener('popstate', () => track('page_view'));
}
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
