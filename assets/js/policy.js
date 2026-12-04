// Policy pages (shipping, warranty, returns and the other info pages): one premium layout, illustrated by Ra — the
// GILTRO guide (ka.js) — acting out each step next to an original prop drawn in the house style. Ra's mood changes
// as each scene scrolls into view (and again on hover), so every step feels alive without moving the text.
import { $, $$, t, tr, esc, ICON, reduceMotion } from './ui.js?v=568f46d1bb';
import { kaSVG, trackEyes } from './ka.js?v=568f46d1bb';

// A sentence in English + Arabic with {placeholders} filled after translation (so the English stays one fixed text)
export const F = (en, ar, p = {}) => tr(en, ar).replace(/\{(\w+)\}/g, (_, k) => p[k] ?? '');

// ── Props: line drawings in warm white with a lime accent (viewBox 140 × 110) ─────────────────────────────────────
const W = 'rgba(242,240,234,.85)', D = 'rgba(242,240,234,.3)', FL = '#151A20', F2 = '#1C222A', L = '#B7F34A', K = '#090B0D';
const svg = body => `<svg viewBox="0 0 140 110" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const check = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${L}"/><path d="M${x - r * .42} ${y}l${r * .3} ${r * .32} ${r * .55}-${r * .62}" stroke="${K}" stroke-width="2"/>`;
const PROPS = {
  chat: svg(`<rect x="44" y="30" width="66" height="44" rx="12" fill="${FL}" stroke="${D}" stroke-width="1.4"/>
    <rect x="22" y="14" width="76" height="50" rx="14" fill="${F2}" stroke="${W}" stroke-width="1.6"/><path d="M36 64l-5 13 16-13" fill="${F2}" stroke="${W}" stroke-width="1.6"/>
    <path d="M36 31h48M36 41h34M36 51h22" stroke="${D}" stroke-width="3"/>${check(91, 55, 9)}`),
  clock: svg(`<circle cx="70" cy="55" r="38" fill="${F2}" stroke="${W}" stroke-width="1.6"/><circle cx="70" cy="55" r="30" stroke="${D}" stroke-width="1.2" stroke-dasharray="2 5.2"/>
    <path d="M70 55V33M70 55l13 9" stroke="${W}" stroke-width="2.4"/><circle cx="70" cy="55" r="3.4" fill="${L}"/>
    <path d="M70 17a38 38 0 0 1 36 26" stroke="${L}" stroke-width="3"/><text x="106" y="98" fill="${L}" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" text-anchor="middle">24h</text>`),
  van: svg(`<path d="M8 40h18M2 52h20M10 64h12" stroke="${D}" stroke-width="2.2"/>
    <path d="M30 30h58v46H30z" fill="${F2}" stroke="${W}" stroke-width="1.6"/><path d="M88 44h20l14 16v16H88z" fill="${FL}" stroke="${W}" stroke-width="1.6"/>
    <path d="M94 49h12l8 10H94z" fill="#0E1216" stroke="${D}" stroke-width="1.2"/><path d="M30 64h58" stroke="${L}" stroke-width="2.4"/>
    <circle cx="50" cy="80" r="9" fill="${K}" stroke="${W}" stroke-width="1.6"/><circle cx="50" cy="80" r="3" fill="${D}"/>
    <circle cx="104" cy="80" r="9" fill="${K}" stroke="${W}" stroke-width="1.6"/><circle cx="104" cy="80" r="3" fill="${D}"/>`),
  repair: svg(`<rect x="14" y="30" width="92" height="44" rx="8" fill="${F2}" stroke="${W}" stroke-width="1.6"/><path d="M14 74v10h10" stroke="${W}" stroke-width="1.6"/>
    <circle cx="40" cy="52" r="15" fill="${FL}" stroke="${D}" stroke-width="1.4"/><circle cx="80" cy="52" r="15" fill="${FL}" stroke="${D}" stroke-width="1.4"/>
    <path d="M40 40v24M28 52h24M80 40v24M68 52h24" stroke="${D}" stroke-width="1.2"/><path d="M30 74v5h30v-5" stroke="${L}" stroke-width="2"/>
    <path d="M96 20l20 20-6 6-6-2-26 26-8-8 26-26-2-6z" fill="${FL}" stroke="${W}" stroke-width="1.6"/><path d="M122 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="${L}"/>`),
  box: svg(`<path d="M70 18l44 18v42L70 96 26 78V36z" fill="${F2}" stroke="${W}" stroke-width="1.6"/><path d="M26 36l44 18 44-18M70 54v42" stroke="${W}" stroke-width="1.6"/>
    <path d="M48 27l44 18v14" stroke="${L}" stroke-width="3"/><path d="M36 66l12 5M36 72l8 3.4" stroke="${D}" stroke-width="2"/>${check(108, 26, 11)}`),
  open: svg(`<path d="M26 44l44 18 44-18v40L70 102 26 84z" fill="${F2}" stroke="${W}" stroke-width="1.6"/><path d="M70 62v40" stroke="${W}" stroke-width="1.6"/>
    <path d="M26 44l-12-14 44-14 12 14M114 44l12-14-44-14-12 14" fill="${FL}" stroke="${W}" stroke-width="1.6"/>
    <rect x="52" y="22" width="36" height="26" rx="4" fill="#0E1216" stroke="${L}" stroke-width="1.6" transform="rotate(-8 70 35)"/><path d="M60 34h20M60 40h12" stroke="${D}" stroke-width="2" transform="rotate(-8 70 35)"/>`),
  shield: svg(`<path d="M70 10l40 14v26c0 26-18 44-40 52-22-8-40-26-40-52V24z" fill="${F2}" stroke="${W}" stroke-width="1.6"/>
    <path d="M70 20l30 10v20c0 19-13 33-30 40" stroke="${D}" stroke-width="1.2"/><path d="M54 54l11 11 22-24" stroke="${L}" stroke-width="5"/>`),
  globe: svg(`<circle cx="66" cy="56" r="38" fill="${F2}" stroke="${W}" stroke-width="1.6"/>
    <path d="M28 56h76M66 18c13 11 19 24 19 38s-6 27-19 38M66 18c-13 11-19 24-19 38s6 27 19 38M34 36h64M34 76h64" stroke="${D}" stroke-width="1.2"/>
    <path d="M14 70c22 26 92 22 112-24" stroke="${L}" stroke-width="1.6" stroke-dasharray="3 5"/><path d="M118 34l12 4-6 10-3-6z" fill="${L}"/>`),
  plane: svg(`<path d="M8 86c30 4 62-10 92-46" stroke="${D}" stroke-width="1.6" stroke-dasharray="3 6"/>
    <path d="M60 52l50-26c8-4 16 2 12 9L96 64l2 26-8 4-10-22-16 8-1 11-6 3-4-15-13-9 5-4 11 3 16-8-18-18 8-3z" fill="${F2}" stroke="${W}" stroke-width="1.6"/><path d="M104 34l10-5" stroke="${L}" stroke-width="3"/>`),
  pin: svg(`<path d="M10 84l36-12 44 12 40-12" stroke="${D}" stroke-width="1.4"/><path d="M10 98l36-12 44 12 40-12" stroke="${D}" stroke-width="1.2" stroke-dasharray="2 5"/>
    <path d="M70 84S44 60 44 40a26 26 0 0 1 52 0c0 20-26 44-26 44z" fill="${F2}" stroke="${W}" stroke-width="1.6"/><circle cx="70" cy="40" r="9" fill="${L}"/>`),
  track: svg(`<rect x="44" y="8" width="52" height="94" rx="12" fill="${F2}" stroke="${W}" stroke-width="1.6"/><rect x="50" y="18" width="40" height="70" rx="5" fill="#0E1216"/>
    <path d="M56 78c10-4 4-16 14-20s14-10 8-22" stroke="${L}" stroke-width="2" stroke-dasharray="3 4"/><circle cx="56" cy="78" r="3.4" fill="${W}"/>
    <path d="M78 36s-6-6-6-10a6 6 0 0 1 12 0c0 4-6 10-6 10z" fill="${L}"/><path d="M64 95h12" stroke="${D}" stroke-width="2"/>`),
  refund: svg(`<rect x="22" y="30" width="84" height="54" rx="10" fill="${F2}" stroke="${W}" stroke-width="1.6"/><path d="M22 46h84" stroke="${W}" stroke-width="5"/>
    <path d="M34 66h26M34 74h14" stroke="${D}" stroke-width="2.4"/>
    <circle cx="104" cy="74" r="20" fill="${K}" stroke="${L}" stroke-width="1.8"/><path d="M96 70a9 9 0 0 1 16-2M112 78a9 9 0 0 1-16 2" stroke="${L}" stroke-width="2.2"/><path d="M112 62v6h-6M96 86v-6h6" stroke="${L}" stroke-width="2.2"/>`),
  inspect: svg(`<path d="M50 30l36 14v34L50 92 14 78V44z" fill="${F2}" stroke="${W}" stroke-width="1.6"/><path d="M14 44l36 14 36-14M50 58v34" stroke="${D}" stroke-width="1.4"/>
    <circle cx="88" cy="50" r="22" fill="rgba(183,243,74,.08)" stroke="${W}" stroke-width="2.4"/><path d="M104 66l20 20" stroke="${W}" stroke-width="7"/><path d="M80 50l6 6 10-11" stroke="${L}" stroke-width="2.6"/>`),
  backup: svg(`<rect x="18" y="58" width="80" height="30" rx="8" fill="${F2}" stroke="${W}" stroke-width="1.6"/><circle cx="84" cy="73" r="3" fill="${L}"/><path d="M30 73h30" stroke="${D}" stroke-width="2.4"/>
    <path d="M96 46a16 16 0 0 0-30-8 13 13 0 0 0-2 26h34a10 10 0 0 0-2-18z" fill="${FL}" stroke="${W}" stroke-width="1.6" transform="translate(14 -22)"/>
    <path d="M94 56V30M86 38l8-8 8 8" stroke="${L}" stroke-width="2.4"/>`),
  swap: svg(`<rect x="12" y="30" width="46" height="54" rx="10" fill="${F2}" stroke="${W}" stroke-width="1.6"/><rect x="82" y="26" width="46" height="54" rx="10" fill="${F2}" stroke="${D}" stroke-width="1.6"/>
    <path d="M62 44h18l-6-6M78 66H60l6 6" stroke="${L}" stroke-width="2.6"/><path d="M22 48h26M22 58h16M92 44h26M92 54h16" stroke="${D}" stroke-width="2.2"/>`),
  build: svg(`<rect x="38" y="12" width="56" height="88" rx="8" fill="${F2}" stroke="${W}" stroke-width="1.6"/><rect x="46" y="20" width="40" height="58" rx="4" fill="#0E1216" stroke="${D}" stroke-width="1.2"/>
    <circle cx="66" cy="38" r="10" stroke="${L}" stroke-width="1.6"/><circle cx="66" cy="62" r="10" stroke="${L}" stroke-width="1.6"/><path d="M58 88h16" stroke="${D}" stroke-width="2.4"/>
    <path d="M104 44l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="${L}"/>`),
  customs: svg(`<path d="M34 12h52l18 18v70H34z" fill="${F2}" stroke="${W}" stroke-width="1.6"/><path d="M86 12v18h18" stroke="${W}" stroke-width="1.6"/>
    <path d="M44 40h40M44 50h48M44 60h30" stroke="${D}" stroke-width="2.4"/><circle cx="84" cy="80" r="16" stroke="${L}" stroke-width="2" transform="rotate(-14 84 80)"/><path d="M76 80h16M84 72v16" stroke="${L}" stroke-width="1.6"/>`),
  crack: svg(`<path d="M70 18l44 18v42L70 96 26 78V36z" fill="${F2}" stroke="${W}" stroke-width="1.6"/><path d="M26 36l44 18 44-18M70 54v42" stroke="${W}" stroke-width="1.6"/>
    <path d="M88 48l-6 10 8 6-6 12" stroke="${L}" stroke-width="2.6"/><path d="M116 14l4 10M128 26l-10 2M126 12l-8 8" stroke="${L}" stroke-width="2"/>`),
};

