// Full-screen photo zoom on product pages (owner, 2026-11-29: "make sure all the images is 4k crispy for each
// product"). It opens the largest copy there is of each photo — the maker's original, up to 4K
// (tools/catalog/cutouts.py → media/products/cutout-xl) — first fitted to the screen; a click, a tap or Enter shows it
// at full size and the mouse (or a finger) moves around it. Arrows switch photos, Esc closes.
import * as UI from './ui.js?v=5ac0d30fa3';                 // UI.largestOf (namespace: an older ui.js still loads)
import { tr } from './i18n.js?v=5ac0d30fa3';

export const zoomLabel = name => (name ? tr(`Zoom in: ${name}`, `تكبير: ${name}`)
  : !matchMedia('(any-hover: hover)').matches ? tr('Tap to zoom', 'المس للتكبير') : tr('Click to zoom', 'اضغط للتكبير'));

let ui, img, list = [], at = 0, full = false, fx = .5, fy = .5, back = null, drag = null, token = 0;
// the styles come with this module (the page photo's zoom cursor and hint too), so no page needs another <link>
if (!document.querySelector('link[data-zoom-css]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/zoom.css', import.meta.url).href; l.dataset.zoomCss = ''; document.head.append(l);
}

function build() {
  ui = document.createElement('div');
  ui.className = 'zoom'; ui.hidden = true;
  ui.setAttribute('role', 'dialog'); ui.setAttribute('aria-modal', 'true'); ui.setAttribute('data-lenis-prevent', '');
  ui.innerHTML = `<div class="zoom-stage" data-zstage><img class="zoom-img" alt="" draggable="false" decoding="async" data-zimg></div>
    <button class="zoom-x" type="button" data-zclose aria-label="${tr('Close', 'إغلاق')}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <button class="zoom-nav prev" type="button" data-zstep="-1" aria-label="${tr('Previous photo', 'الصورة السابقة')}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="m15 5-7 7 7 7"/></svg></button>
    <button class="zoom-nav next" type="button" data-zstep="1" aria-label="${tr('Next photo', 'الصورة التالية')}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="m9 5 7 7-7 7"/></svg></button>
    <p class="zoom-bar"><span data-zcount></span><span data-zsize></span><span class="zoom-hint" data-zhint></span></p>`;
  document.body.append(ui);
  img = ui.querySelector('[data-zimg]');
  img.addEventListener('load', () => layout());
  const stage = ui.querySelector('[data-zstage]');
  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, fx, fy, moved: false, touch: e.pointerType !== 'mouse' }; try { stage.setPointerCapture(e.pointerId); } catch { /* a pointer that already ended */ } });
  stage.addEventListener('pointermove', e => {
    if (!full) return;
    if (drag?.touch || (drag && e.buttons)) {                 // drag: the photo follows the finger
      const s = size(); const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
      fx = clamp(drag.fx - dx / Math.max(1, s.w - innerWidth)); fy = clamp(drag.fy - dy / Math.max(1, s.h - innerHeight));
    } else { fx = e.clientX / innerWidth; fy = e.clientY / innerHeight; }   // mouse: look where the pointer is
    layout();
  });
  stage.addEventListener('pointerup', e => {
    const d = drag; drag = null;
    if (d?.moved) return;
    if (canZoom()) { full = !full; if (full) { fx = e.clientX / innerWidth; fy = e.clientY / innerHeight; } layout(); }
  });
  ui.addEventListener('click', e => {
    if (e.target.closest('[data-zclose]')) close();
    const st = e.target.closest('[data-zstep]'); if (st) step(+st.dataset.zstep);
  });
  ui.addEventListener('wheel', e => e.preventDefault(), { passive: false });
  addEventListener('resize', () => !ui.hidden && layout());
  document.addEventListener('keydown', e => {
    if (ui.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step((e.key === 'ArrowRight') === (document.dir !== 'rtl') ? 1 : -1); }
    else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('button')) { e.preventDefault(); if (canZoom()) { full = !full; fx = fy = .5; layout(); } }
    else if (e.key === 'Tab') {                                  // keep the keyboard inside the zoom
      const f = [...ui.querySelectorAll('button')].filter(b => b.offsetParent), i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0]?.focus(); }
    }
  });
}

const clamp = v => Math.min(1, Math.max(0, v));
// fitted: the whole photo on the screen (never blown up past 1.5×); full: one photo pixel per screen pixel, at least
// twice the fitted size
function scales() {
  const W = img.naturalWidth || 1, H = img.naturalHeight || 1, pad = innerWidth < 700 ? 14 : 64;
  const fit = Math.min((innerWidth - pad * 2) / W, (innerHeight - pad * 2 - 56) / H, 1.5);
  return { W, H, fit, big: Math.max(fit * 2, 1 / (devicePixelRatio || 1)) };
}
const canZoom = () => { const s = scales(); return s.big > s.fit * 1.15; };
function size() { const s = scales(), k = full ? s.big : s.fit; return { w: s.W * k, h: s.H * k }; }
function layout() {
  if (!img.naturalWidth) return;
  const { w, h } = size(), vw = innerWidth, vh = innerHeight;
  const x = w <= vw ? (vw - w) / 2 : -(w - vw) * fx, y = h <= vh ? (vh - h) / 2 : -(h - vh) * fy;
  img.style.width = `${w}px`; img.style.height = `${h}px`; img.style.transform = `translate(${x}px, ${y}px)`;
  ui.classList.toggle('full', full); ui.classList.toggle('nozoom', !canZoom());
  ui.querySelector('[data-zsize]').textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
  const touch = !matchMedia('(any-hover: hover)').matches;
  ui.querySelector('[data-zhint]').textContent = !canZoom() ? '' : full ? (touch ? tr('Drag to look around · tap to fit', 'اسحب للتنقل · المس للملاءمة') : tr('Click to fit', 'اضغط للملاءمة'))
    : (touch ? tr('Tap to zoom in', 'المس للتكبير') : tr('Click to zoom in', 'اضغط للتكبير'));
}

function show(i) {
  at = (i + list.length) % list.length; full = false; fx = fy = .5;
  const src = list[at], big = UI.largestOf?.(src) || src, mine = ++token;
  img.src = src; img.alt = ui.getAttribute('aria-label') || '';            // the page copy first: it is already loaded
  if (big !== src) { const pre = new Image(); pre.decoding = 'async'; pre.onload = () => { if (mine === token) img.src = big; }; pre.src = big; }
  ui.querySelector('[data-zcount]').textContent = list.length > 1 ? `${at + 1} / ${list.length}` : '';
  ui.classList.toggle('single', list.length < 2);
}
function step(d) { show(at + d); }

export function openZoom(srcs, i = 0, name = '') {
  if (!srcs?.length) return;
  if (!ui) build();
  list = srcs.slice(); back = document.activeElement;
  ui.setAttribute('aria-label', name ? tr(`${name} — photos`, `${name} — الصور`) : tr('Photos', 'الصور'));
  ui.hidden = false; document.documentElement.classList.add('zoom-open');
  show(i);
  requestAnimationFrame(() => { ui.classList.add('open'); ui.querySelector('[data-zclose]').focus(); });
}
export function close() {
  if (!ui || ui.hidden) return;
  ui.classList.remove('open', 'full'); ui.hidden = true; token++;
  document.documentElement.classList.remove('zoom-open');
  back?.focus?.();
}
