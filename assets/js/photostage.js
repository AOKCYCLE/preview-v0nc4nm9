// A real product photo on a 3D studio stage (owner, 2026-11-28: "premium photos and make it 3D"). The case maker's own
// photos, never a render: the picture tilts toward the pointer with a moving highlight, floats gently, stands on a
// reflective floor, and dragging (or the arrow keys) turns it through the maker's real angles of the same case.
// Used by the home page series showcase. Styles: obsidian.css → "Photo stage".
import { t, esc, reduceMotion } from './ui.js?v=a1937222a7';

// a url() inside a custom property resolves against the stylesheet that uses it, so the mask gets a full address
const abs = src => new URL(src, document.baseURI).href;

// reflect: false leaves out the mirror image under the build (owner, 2026-12-02, the Anubis photo on the home stage)
export function stageHTML(photo, { alt = '', reflect = true } = {}) {
  const a = photo.angles?.length ? photo.angles : [photo];
  const ar = (a[0].w && a[0].h ? a[0].w / a[0].h : .8).toFixed(3);
  return `<div class="ps3" data-ps3 tabindex="0" role="img" aria-label="${esc(alt)}${a.length > 1 ? ` — ${t('ps.drag', 'Drag to turn')}` : ''}" style="--ar:${ar}">
    <i class="ps3-glow" aria-hidden="true"></i>
    <div class="ps3-obj" data-ps3-obj>
      ${a.map((x, i) => `<img class="ps3-img${i ? '' : ' on'}" ${i ? 'data-' : ''}src="${esc(x.src)}" alt="" decoding="async" draggable="false">`).join('')}
      <i class="ps3-sheen" aria-hidden="true" style="--m:url('${esc(abs(a[0].src))}')"></i>
      ${reflect ? `<img class="ps3-refl" src="${esc(a[0].src)}" alt="" aria-hidden="true" draggable="false">` : ''}
    </div>
    ${a.length > 1 ? `<div class="ps3-dots" aria-hidden="true">${a.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><span class="ps3-hint" aria-hidden="true">${t('ps.drag', 'Drag to turn')}</span>` : ''}
  </div>`;
}

export function mountStage(el) {
  if (!el || el._ps3) return; el._ps3 = true;
  const obj = el.querySelector('[data-ps3-obj]'), imgs = [...el.querySelectorAll('.ps3-img')], dots = [...el.querySelectorAll('.ps3-dots i')];
  const refl = el.querySelector('.ps3-refl'), sheen = el.querySelector('.ps3-sheen');
  let at = 0, tx = 0, ty = 0, rx = 0, ry = 0, over = false, drag = null, t0 = performance.now();
  const show = i => {
    i = (i + imgs.length) % imgs.length; if (i === at) return;
    const im = imgs[i]; if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; }
    imgs[at].classList.remove('on'); im.classList.add('on'); dots.forEach((d, k) => d.classList.toggle('on', k === i));
    if (refl) refl.src = im.src; sheen.style.setProperty('--m', `url('${abs(im.src)}')`);
    at = i; el.classList.add('turned');
  };
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    over = true; tx = x * 22; ty = -y * 10;
    el.style.setProperty('--mx', `${((x + .5) * 100).toFixed(1)}%`); el.style.setProperty('--my', `${((y + .5) * 100).toFixed(1)}%`);
    if (drag && Math.abs(e.clientX - drag.x) > 56) { show(at + (e.clientX > drag.x ? -1 : 1)); drag.x = e.clientX; }
  });
  el.addEventListener('pointerleave', () => { over = false; drag = null; });
  el.addEventListener('pointerdown', e => { if (imgs.length > 1) { drag = { x: e.clientX }; try { el.setPointerCapture(e.pointerId); } catch {} } });
  el.addEventListener('pointerup', () => { drag = null; });
  el.addEventListener('pointercancel', () => { drag = null; });
  el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && imgs.length > 1) { e.preventDefault(); show(at + d); } });
  if (reduceMotion) return;
  const tick = now => {
    if (!el.isConnected) return;                      // the series switched: this stage was removed
    const k = (now - t0) / 1000, sway = over ? 0 : Math.sin(k * .7) * 6;
    rx += ((over ? ty : Math.sin(k * .5) * 2) - rx) * .08; ry += ((over ? tx : sway) - ry) * .08;
    obj.style.setProperty('--rx', `${rx.toFixed(2)}deg`); obj.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    obj.style.setProperty('--fy', `${(Math.sin(k * 1.3) * 5).toFixed(2)}px`);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
