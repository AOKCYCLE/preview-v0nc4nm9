// Ka — SEKHEM's build guide (an original mascot; "ka" is the ancient Egyptian spirit-companion).
// A small obsidian spirit: visor face, lime eyes, a touch of blush, nemes-style side fins, a glowing core, and the
// little sun from the SEKHEM mark floating above its head. Pure SVG + CSS (assets/css/obsidian.css → "Ka").
// Moods (data-mood): idle · talk · think · happy · wow · wave · oops. The eyes follow the pointer.
import { reduceMotion } from './ui.js?v=4344a9220c';

export const KA_NAME = 'Ka';
let uid = 0;

export function kaSVG(size = 56) {
  const i = ++uid;
  return `<svg class="ka" data-mood="idle" viewBox="0 0 120 124" width="${size}" height="${size}" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="ka-s${i}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#3B434D"/><stop offset=".45" stop-color="#181C21"/><stop offset="1" stop-color="#0A0C0E"/></linearGradient>
    <radialGradient id="ka-g${i}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#B7F34A" stop-opacity=".55"/><stop offset="1" stop-color="#B7F34A" stop-opacity="0"/></radialGradient>
    <radialGradient id="ka-w${i}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F2F0EA" stop-opacity=".7"/><stop offset="1" stop-color="#F2F0EA" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse class="ka-shadow" cx="60" cy="118" rx="20" ry="3.4" fill="#000" opacity=".55"/>
  <g class="ka-float">
    <g class="ka-sun"><circle cx="60" cy="11" r="11" fill="url(#ka-w${i})" opacity=".6"/><circle cx="60" cy="11" r="5" fill="#F2F0EA"/></g>
    <g class="ka-body">
      <rect class="ka-arm ka-arm-l" x="32" y="91" width="13" height="6.5" rx="3.25" fill="#1E232A" stroke="rgba(242,240,234,.25)"/>
      <rect class="ka-arm ka-arm-r" x="75" y="91" width="13" height="6.5" rx="3.25" fill="#1E232A" stroke="rgba(242,240,234,.25)"/>
      <rect x="43" y="86" width="34" height="22" rx="11" fill="url(#ka-s${i})" stroke="rgba(242,240,234,.24)"/>
      <circle cx="60" cy="97" r="7" fill="url(#ka-g${i})"/><circle class="ka-core" cx="60" cy="97" r="3.2" fill="#B7F34A"/>
    </g>
    <g class="ka-headg">
      <path d="M25 45 12 53l2 23 12-6Z" fill="#1A1F25" stroke="rgba(242,240,234,.22)" stroke-linejoin="round"/>
      <path d="M95 45l13 8-2 23-12-6Z" fill="#1A1F25" stroke="rgba(242,240,234,.22)" stroke-linejoin="round"/>
      <path d="M15 59l10-4M15 66l10-4M105 59l-10-4M105 66l-10-4" stroke="rgba(183,243,74,.4)" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="22" y="25" width="76" height="61" rx="28" fill="url(#ka-s${i})" stroke="rgba(242,240,234,.3)" stroke-width="1.2"/>
      <path d="M36 33q11-6 24-6" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="3" stroke-linecap="round"/>
      <rect x="31" y="40" width="58" height="35" rx="15.5" fill="#040506" stroke="rgba(183,243,74,.2)"/>
      <g class="ka-look">
        <g class="ka-eye"><rect x="42" y="49.5" width="10" height="15" rx="5" fill="#B7F34A"/><circle cx="45.4" cy="53.6" r="1.7" fill="#F4FFE2"/></g>
        <g class="ka-eye"><rect x="68" y="49.5" width="10" height="15" rx="5" fill="#B7F34A"/><circle cx="71.4" cy="53.6" r="1.7" fill="#F4FFE2"/></g>
        <path class="ka-eye-h" d="M42 59q5-7 10 0M68 59q5-7 10 0" fill="none" stroke="#B7F34A" stroke-width="3.2" stroke-linecap="round"/>
      </g>
      <ellipse class="ka-blush" cx="38.5" cy="67" rx="4.4" ry="2.3" fill="#FF8FA3"/><ellipse class="ka-blush" cx="81.5" cy="67" rx="4.4" ry="2.3" fill="#FF8FA3"/>
      <path class="ka-mouth" d="M55.5 67.5q4.5 3.6 9 0" fill="none" stroke="#B7F34A" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse class="ka-mouth-o" cx="60" cy="68.4" rx="3.2" ry="2.3" fill="#B7F34A"/>
    </g>
    <g class="ka-spark" fill="#F2F0EA"><path d="M104 22l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z"/><path d="M14 30l1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1Z"/></g>
    <g class="ka-dots" fill="#F2F0EA"><circle cx="100" cy="36" r="2.2"/><circle cx="106" cy="29" r="2.8"/><circle cx="113" cy="20" r="3.4"/></g>
  </g>
</svg>`;
}

// Mood on every Ka on the page; transient moods fall back to idle on their own.
let moodTimer;
export function setMood(mood, hold = 0) {
  document.querySelectorAll('.ka').forEach(k => { k.dataset.mood = mood; });
  clearTimeout(moodTimer);
  if (hold) moodTimer = setTimeout(() => document.querySelectorAll('.ka').forEach(k => { k.dataset.mood = 'idle'; }), hold);
}

// The eyes follow the pointer (a few pixels, inside the visor).
let tracking = false;
export function trackEyes() {
  if (tracking || reduceMotion) return; tracking = true;
  let px = 0, py = 0, raf = 0;
  addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      document.querySelectorAll('.ka').forEach(k => {
        const r = k.getBoundingClientRect(); if (!r.width) return;
        const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 260);
        k.style.setProperty('--ex', `${(dx / d * 3.4 * f).toFixed(2)}px`); k.style.setProperty('--ey', `${(dy / d * 2.6 * f).toFixed(2)}px`);
      });
    });
  }, { passive: true });
}
