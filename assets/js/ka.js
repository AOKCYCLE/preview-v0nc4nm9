// Ra — SEKHEM's guide and mascot, named after the Egyptian sun god (owner, 2026-11-28: "his name is not Ka, make it Ra";
// the files and CSS classes keep their old "ka" names so nothing else has to move). Owner, 2026-11-28: a plush pharaoh in cream
// fur — lapis-and-gold nemes with the cobra, the broad collar with the RA cartouche, gold cuffs, a white linen kilt, holding a
// glass orb with a golden ankh. Premium, a little funny, always helpful, and the same shape everywhere he appears.
//
// kaSVG(size) is what every page puts in its HTML: a container with a flat drawing of Ra (shown for the instant before the 3D
// is ready, or on a device without WebGL). Every Ra on the page is then drawn in real 3D by one shared renderer (ka3d.js).
// Moods (data-mood): idle · talk · think · happy · wow · wave · oops · point · celebrate · sleep · giggle.
// Ra also reacts to the page: something added to the cart → he celebrates; nobody around for a while → he dozes off, and
// wakes up surprised; reach the end of a page → he waves.
import { reduceMotion } from './ui.js?v=22a3eec413';

export const KA_NAME = 'Ra';
let uid = 0;

function flat(i) {
  return `<svg viewBox="0 0 120 128" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="kaf-fur${i}" cx=".42" cy=".35" r=".75"><stop offset="0" stop-color="#F7EEDF"/><stop offset=".7" stop-color="#E6D5BA"/><stop offset="1" stop-color="#CDB894"/></radialGradient>
    <linearGradient id="kaf-gold${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6D98E"/><stop offset=".55" stop-color="#D9A93F"/><stop offset="1" stop-color="#A9782A"/></linearGradient>
    <pattern id="kaf-str${i}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#1D3C93"/><rect y="3.8" width="6" height="2.2" fill="#D9A93F"/></pattern>
    <radialGradient id="kaf-orb${i}" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#D9E8FF" stop-opacity=".85"/><stop offset=".85" stop-color="#F2C9F0" stop-opacity=".7"/><stop offset="1" stop-color="#B9D8FF" stop-opacity=".9"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="123" rx="28" ry="4" fill="#000" opacity=".45"/>
  <g class="ka-f-float">
    <ellipse cx="48" cy="117" rx="9" ry="5" fill="url(#kaf-fur${i})"/><ellipse cx="72" cy="117" rx="9" ry="5" fill="url(#kaf-fur${i})"/>
    <ellipse cx="60" cy="92" rx="28" ry="25" fill="url(#kaf-fur${i})"/>
    <path d="M34 94h52l5 22H29Z" fill="#F3EFE7"/><path d="M30 111h60l1 5H29Z" fill="url(#kaf-gold${i})"/><rect x="33" y="92" width="54" height="3.4" fill="url(#kaf-gold${i})"/>
    <rect x="54" y="95" width="12" height="22" fill="url(#kaf-str${i})" stroke="url(#kaf-gold${i})" stroke-width="1"/>
    <path d="M32 78q28 22 56 0" fill="none" stroke="url(#kaf-gold${i})" stroke-width="3.4"/><path d="M33 81.5q27 20 54 0" fill="none" stroke="#1EB3A6" stroke-width="3"/>
    <path d="M35 85q25 18 50 0" fill="none" stroke="#C24E2C" stroke-width="2.6"/><path d="M37 88q23 15 46 0" fill="none" stroke="url(#kaf-gold${i})" stroke-width="2.4"/>
    <rect x="55" y="82.5" width="10" height="12" rx="4" fill="#16337F" stroke="url(#kaf-gold${i})" stroke-width="1.2"/><circle cx="60" cy="87.2" r="2.4" fill="none" stroke="#F2C760" stroke-width="1"/><circle cx="60" cy="87.2" r=".8" fill="#F2C760"/><path d="M58 91.2h4" stroke="#F2C760" stroke-width=".9"/>
    <circle cx="60" cy="104" r="10.5" fill="url(#kaf-orb${i})"/><circle cx="60" cy="104" r="8.4" fill="#16337F" opacity=".94"/>
    <g fill="none" stroke="#F2C760" stroke-width="1.7" stroke-linecap="round"><ellipse cx="60" cy="100.2" rx="2.3" ry="2.9"/><path d="M55.4 103.9h9.2M60 103.2v7.3"/></g>
    <ellipse cx="56" cy="99" rx="3.2" ry="1.5" fill="#fff" opacity=".4" transform="rotate(-32 56 99)"/>
    <ellipse cx="48" cy="104" rx="6.5" ry="5.5" fill="url(#kaf-fur${i})"/><ellipse cx="72" cy="104" rx="6.5" ry="5.5" fill="url(#kaf-fur${i})"/>
    <g class="ka-f-head">
      <path d="M26 42Q60 6 94 42l6 36q-8 6-16 2L82 56Q60 49 38 56L36 80q-8 4-16-2Z" fill="url(#kaf-str${i})"/>
      <ellipse cx="60" cy="56" rx="25" ry="23" fill="url(#kaf-fur${i})"/>
      <path d="M31 44Q60 8 89 44Q60 33 31 44Z" fill="url(#kaf-str${i})"/><path d="M31 44Q60 31 89 44" fill="none" stroke="url(#kaf-gold${i})" stroke-width="3.2"/>
      <path d="M60 30c-3 0-4 3-3 6l3 3 3-3c1-3 0-6-3-6Z" fill="url(#kaf-gold${i})"/>
      <ellipse cx="60" cy="59" rx="18" ry="15" fill="#F6EEE3"/>
      <ellipse class="ka-f-blush" cx="46" cy="64" rx="4.4" ry="2.6" fill="#FF9AA8" opacity=".5"/><ellipse class="ka-f-blush" cx="74" cy="64" rx="4.4" ry="2.6" fill="#FF9AA8" opacity=".5"/>
      <g class="ka-f-eye"><circle cx="52.5" cy="57.5" r="3.2" fill="#120C0A"/><circle cx="53.4" cy="56.4" r=".9" fill="#fff"/></g>
      <g class="ka-f-eye"><circle cx="67.5" cy="57.5" r="3.2" fill="#120C0A"/><circle cx="68.4" cy="56.4" r=".9" fill="#fff"/></g>
      <path class="ka-f-mouth" d="M56 64.5q4 3.4 8 0" fill="none" stroke="#2A1C16" stroke-width="1.5" stroke-linecap="round"/>
    </g>
  </g>
</svg>`;
}