// A scene: prop + Ra. The mood plays when it scrolls into view.
export function scene(prop, mood = 'happy', size = 'md') {
  return `<figure class="pa pa-${size}" data-pa="${esc(mood)}" aria-hidden="true"><span class="pa-glow"></span><span class="pa-prop">${PROPS[prop] || ''}</span><span class="pa-ka">${kaSVG(size === 'lg' ? 104 : 72)}</span></figure>`;
}
export function wakeScenes(root = document) {
  trackEyes();
  const figs = $$('[data-pa]', root);
  const play = f => { const k = $('.ka', f); if (!k) return; k.dataset.mood = 'idle'; requestAnimationFrame(() => { k.dataset.mood = f.dataset.pa; }); };
  if (reduceMotion || !('IntersectionObserver' in window)) { figs.forEach(f => { const k = $('.ka', f); if (k) k.dataset.mood = f.dataset.pa; }); return; }
  // A scene appears as soon as any part of it is on screen. One that was scrolled or jumped past (a table-of-contents
  // click, a fast swipe) appears too, and after a few seconds every scene shows whatever happened.
  const show = f => { if (f.classList.contains('in')) return; f.classList.add('in'); play(f); io.unobserve(f); };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) show(e.target); }), { threshold: 0, rootMargin: '0px 0px -6% 0px' });
  figs.forEach(f => { io.observe(f); f.closest('.pj-step, .pc-card, .pg-hero')?.addEventListener('pointerenter', () => play(f)); });
  setTimeout(() => figs.forEach(f => { if (!f.classList.contains('in')) { f.classList.add('in'); io.unobserve(f); } }), 3500);
}

