// Home page › "Customise your gaming setup" (owner, 2026-11-29: "this exact game card i want it on my website … the
// image on the cards i will add later"). Four category cards whose pictures rise out of the top edge of the card, with
// a short line, a description and a "View …" link at the foot.
//
// Pictures: until the owner's own artwork arrives, each card fans out three real product cut-outs from the shop
// (media/products/cutout, back → front). To use the owner's picture instead, give the card
// `art: 'media/home/<file>.webp'` (a transparent PNG/WebP about 900 × 520 px works best); it replaces the cut-outs.
import { t } from './i18n.js?v=e3ae331418';

const CUT = 'media/products/cutout/';
const CARDS = [
  {
    cat: 'keyboards', glow: '#b06bff', fan: 'cascade',
    title: () => t('su.kb', 'Keyboards'), sub: () => t('su.kb.sub', 'Feel every keystroke'),
    text: () => t('su.kb.text', 'Mechanical boards from ASUS ROG, HyperX, MSI and Alienware, in full-size, TKL and compact layouts with per-key RGB lighting.'),
    cta: () => t('su.kb.cta', 'View keyboards'),
    stack: ['CMP-FORGE-GK600-TKL-WIRELESS-SKY-1.webp', 'CMP-90MP044F-BKUA30-1.webp', 'CMP-56R64AA-1.webp'],
  },
  {
    cat: 'cases', glow: '#4fd2ff', fan: 'row',
    title: () => t('su.case', 'PC cases'), sub: () => t('su.case.sub', 'Put your build on display'),
    text: () => t('su.case.text', 'Panoramic glass, dual-chamber and airflow towers from ASUS, MSI, Lian Li, NZXT, be quiet! and more, in black or white.'),
    cta: () => t('su.case.cta', 'View cases'),
    stack: ['CMP-BGW86-1.webp', 'CMP-90DC00S3-B19000-1.webp', 'CMP-BGW85-1.webp'],
  },
  {
    cat: 'mice', glow: '#ff4d5e', fan: 'row',
    title: () => t('su.mouse', 'Mice'), sub: () => t('su.mouse.sub', 'Aim with precision'),
    text: () => t('su.mouse.text', 'Lightweight wired and wireless gaming mice from HyperX, ASUS ROG, ZOWIE and Alienware, shaped for every grip.'),
    cta: () => t('su.mouse.cta', 'View mice'),
    stack: ['CMP-90MP04A0-BMUA10-1.webp', 'CMP-90MP0490-BMUA20-1.webp', 'CMP-A2PB3AA-m1.webp'],
  },
  {
    cat: 'headsets', glow: '#ffb347', fan: 'row',
    title: () => t('su.head', 'Headsets'), sub: () => t('su.head.sub', 'Hear every footstep'),
    text: () => t('su.head.text', 'Wired and wireless gaming headsets with clear microphones from Turtle Beach, ASUS ROG, HyperX and Alienware.'),
    cta: () => t('su.head.cta', 'View headsets'),
    stack: ['CMP-90YH02Y1-B5UA00-1.webp', 'CMP-AW720H-W-DEAM-1.webp', 'CMP-90YH02K0-B2UA00-1.webp'],
  },
];

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const img = (src, cls) => `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" decoding="async">`;
const art = c => (c.art
  ? `<div class="su-art su-art--own" aria-hidden="true">${img(c.art, 'su-pic')}</div>`
  : `<div class="su-art su-art--${c.fan}" aria-hidden="true">${c.stack.map((f, i) => img(CUT + f, `su-pic su-pic-${i + 1}`)).join('')}</div>`);

function render(root) {
  root.innerHTML = `<div class="container">
    <header class="su-head">
      <p class="eyebrow">${esc(t('su.eyebrow', 'Complete the setup'))}</p>
      <h2 class="h-2 ink">${esc(t('su.title', 'Customise your gaming setup'))}</h2>
    </header>
    <div class="su-grid">${CARDS.map(c => `
      <a class="su-card" href="shop.html?cat=${c.cat}" style="--su-glow:${c.glow}">
        ${art(c)}
        <div class="su-body">
          <h3 class="su-title">${esc(c.title())}</h3>
          <p class="su-sub">${esc(c.sub())}</p>
          <p class="su-text">${esc(c.text())}</p>
        </div>
        <span class="su-cta">${esc(c.cta())}<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </a>`).join('')}
    </div>
  </div>`;
  // the cards rise into place the first time they scroll into view
  const cards = [...root.querySelectorAll('.su-card')];
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('su-anim');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('su-in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  cards.forEach((c, i) => { c.style.setProperty('--su-i', i); io.observe(c); });
}

const root = document.querySelector('[data-setup]');
if (root) render(root);
