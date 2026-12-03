// Home page: "Which GILTRO is right for you?" (series comparison), "Find your match" quiz, why-us numbers and
// our partners (the payment cards now live on shipping.html, paycards.js). Everything is computed from the real builds — no invented FPS figures.
import { $, $$, t, tr, esc, L, money, taxNote, animateNumber, mediaHTML, hydrateMedia, refreshPrices, ICON, glyph, reduceMotion, swapMedia } from './ui.js?v=ac1295c2f0';
import { PRODUCTS, SERIES, TIERS, seriesProducts } from './catalog.js?v=ac1295c2f0';
import { SERIES_ORDER } from './lineup.js?v=ac1295c2f0';
import { part, fullName } from './parts.js?v=ac1295c2f0';
import { BRAND, PARTNERS, PARTNER_ICONS } from './config.js?v=ac1295c2f0';
import { ACCENT_HEX } from './art.js?v=ac1295c2f0';
import { toggleXp } from './paycards.js?v=ac1295c2f0';

// Business numbers shown on the page — edit to match your operations.
export const PROMISE = { deliveryDays: '3–7' };   // working days to prepare an order (depends on the build), then transit

const FAMS = PRODUCTS.filter(p => p.family);
const rankOf = chip => { const c = String(chip || ''); return /PRO|Ada/.test(c) ? 7 : /5090/.test(c) ? 6 : /5080|7900 XTX/.test(c) ? 5 : /5070 Ti|9070 XT|7900 XT/.test(c) ? 4 : /5070|9070/.test(c) ? 3 : /5060 Ti|9060/.test(c) ? 2 : 1; };
const short = s => String(s || '').replace(/[®™]/g, '').replace(/\s*\[.*?\]/g, '').replace(/\(F\)/, 'F').replace(/ Desktop Processor.*$/, '').replace(/^(NVIDIA|AMD|Intel)\s+/, '').replace(/\s+/g, ' ').trim();
const bestRange = (lo, hi) => { const a = bestFor(lo), b = bestFor(hi); return a === b ? a : `${a.split(' ')[0]} → ${b}`; };
const variants = fam => fam.family.variants.map(v => ({ fam, v, gpu: part('gpu', v.build.gpu), cpu: part('cpu', v.build.cpu), ram: part('ram', v.build.ram), ssd: part('storage', v.build.storage) }))
  .map(x => ({ ...x, rank: rankOf(x.gpu?.chip || x.gpu?.name), cores: x.cpu?.cores || 0 }));
const bestFor = r => (r >= 5 ? '4K gaming + creation' : r >= 3 ? '1440p gaming + streaming' : '1080p gaming');
const range = arr => { const u = [...new Set(arr.filter(Boolean))]; return u.length > 2 ? `${u[0]} – ${u.at(-1)}` : u.join(' or '); };