// ── Page ──────────────────────────────────────────────────────────────────────────────────────────────────────────
// page = { eyebrow, title, lead, art: [prop, mood], sections: [...], cta: { h, p, href, label } }
// section kinds: list · steps · text (+ link) · journey (illustrated steps) · cards (illustrated answers) · note
// (a callout with Ra) · chips · contact (pass `contact` html) · html (anything else, pre-rendered)
export function policyHTML(page, { contact = '' } = {}) {
  const body = s => s.html ? s.html
    : s.contact ? contact
    // legal pages (privacy, terms): paragraphs, a plain bullet list, more paragraphs, then links
    : s.paras || s.items ? `${(s.paras || []).map(x => `<p class="pg-text">${esc(x)}</p>`).join('')}${s.items ? `<ul class="pg-items">${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${(s.after || []).map(x => `<p class="pg-text">${esc(x)}</p>`).join('')}${s.links ? `<p class="pg-links">${s.links.map(([href, label]) => `<a class="link-arrow" href="${esc(href)}">${esc(label)} ${ICON.arrow}</a>`).join('')}</p>` : ''}`
    : s.journey ? `<ol class="pj">${s.journey.map((x, i) => `<li class="pj-step">${scene(x.art[0], x.art[1])}<p class="pj-n">${String(i + 1).padStart(2, '0')}</p><h3>${esc(x.h)}</h3><p>${esc(x.p)}</p></li>`).join('')}</ol>`
    : s.cards ? `<div class="pc">${s.cards.map(x => `<article class="pc-card">${scene(x.art[0], x.art[1], 'sm')}<div><h3>${esc(x.h)}</h3><p>${esc(x.p)}</p></div></article>`).join('')}</div>`
    : s.note ? `<div class="pn">${scene(s.note.art[0], s.note.art[1], 'sm')}<ul class="pg-list">${s.note.list.map(x => `<li>${ICON.check}<span>${esc(x)}</span></li>`).join('')}</ul></div>`
    : s.chips ? `<div class="pg-chips">${s.chips.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>${s.text ? `<p class="pg-text">${esc(s.text)}</p>` : ''}`
    : s.list ? `<ul class="pg-list${s.bad ? ' bad' : ''}">${s.list.map(x => `<li>${s.bad ? ICON.close : ICON.check}<span>${esc(x)}</span></li>`).join('')}</ul>`
    : s.steps ? `<ol class="pg-steps">${s.steps.map((x, i) => `<li><i>${i + 1}</i><span>${esc(x)}</span></li>`).join('')}</ol>`
    : `<p class="pg-text">${esc(s.text)}</p>${s.link ? `<a class="link-arrow" href="${s.link[0]}">${esc(s.link[1])} ${ICON.arrow}</a>` : ''}`;
  const wide = s => s.journey || s.cards || s.wide || s.html;
  return `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('crumb.home', 'Home')}</a><span aria-hidden="true">/</span><span>${esc(page.eyebrow)}</span></nav>
    <header class="page-hero pg-hero${page.art ? ' has-art' : ''}"><div class="pg-hero-copy"><p class="eyebrow">${esc(page.eyebrow)}</p><h1 class="h-1 ink">${page.title}</h1><p class="lead">${esc(page.lead)}</p>
      <nav class="pg-toc" aria-label="${t('pg.toc', 'On this page')}">${page.sections.filter(s => s.h).map(s => `<a href="#${s.id}">${esc(s.h)}</a>`).join('')}</nav></div>
      ${page.art ? scene(page.art[0], page.art[1], 'lg') : ''}</header>
    <div class="pg-grid">${page.sections.map(s => `<section class="pg-sec${wide(s) ? ' wide' : ''}" id="${s.id}">${s.h ? `<h2>${esc(s.h)}</h2>` : ''}${s.sub ? `<p class="pg-sub">${esc(s.sub)}</p>` : ''}${body(s)}</section>`).join('')}</div>
    ${page.cta ? `<div class="pg-cta"><div><h2>${esc(page.cta.h)}</h2><p class="muted">${esc(page.cta.p)}</p></div>
      <div class="pg-cta-btns">${page.cta.links.map(([href, label], i) => `<a class="btn ${i ? 'btn-ghost' : 'btn-gold'}" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}${i ? '' : ` ${ICON.arrow}`}</a>`).join('')}</div></div>` : ''}`;
}
