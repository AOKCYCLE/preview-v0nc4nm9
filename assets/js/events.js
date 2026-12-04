// Occasions (owner, 2026-11-28: "when it's an event — in the UAE or any country, Christmas, national days — Ra wears a
// Santa hat or has the UAE flag, the website snows a little in a premium way, and my logo too; only on the famous
// occasions, and smooth").
//
// The calendar is data/events.json (edit it to add or move an occasion). The first event that matches today wins:
// a country's national day shows only to visitors delivering to that country; Eid follows the Islamic (Umm al-Qura)
// calendar; Christmas and New Year show everywhere. While one is on:
//   <html data-event="xmas" data-event-look="santa">   → CSS dresses the logo (a Santa hat, a flag line, a crescent)
//   window.SEKHEM_EVENT + a 'sekhem:event' event        → Ra (ka3d.js) puts on the outfit; Ra's lines open with a greeting
//   snow                                                 → snow.js, a light snowfall (never with reduced motion)
// Preview any occasion with ?event=<id> (it stays for the visit), and ?event=off to clear it.
import { market, reduceMotion, $$ } from './ui.js?v=bd357d4c3f';

const KEY = 'sekhem.event';
const md = d => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const inRange = (day, from, to) => (from <= to ? day >= from && day <= to : day >= from || day <= to);   // a range may cross the new year

function islamicToday() {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }).formatToParts(new Date());
    return { month: +parts.find(p => p.type === 'month').value, day: +parts.find(p => p.type === 'day').value };
  } catch { return null; }
}

function pick(list, code) {
  let forced = new URLSearchParams(location.search).get('event');
  try { if (forced) sessionStorage.setItem(KEY, forced); else forced = sessionStorage.getItem(KEY); } catch { /* private mode */ }
  if (forced === 'off') return null;
  if (forced) return list.find(e => e.id === forced) || null;
  const today = md(new Date()), hijri = islamicToday();
  return list.find(e => {
    if (e.markets !== 'all' && !(e.markets || []).includes(code)) return false;
    if (e.islamic) return !!hijri && hijri.month === e.islamic.month && hijri.day >= e.islamic.from && hijri.day <= e.islamic.to;
    return inRange(today, e.from, e.to);
  }) || null;
}

// the logo's little accessory, drawn over the mark (viewBox -1..1 like the logo itself)
const LOGO_ART = {
  santa: '<svg class="logo-event" viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.36 -.64C-.3 -1.02 .14 -1.12 .5 -.9C.62 -.83 .66 -.7 .6 -.62Z" fill="#C8102E"/><rect x="-.42" y="-.7" width=".86" height=".16" rx=".08" fill="#F6F3EE"/><circle cx=".62" cy="-.62" r=".11" fill="#F6F3EE"/></svg>',
  crescent: '<svg class="logo-event" viewBox="-1 -1 2 2" aria-hidden="true"><path d="M.62 -.98A.36 .36 0 1 0 .62 -.3A.28 .28 0 1 1 .62 -.98Z" fill="#E9C46A"/></svg>',
};

function dress(ev, flag) {
  const html = document.documentElement;
  html.dataset.event = ev.id; html.dataset.eventLook = ev.logo || '';
  if (flag) {   // the flag's colours as one line (logo underline) and as stripes (Ra's scarf)
    const cs = flag.stripes, step = 100 / cs.length;
    html.style.setProperty('--event-flag', `linear-gradient(90deg, ${flag.hoist ? `${flag.hoist} 0 22%, ` : ''}${cs.map((c, i) => `${c} ${flag.hoist ? 22 + i * (78 / cs.length) : i * step}% ${flag.hoist ? 22 + (i + 1) * (78 / cs.length) : (i + 1) * step}%`).join(', ')})`);
  }
  const art = LOGO_ART[ev.logo];
  // on the logo's mark where there is one, else on the wordmark's G (the header shows the wordmark alone since 2026-12-01)
  if (art) $$('.brand').forEach(b => { if (b.querySelector('.logo-event')) return; const m = b.querySelector('.logo-mark');
    if (m) m.insertAdjacentHTML('afterend', art); else b.insertAdjacentHTML('afterbegin', art.replace('class="logo-event"', 'class="logo-event logo-event-wm"')); });
  requestAnimationFrame(() => html.classList.add('event-on'));   // fades the dressing in
}

export const EVENT = (async () => {
  try {
    const data = await fetch(new URL('../../data/events.json?v=bd357d4c3f', import.meta.url)).then(r => (r.ok ? r.json() : null));
    if (!data) return null;
    const ev = pick(data.events || [], market().code);
    if (!ev) return null;
    const flag = ev.flag ? data.flags?.[ev.flag] || null : null;
    window.SEKHEM_EVENT = { ...ev, palette: flag };
    dress(ev, flag);
    window.dispatchEvent(new CustomEvent('sekhem:event', { detail: window.SEKHEM_EVENT }));
    if (ev.snow && !reduceMotion) import('./snow.js?v=bd357d4c3f').then(m => m.startSnow()).catch(() => {});
    return window.SEKHEM_EVENT;
  } catch { return null; }
})();

// Ra's greeting for today (or '' on an ordinary day), in the reader's language when we have it
export const eventGreeting = (lang = document.documentElement.lang || 'en') => {
  const g = window.SEKHEM_EVENT?.greeting; return g ? g[lang] || g.en || '' : '';
};