// ── Build & reprice (the "Choose your deity" panel, gaming-pcs.js) ───────────────────
// "Which GILTRO is right for you?" and "Change a part. Watch it reprice." live inside the four-gods panel now (owner,
// 2026-12-02: "leave the 4 builds as they are … merge which GILTRO is right for you into the 4 gods"). Each series is
// a set of real variants; picking a model, graphics, processor, memory, storage or colour snaps to the nearest real
// GILTRO variant, its parts and exact price follow (not a sum of loose parts), and Customise opens that very variant.
const PC_DOT = { black: ['#2b2b30', '#0b0b0d'], white: ['#f4f2ee', '#c9c6bf'] };
const colourWord = c => (c === 'white' ? t('pdp.white', 'White') : t('pdp.black', 'Black'));
let COLS = [];
// The four series' own build photos on the stage. `model` / `tier` / `color` say which variant each photo is: the
// panel opens on that build, and shows the photo while that model in that colour is chosen. Anubis III Max and Osiris
// Apex are the owner's own builds; Amun a black Lian Li build, Bastet a white dual-chamber one. `refl: false`: no mirror
// image under the build (owner, 2026-12-02: the reflection under the Anubis build "not nice").
export const SERIES_PHOTO = {
  anubis: { src: 'assets/img/home/pan-anubis.webp', w: 855, h: 1091, model: 'anubis-3', tier: 'plus', color: 'black', refl: false },
  osiris: { src: 'assets/img/home/pan-osiris.webp', w: 848, h: 1089, model: 'osiris-1', tier: 'pro', color: 'black' },
  // Horus: the owner's HYTE Y70 photo (2026-12-02), cut out like the others
  horus: { src: 'assets/img/home/pan-horus.webp', w: 1200, h: 1206, model: 'horus-1', tier: 'max', color: 'black', refl: false },
  amun: { src: 'assets/img/home/pan-amun.webp', w: 486, h: 608, model: 'amun-classic-2', color: 'black' },
  bastet: { src: 'assets/img/home/pan-bastet.webp', w: 1392, h: 1599, model: 'bastet-3', tier: 'ultra', color: 'white' },
};
// a range reads "RTX 5060 → RTX 5080", "16 GB or 32 GB": the joining words in a quieter tone
const cmpVal = v => esc(v).replace(/ (–|→) /g, ' <i class="cmp-sep">→</i> ').replace(/ or /g, ` <i class="cmp-sep">${esc(tr('or', 'أو'))}</i> `);
const tierWord = v => (v.tier === 'std' ? '' : TIERS[v.tier] || '');
// the choices a series offers; a row with a single option is not shown
const DIMS = [
  ['model', () => tr('Model', 'الطراز'), x => x.fam.name],
  ['gpu', () => t('ct.gpu', 'Graphics'), x => x.gpu?.chip || ''],
  ['cpu', () => t('ct.cpu', 'Processor'), x => short(x.cpu?.name).replace(/^Core Ultra/, 'Ultra')],
  ['ram', () => t('ct.ram', 'Memory'), x => (x.ram?.capacity ? `${x.ram.capacity} GB` : '')],
  ['ssd', () => t('cmp.ssd', 'Storage'), x => (x.ssd?.capacity ? `${x.ssd.capacity} TB` : '')],
  ['color', () => tr('Colour', 'اللون'), x => x.v.color],
];
const dimOf = d => DIMS.find(x => x[0] === d)[2];
const optionsOf = (c, d) => { const f = dimOf(d), low = new Map();
  c.all.forEach(x => { const k = f(x); if (k && (!low.has(k) || x.v.price < low.get(k))) low.set(k, x.v.price); });
  return [...low.keys()].sort((a, b) => low.get(a) - low.get(b)); };
// the nearest real variant with this choice: as few other changes as possible (the colour counts most), then the
// closest price
function snap(c, d, val) {
  const f = dimOf(d), cand = c.all.filter(x => f(x) === val);
  const cost = x => DIMS.reduce((s, [k, , g]) => s + (k !== d && g(x) !== g(c.cur) ? (k === 'color' ? 4 : k === 'model' ? 2 : 1) : 0), 0);
  return cand.sort((a, b) => cost(a) - cost(b) || Math.abs(a.v.price - c.cur.v.price) - Math.abs(b.v.price - c.cur.v.price))[0] || c.cur;
}
// what is inside besides the choices above
const INSIDE = [['cooling', () => tr('Cooling', 'التبريد')], ['mobo', () => tr('Motherboard', 'اللوحة الأم')],
  ['psu', () => tr('Power supply', 'مزود الطاقة')], ['case', () => tr('Case', 'الهيكل')]];
const partName = p => { if (!p) return '';
  const n = short(String(p.name || '').split(',')[0]).replace(/ (Graphics Card|Internal SSD|Desktop Memory)$/i, '');
  const b = p.brand === 'house' ? BRAND.name : p.brand || '';
  return b && !n.toLowerCase().startsWith(b.toLowerCase()) ? `${b} ${n}` : n; };
// a single-build model (no tiers) as one variant
const asVariant = p => { const v = { tier: p.tier || 'std', color: p.color || 'black', price: p.price, build: p.build || {}, photo: p.photo, media: p.media, single: true };
  const x = { fam: p, v, gpu: part('gpu', v.build.gpu), cpu: part('cpu', v.build.cpu), ram: part('ram', v.build.ram), ssd: part('storage', v.build.storage) };
  return { ...x, rank: rankOf(x.gpu?.chip || x.gpu?.name), cores: x.cpu?.cores || 0 }; };