// The container every page uses; the 3D Ra is drawn into it. size is the default (each place may set its own in CSS).
export function kaSVG(size = 56, { full = false } = {}) {
  return `<span class="ka" data-ka3d data-mood="idle"${full ? ' data-ka-full' : ''} style="--ka-size:${+size || 56}px" aria-hidden="true">${flat(++uid)}</span>`;
}

// ── 3D: every Ra on the page, now and later, is upgraded ──────────────────────────────────────────────────────────
let mod, queued = false;
function upgrade() {
  queued = false;
  const els = [...document.querySelectorAll('.ka[data-ka3d]:not([data-ka-on])')];
  if (!els.length) return;
  els.forEach(el => { el.dataset.kaOn = '1'; });
  (mod ||= import('./ka3d.js?v=22a3eec413')).then(m => els.forEach(el => { try { m.attach(el); } catch (e) { console.warn('Ra 3D unavailable:', e); } }))
    .catch(e => console.warn('Ra 3D unavailable:', e));
}
// a plain timer, not requestAnimationFrame: a page opened in a background tab must still get its Ra when it is shown
const queue = () => { if (!queued) { queued = true; setTimeout(upgrade, 30); } };
if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
  new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true });
  queue();
}

// Mood on every Ra on the page; transient moods fall back to idle on their own.
let moodTimer;
export function setMood(mood, hold = 0) {
  document.querySelectorAll('.ka').forEach(k => { k.dataset.mood = mood; });
  clearTimeout(moodTimer);
  if (hold) moodTimer = setTimeout(() => document.querySelectorAll('.ka').forEach(k => { if (k.dataset.mood === mood) k.dataset.mood = 'idle'; }), hold);
}

// The 3D Ra follows the pointer on his own; the flat drawing just floats and blinks. Kept for the pages that call it.
export function trackEyes() {}

// ── Ra reacts to the page ──────────────────────────────────────────────────────────────────────────────────────────
if (typeof document !== 'undefined' && !reduceMotion) {
  const busy = () => [...document.querySelectorAll('.ka')].some(k => !['idle', 'sleep'].includes(k.dataset.mood));
  document.addEventListener('cart:add', () => setMood('celebrate', 1500));
  document.addEventListener('ka:react', e => setMood(e.detail?.mood || 'happy', e.detail?.hold || 1200));
  // nobody around for a minute: Ra dozes off; the next move wakes him with a start
  let lastSeen = Date.now(), asleep = false;
  const wake = () => {
    lastSeen = Date.now();
    if (asleep) { asleep = false; setMood('wow', 900); }
  };
  ['pointermove', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, wake, { passive: true }));
  setInterval(() => {
    if (!asleep && Date.now() - lastSeen > 60000 && !document.hidden && !busy() && document.querySelector('.ka')) { asleep = true; setMood('sleep'); }
  }, 5000);
  // the end of a long page: a little wave goodbye (once a page)
  let waved = false;
  addEventListener('scroll', () => {
    if (waved || document.documentElement.scrollHeight < innerHeight * 2.5) return;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 40) { waved = true; if (!busy()) setMood('wave', 1600); }
  }, { passive: true });
}
