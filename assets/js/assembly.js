// Hover motion on component cards — real manufacturer photos only (cut out by tools/catalog/cutouts.py):
// the product lifts and turns to its second real angle, then turns back. PCs play their 3D assembly film instead
// (ui.js, media/video/<id>-build-*.mp4).
import { reduceMotion } from './ui.js?v=a1937222a7';
import { CUT } from './catalog.js?v=a1937222a7';

const idOf = card => new URLSearchParams((card.querySelector('a[href*="id="]')?.getAttribute('href') || '').split('?')[1] || '').get('id');

export function attachAssembly(root = document) {
  if (reduceMotion) return;
  root.querySelectorAll('.card:not([data-asm])').forEach(card => {
    const alt = CUT[idOf(card)]?.alt, media = card.querySelector('.card-media');
    if (!alt || !media || media.dataset.video) return;
    card.dataset.asm = 'turn';
    let img = null;
    card.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;   // touch screens keep the still photo
      if (!img) {
        img = Object.assign(document.createElement('img'), { className: 'turn-alt', src: alt.src, alt: '' });
        img.setAttribute('aria-hidden', 'true'); media.querySelector('.media-img')?.append(img);
      }
      requestAnimationFrame(() => requestAnimationFrame(() => media.classList.add('turned')));
    });
    card.addEventListener('pointerleave', () => media.classList.remove('turned'));
  });
}