function seriesCols() {
  return SERIES_ORDER.map(k => {   // cheapest first (lineup.js price bands, 2026-12-02)
    const all = seriesProducts(k).filter(p => p.price != null && (p.family || p.build))
      .flatMap(p => (p.family ? variants(p) : [asVariant(p)])).sort((a, b) => a.v.price - b.v.price);
    if (!all.length) return null;
    const top = all.at(-1), low = all[0], S = SERIES[k], o = SERIES_PHOTO[k] || {};
    const cur = all.find(x => x.fam.id === o.model && (!o.tier || x.v.tier === o.tier) && x.v.color === o.color)
      || all.find(x => x.fam.id === o.model) || top;
    return { k, S, low, top, all, cur, best: bestRange(Math.min(...all.map(x => x.rank)), Math.max(...all.map(x => x.rank))) };
  }).filter(Boolean);
}
export const seriesBuild = k => (COLS.length ? COLS : (COLS = seriesCols())).find(c => c.k === k);
const isShowcase = c => { const o = SERIES_PHOTO[c.k]; return !!o && c.cur.fam.id === o.model && c.cur.v.color === o.color; };
// the stage picture of the chosen build: the series photo for its own build, else that build's maker photo (or render)
export const buildPhoto = c => (isShowcase(c) ? { kind: 'img', cut: true, ...SERIES_PHOTO[c.k] } : c.cur.v.photo || c.cur.fam.photo || null);
export const buildMedia = c => c.cur.v.media || c.cur.fam.media;
export const buildLink = c => { const x = c.cur;
  return x.v.single ? `configure.html?preset=${x.fam.id}` : `configure.html?preset=${x.fam.id}&tier=${x.v.tier}&color=${x.v.color}${isShowcase(c) ? '&view=photo' : ''}`; };
// a choice: snap to the nearest variant; returns the build before (or null when nothing changed)
export function snapBuild(c, d, val) { const before = c.cur, next = snap(c, d, val); if (next === before) return null; c.cur = next; return before; }
// the choices, what else is inside, and the exact price
export function buildHTML(c, before = null) {
  const x = c.cur, v = x.v, build = v.build || {}, prev = before?.v.build || {};
  // every choice is a tile of a compact spec console (owner, 2026-12-02: "minimise this, more oriented, without
  // removing, more futuristic"): the current value between arrows that step through the options, a counter, and a
  // lit segment bar in price order where every option is one click away. A choice the series does not vary stays as
  // a fixed tile, so every series shows the same six.
  const rows = DIMS.map(([d, label]) => [d, label(), optionsOf(c, d)]).filter(r => r[2].length);
  const cur = d => dimOf(d)(x);
  const word = (d, o) => (d === 'color' ? colourWord(o) : o);
  const dot = o => `--c1:${PC_DOT[o]?.[0] || '#888'};--c2:${PC_DOT[o]?.[1] || '#444'}`;
  const tile = ([d, label, opts]) => {
    const n = opts.length, i = Math.max(0, opts.indexOf(cur(d))), fixed = n < 2, moved = !!before && dimOf(d)(before) !== cur(d);
    const step = s => opts[(i + s + n) % n];
    const arrow = (s, name) => `<button type="button" class="gbt-arr" data-dir="${s}" data-cb-k="${d}" data-cb-v="${esc(step(s))}" aria-label="${esc(name)} ${esc(label)}: ${esc(word(d, step(s)))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>`;
    return `<div class="gbt${fixed ? ' fixed' : ''}${moved ? ' chg' : ''}" data-gbt="${d}">
        <div class="gbt-top"><span class="gbt-label">${esc(label)}</span><span class="gbt-n">${String(i + 1).padStart(2, '0')}<i>/</i>${String(n).padStart(2, '0')}</span></div>
        <div class="gbt-val">${fixed ? '' : arrow(-1, tr('Previous', 'السابق'))}<b title="${esc(word(d, cur(d)))}">${d === 'color' ? `<span class="cb-dot" style="${dot(cur(d))}"></span>` : ''}<span>${esc(word(d, cur(d)))}</span></b>${fixed ? '' : arrow(1, tr('Next', 'التالي'))}</div>
        <div class="gbt-bar" role="group" aria-label="${esc(label)}">${opts.map((o, j) => `<button type="button" class="gbt-seg${j < i ? ' lit' : ''}${j === i ? ' on' : ''}" data-cb-k="${d}" data-cb-v="${esc(o)}" aria-pressed="${j === i}" title="${esc(word(d, o))}" aria-label="${esc(label)}: ${esc(word(d, o))}"${d === 'color' ? ` style="${dot(o)}"` : ''}${fixed ? ' tabindex="-1"' : ''}></button>`).join('')}</div>
      </div>`;
  };
  const href = x.v.single ? `product.html?id=${x.fam.id}` : `product.html?id=${x.fam.id}&tier=${v.tier}&color=${v.color}`;
  return `<p class="gb-best"><small>${esc(t('cmp.best', 'Best for'))}</small><span>${cmpVal(c.best)}</span></p>
    <div class="gb-console">${rows.map(tile).join('')}</div>
    ${rows.every(r => r[2].length < 2) ? `<p class="cb-one">${esc(tr('One build, perfected: every part is chosen for you.', 'تجميعة واحدة مُتقنة: اخترنا لك كل قطعة.'))}</p>` : ''}
    <div class="gb-sum">
      <p class="gb-model"><b>${esc(x.fam.name)}</b>${tierWord(v) ? `<em>${esc(tierWord(v))}</em>` : ''}<span>${esc(colourWord(v.color))}</span>
        <a href="${href}">${t('tc.details', 'Details')} ${ICON.arrow}</a></p>
      <ul class="gb-inside">${INSIDE.filter(([k]) => build[k]).map(([k, label]) => `<li class="${before && prev[k] !== build[k] ? 'chg' : ''}"><small>${esc(label())}</small><span>${esc(partName(part(k, build[k])))}</span></li>`).join('')}</ul>
    </div>
    <div class="pan-price"><span class="muted">${esc(tr('Your build', 'تجميعتك'))}</span><strong data-pan-total data-price="${v.price}">${money(before ? before.v.price : v.price)}</strong><small data-tax-note>${esc(taxNote())}</small>
      ${before && before.v.price !== v.price ? `<em class="cb-delta ${v.price > before.v.price ? 'up' : 'down'}">${v.price > before.v.price ? '+' : '−'} ${money(Math.abs(v.price - before.v.price))}</em>` : ''}</div>`;
}

