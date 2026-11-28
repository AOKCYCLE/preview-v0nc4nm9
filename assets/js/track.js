// First-party visit statistics for the back office's Marketing page (backend/api_ext.py → track).
// No cookies and no personal data: a random browser id (localStorage) and a random visit id (sessionStorage, renewed
// after 30 minutes without activity). The server stores a keyed hash of both, never the IP address. Respects
// "Do Not Track" / Global Privacy Control. Silent when the shop runs without its back office (static copy).
import { REMOTE, API_BASE } from './config.js?v=d2414e9388';

const OFF = !REMOTE || navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || /bot|crawl|spider|headless/i.test(navigator.userAgent);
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
/** track('page_view') · track('product_view', {product}) · track('add_to_cart', {product, value}) · track('search', {query, value}) … */
export function track(type, data = {}) {
  if (OFF) return;
  const v = visit();
  let lang = 'en', market = ''; try { lang = localStorage.getItem('lang') || 'en'; market = localStorage.getItem('market') || ''; } catch { /* ignore */ }
  queue.push({ type, vid: store(localStorage, 'sk.vid', rid), sid: v.sid, path: location.pathname.replace(/^.*\//, '') + location.search, ref: v.ref || '', utm: v.utm || {},
    lang, market, w: innerWidth, ...data });
  if (!timer) timer = setTimeout(flush, type === 'page_view' ? 400 : 1200);
}
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