// ── Find your match ───────────────────────────────────────────────────────
const Q = { screen: '1440p', use: 'competitive', color: 'black' };
const NEED = { '1080p': 2, '1440p': 4, '4k': 5 };
function match() {
  const need = NEED[Q.screen] + (Q.use === 'open' && Q.screen !== '1080p' ? 0 : 0), cores = Q.use === 'create' ? 8 : 0;
  const pool = FAMS.flatMap(variants).filter(x => x.v.color === Q.color);
  const ok = pool.filter(x => x.rank >= need && x.cores >= cores).sort((a, b) => a.v.price - b.v.price);
  return ok[0] || pool.sort((a, b) => b.rank - a.rank)[0];
}
function quizHTML() {
  const opt = (k, v, label, sub = '') => `<button class="qz-opt" aria-pressed="${Q[k] === v}" data-q="${k}:${v}">${label}${sub ? `<small>${sub}</small>` : ''}</button>`;
  return `<div class="qz"><div class="qz-qs">
      <div class="qz-q"><span class="qz-n">1</span><b class="qz-h">${t('qz.screen', 'What screen do you play on?')}</b><div class="qz-row">${opt('screen', '1080p', '1080p')}${opt('screen', '1440p', '1440p')}${opt('screen', '4k', '4K')}</div></div>
      <div class="qz-q"><span class="qz-n">2</span><b class="qz-h">${t('qz.use', 'What do you mostly do?')}</b><div class="qz-row">${opt('use', 'competitive', t('qz.comp', 'Competitive games'), 'CS2, Valorant, Warzone')}${opt('use', 'open', t('qz.open', 'Big open worlds'), 'GTA, Forza, Cyberpunk')}${opt('use', 'create', t('qz.create', 'Streaming or creating'), 'OBS, editing, 3D')}</div></div>
      <div class="qz-q"><span class="qz-n">3</span><b class="qz-h">${t('qz.color', 'Dark or light?')}</b><div class="qz-row">${opt('color', 'black', `<span class="qz-sw" style="--c1:#2b2b30;--c2:#0b0b0d"></span>${t('pdp.black', 'Black')}`)}${opt('color', 'white', `<span class="qz-sw" style="--c1:#f4f2ee;--c2:#c9c6bf"></span>${t('pdp.white', 'White')}`)}</div></div>
    </div><div class="qz-result" data-qz-result aria-live="polite"></div></div>`;
}
function renderMatch() {
  const m = match(), box = $('[data-qz-result]'); if (!m || !box) return;
  const S = SERIES[m.fam.series], tier = m.v.tier === 'std' ? '' : ` ${TIERS[m.v.tier]}`;
  box.style.setProperty('--ca', ACCENT_HEX[S.accent]);
  box.innerHTML = `<div class="qz-top"><p class="eyebrow">${t('qz.yours', 'Your match')}</p><span class="qz-glyph">${glyph(S.glyph, { size: 18 })}</span></div>
    <h3>${esc(m.fam.name)}${esc(tier)}</h3>
    <p class="qz-for">${esc(bestFor(m.rank))}</p>
    <div class="qz-media">${mediaHTML(m.v.photo || m.v.media, { size: 620, alt: m.fam.name })}</div>
    <ul class="qz-specs">${[[t('ct.gpu', 'Graphics'), m.gpu?.chip], [t('ct.cpu', 'Processor'), short(m.cpu?.name)], [t('ct.ram', 'Memory'), m.ram?.capacity && `${m.ram.capacity} GB`]].filter(x => x[1]).map(([k, v]) => `<li><small>${k}</small><b>${esc(v)}</b></li>`).join('')}</ul>
    <div class="qz-buy"><p class="qz-price"><small>${t('pan.from', 'From')}</small> <b data-price="${m.v.price}">${money(m.v.price)}</b></p>
      <a class="cmp-btn" style="--ca:${ACCENT_HEX[S.accent]}" href="configure.html?preset=${m.fam.id}&tier=${m.v.tier}&color=${m.v.color}">${t('qz.cfg', 'Configure {name}', { name: esc(m.fam.name + tier) })} ${ICON.arrow}</a></div>
    <a class="qz-more" href="product.html?id=${m.fam.id}&tier=${m.v.tier}&color=${m.v.color}">${t('tc.details', 'Details')} ${ICON.arrow}</a>`;
  if (!reduceMotion) { box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop'); }
  hydrateMedia(box); refreshPrices(box);
}

// ── Partners ──────────────────────────────────────────────────────────────
// The payment cards moved to the Shipping & delivery page's "Ways to pay" (owner, 2026-12-02): paycards.js.

// "Our partners" — once on the home page, where the "Why GILTRO" numbers used to be (owner, 2026-11-27: those four facts
// already live in How it works, the service centre, shipping and its Ways to pay). Brands: config.js PARTNERS.
function partnersHTML() {
  const src = p => p.src || `${PARTNER_ICONS}${p.icon}.svg`;
  // HYPERPC's way, quieter (owner, 2026-11-29: "Make My Partner same way as Hyper PC dun Make it like advertising make it
  // Luxury more minamilist"): a still heading and one even grid of tiles, each the maker's mark in white — no ticker.
  if (!document.querySelector('link[data-ptx-css]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/partners.css', import.meta.url).href; l.dataset.ptxCss = ''; document.head.append(l);
  }
  return `<section class="ptx" aria-labelledby="ptx-h"><h2 class="ptx-h" id="ptx-h">${t('pt.eyebrow', 'Our partners')}</h2>
    <ul class="ptx-grid" role="list">${PARTNERS.map((p, i) => `<li class="ptx-tile" style="--i:${i}" title="${esc(p.name)}">
      <img src="${esc(src(p))}" alt="${esc(p.name)}" loading="lazy" decoding="async" class="${p.src ? '' : 'ptx-mono'}${p.wide ? ' ptx-wide' : ''}"></li>`).join('')}</ul></section>`;
}


export function mountFinder() {
  // "Which GILTRO is right for you?" lives in the "Choose your deity" panel now (gaming-pcs.js, owner 2026-12-02/03); this
  // section keeps our partners. The quiz, why-us numbers and payment cards left the home page earlier.
  const box = $('[data-finder-2]') || $('[data-finder]'); if (!box) return;
  box.innerHTML = `<div class="container">${partnersHTML()}</div>`;
  hydrateMedia(box); refreshPrices(box);
  renderMatch();
  box.addEventListener('click', e => {
    const jump = e.target.closest('[data-open-pay]');
    if (jump) { e.preventDefault(); const c = $(`#pay-${jump.dataset.openPay}`); if (!c) return; toggleXp(c, true);
      c.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); return; }
    const x = e.target.closest('.xp-top'); if (x) return toggleXp(x.closest('[data-xp]'));
    const b = e.target.closest('[data-q]'); if (!b) return;
    const [k, v] = b.dataset.q.split(':'); Q[k] = v;
    $$(`[data-q^="${k}:"]`, box).forEach(y => y.setAttribute('aria-pressed', y === b)); renderMatch();
  });
}
