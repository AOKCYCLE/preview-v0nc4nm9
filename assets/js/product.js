import { initPage, initReveals, filmHTML, $, $$, t, L, esc, money, taxNote, market, mediaHTML, hydrateMedia, productCard, refreshPrices, addProduct, cart, flyToCart, toast, ICON, glyph, stockLabel, animateNumber, isAr } from './ui.js';
import { PRODUCTS, byId, cat, GROUPS, SERIES, TIERS, variantOf } from './catalog.js';
import { part } from './parts.js';
import { WARRANTY_YEARS, BRAND } from './config.js';
import { ACCENT_HEX } from './art.js';

initPage();
const q = new URLSearchParams(location.search);
const p = byId(q.get('id')) || byId('osiris-3');
const fam = p.family, c = cat(p.cat), s = SERIES[p.series];
let tier = fam ? (fam.tiers.includes(q.get('tier')) ? q.get('tier') : p.tier) : null;
let fcolor = fam ? (fam.colors.includes(q.get('color')) ? q.get('color') : p.color) : null;
let color = p.colors?.[0], storage = p.storage?.[0];
let variant = fam ? variantOf(fam, tier, fcolor) : (p.variants?.[0] || null);
const price = () => variant?.price ?? p.price;
const isPC = p.media.kind === 'pc';
const curMedia = () => (fam ? variant.media : p.media);
const curFilm = () => (fam ? p.video?.colors?.[fcolor] : p.video);
const accent = ACCENT_HEX[p.media?.accent] || p.media?.c1 || ACCENT_HEX.gold;
const COLOR = { black: [t('pdp.black', 'Black'), '#2b2b30', '#0b0b0d'], white: [t('pdp.white', 'White'), '#f4f2ee', '#c9c6bf'] };
const tierName = tk => (tk === 'std' ? '' : TIERS[tk]);
document.title = `${p.name} — ${BRAND.name}`;

$('[data-crumbs]').innerHTML = [`<a href="index.html">${t('crumb.home', 'Home')}</a>`, `<a href="shop.html?cat=${c.group}">${esc(L(GROUPS[c.group]))}</a>`,
  `<a href="shop.html?cat=${c.id}">${esc(L(c))}</a>`, `<span>${esc(p.name)}</span>`].join('<span aria-hidden="true">/</span>');

// ── Gallery ─────────────────────────────────────────────────────────────────
const views = () => isPC ? [...(curFilm() ? [['film', t('pdp.film', '360° film')]] : []), ['34', t('pdp.v34', 'Three-quarter')], ['front', t('pdp.front', 'Front')], ['side', t('pdp.side', 'Side')], ['3d', t('pdp.live', 'Live 3D')]]
  : p.colors?.length > 1 ? p.colors.map((cl, i) => [String(i), cl.n]) : [];
const viewMedia = v => (isPC ? { ...curMedia(), angle: v } : p.colors ? { ...p.media, c1: p.colors[+v || 0].c1, c2: p.colors[+v || 0].c2 } : p.media);
const viewHTML = (v, size = 1100) => (v === 'film' ? filmHTML({ name: p.name, video: curFilm() }) : mediaHTML(viewMedia(v), { size, alt: p.name }));
const thumbHTML = v => v === 'film' ? `<img src="${curFilm().poster}" alt=""><span class="g-play">▶</span>`
  : v === '3d' ? `<span style="display:grid;place-items:center;height:100%;font:600 13px var(--font-display);color:var(--gold)">360°</span>` : viewHTML(v, 220);
let live = null, curView = null;
function renderGallery(v = views()[0]?.[0] ?? 'main') {
  const V = views();
  $('[data-gallery]').innerHTML = `<div class="g-main" style="--ca:${accent}" data-gmain></div>
    ${V.length > 1 ? `<div class="g-thumbs">${V.map(([k, label]) => `<button aria-pressed="false" data-view="${k}" aria-label="${esc(label)}" title="${esc(label)}">${thumbHTML(k)}</button>`).join('')}</div>` : ''}`;
  setView(v); hydrateMedia($('[data-gallery]'));
}
function setView(v) {
  curView = v;
  $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
  const main = $('[data-gmain]'); live?.dispose(); live = null;
  if (v === '3d') {
    main.innerHTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:pan-y"></canvas><span class="g-hint">${t('cfg.drag', 'Drag to rotate')}</span>`;
    const m = curMedia();
    import('./pc3d.js').then(mod => mod.createStage($('canvas', main), { mode: 'config', accent: m.accent, glyph: m.glyph, finish: m.finish, config: m, bg: 0x0b0b0e })).then(st => (live = st));
  } else { main.innerHTML = viewHTML(v); hydrateMedia(main); }
}

// ── Buy panel ───────────────────────────────────────────────────────────────
const KEY = ['Graphics', 'Processor', 'Memory', 'Storage', 'Chassis', 'Cooling'];
const short = v => String(v).replace(/\s*\[.*?\]/g, '');
const warranty = (fam || p.build) ? t('pdp.warrantyPC', '{n}-year parts & labour warranty', { n: WARRANTY_YEARS }) : p.warranty === 'Manufacturer warranty' ? t('pdp.warrantyMfr', 'Manufacturer warranty, serviced in Dubai') : esc(p.warranty);
const famBlock = () => !fam ? '' : `
  ${fam.tiers.length > 1 ? `<div class="opt-group"><span>${t('pdp.tier', 'Tier')}</span><div class="tiers" role="radiogroup" data-tiers></div></div>` : ''}
  ${fam.colors.length > 1 ? `<div class="opt-group"><span>${t('pdp.color', 'Colour')}: <b data-color-name></b></span><div class="swatches">${fam.colors.map(k => `<button class="swatch" style="--c1:${COLOR[k][1]};--c2:${COLOR[k][2]}" data-fcolor="${k}" aria-label="${COLOR[k][0]}"></button>`).join('')}</div></div>` : ''}
  <dl class="keyspecs" data-keyspecs></dl>`;
$('[data-pdp]').innerHTML = `
  <div class="gallery" data-gallery></div>
  <div class="buy">
    <p class="eyebrow">${s ? `${glyph(s.glyph, { size: 16 })}${esc(L(s, 'name'))} · ${esc(L(s, 'epithet'))}` : esc(p.brand)}</p>
    <h1>${esc(p.name)} <span class="tier-name" data-tier-name></span></h1>
    <div class="buy-meta"><span>SKU <b data-sku>${esc(variant?.sku || p.sku)}</b></span><span class="stock stock-${p.stock}">${stockLabel(p.stock)}</span>${p.limited ? `<span>${t('pdp.limited', 'Limited to {n} pieces', { n: p.limited })}</span>` : ''}</div>
    ${fam ? '' : `<p class="lead">${esc(p.short)}</p>`}
    ${famBlock()}
    ${p.colors && !fam ? `<div class="opt-group"><span>${t('pdp.color', 'Colour')}: <b data-color-name>${esc(color.n)}</b></span><div class="swatches">${p.colors.map((cl, i) => `<button class="swatch" style="--c1:${cl.c1};--c2:${cl.c2}" data-color="${i}" aria-pressed="${i === 0}" aria-label="${esc(cl.n)}"></button>`).join('')}</div></div>
      <div class="opt-group"><span>${t('pdp.storage', 'Storage')}</span><div class="chips">${p.storage.map((st, i) => `<button class="chip${i === 0 ? ' on' : ''}" data-storage="${i}">${esc(st.s)}</button>`).join('')}</div></div>` : ''}
    <div class="buy-price">
      <div>${p.price == null ? `<strong>${t('price.quote', 'Price on request')}</strong>` : `<strong data-buy-price></strong>${p.was ? `<s data-price="${p.was}">${money(p.was)}</s>` : ''}`}</div>
      ${p.price == null ? '' : `<small class="muted" data-tax-note>${taxNote()}</small><p class="tabby" data-tabby hidden></p>`}
    </div>
    <div class="buy-actions">${p.price == null
      ? `<a class="btn btn-gold" href="mailto:${BRAND.email}?subject=${encodeURIComponent('Quote: ' + p.name)}">${t('pdp.quote', 'Request a quote')} ${ICON.arrow}</a>`
      : `<button class="btn btn-gold" data-buy>${t('pdp.add', 'Add to cart')} ${ICON.bag}</button>`}
      ${fam || p.build ? `<a class="btn btn-ghost" data-customise href="#">${t('cta.customize', 'Customise')}</a>` : ''}</div>
    <ul class="perks">
      <li>${ICON.check}<span data-eta></span></li><li>${ICON.check}<span>${warranty}</span></li>
      ${fam || p.build ? `<li>${ICON.check}<span>${t('pdp.assembly', 'Hand-assembled and burn-in tested in Dubai')}</span></li>` : `<li>${ICON.check}<span>${t('pdp.genuine', 'Genuine stock from authorised distributors')}</span></li>`}
      <li>${ICON.check}<span>${t('pdp.returns', '14-day returns on unopened items')}</span></li>
    </ul>
    ${!fam && p.build ? `<dl class="spec-list">${Object.entries(p.specs).slice(0, 5).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
  </div>`;

function updateBuy(animate = true) {
  if (fam) {
    variant = variantOf(fam, tier, fcolor);
    const tiers = $('[data-tiers]');
    if (tiers) tiers.innerHTML = fam.tiers.map(tk => { const v = variantOf(fam, tk, fcolor), g = part('gpu', v.build.gpu);
      return `<button class="tier" role="radio" aria-checked="${tk === tier}" data-tier="${tk}"><span>${TIERS[tk]}</span><b>${money(v.price)}</b><small>${esc(g?.chip || '')}</small></button>`; }).join('');
    $$('[data-fcolor]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fcolor === fcolor));
    const cn = $('[data-color-name]'); if (cn) cn.textContent = COLOR[fcolor][0];
    $('[data-tier-name]').textContent = tierName(variant.tier);
    $('[data-keyspecs]').innerHTML = KEY.filter(k => variant.specs[k]).map(k => `<dt>${t('spec.' + k, k)}</dt><dd>${esc(short(variant.specs[k]))}</dd>`).join('');
    $('[data-customise]').href = `configure.html?preset=${p.id}&tier=${variant.tier}&color=${variant.color}`;
    history.replaceState(null, '', `?id=${p.id}&tier=${variant.tier}&color=${variant.color}`);
    renderPerf(); renderSpecs();
  } else if (p.colors) {
    variant = p.variants.find(v => v.color === color.n && v.storage === storage.s);
    const cn = $('[data-color-name]'); if (cn) cn.textContent = color.n;
  }
  if (p.build && !fam) $('[data-customise]').href = `configure.html?preset=${p.id}`;
  $('[data-sku]').textContent = variant?.sku || p.sku;
  if (p.price == null) return;
  const el = $('[data-buy-price]'); if (!animate) delete el.dataset.val;
  animateNumber(el, price(), v => money(v));
  const tb = $('[data-tabby]'); tb.hidden = !market().tabby; tb.textContent = t('cart.tabby', 'or 4 interest-free payments of {x} with Tabby', { x: money(price() / 4) });
  refreshPrices($('.buy')); injectLD(); fbtTotal();
}

// ── Sections ────────────────────────────────────────────────────────────────
const USE = {
  anubis: [['eye', 'Competitive & AAA', 'High refresh at 1080p and 1440p, with ray tracing on the upper tiers.'], ['feather', 'Quiet under load', 'Every tier runs a 360 mm liquid cooler and a tuned fan curve.'], ['djed', 'Stream & create', 'Enough cores to game, encode and edit at the same time.'], ['ankh', 'Built to grow', 'Standard parts and room for the next graphics card.']],
  osiris: [['eye', '4K, high refresh', 'Tuned for 4K panels and 240 Hz OLEDs.'], ['djed', 'Showcase chassis', 'Panoramic Lian Li and Phanteks cases, cable-managed by hand.'], ['feather', 'PCIe 5.0 storage', 'Next-generation NVMe for instant loads and big libraries.'], ['ankh', 'Creator-ready', 'Plenty of memory and cores for 3D, video and streaming.']],
  amun: [['feather', 'Custom hardline loop', 'CPU and GPU water blocks, bent tubing and the coolant colour of your choice.'], ['eye', 'Uncompromised', 'GeForce RTX 5090 and Ryzen 9 9950X3D in every model.'], ['djed', 'A single craftsman', 'One builder takes it from bare chassis to final leak test.'], ['ankh', 'Concierge service', 'A dedicated engineer, white-glove delivery and setup.']],
  bastet: [['eye', 'Small footprint', 'Micro-ATX power that fits beside a monitor or under a TV.'], ['feather', 'Cool and calm', 'Airflow-first case with quiet fans.'], ['djed', 'Full-size graphics', 'A full GeForce RTX 5070, not a cut-down card.'], ['ankh', 'White edition', 'Finished in white, inside and out.']],
};
const SCORE = { 'RTX 5060': 1, 'RTX 5060 Ti': 1.25, 'RTX 5070': 1.6, 'RTX 5070 Ti': 2, 'RTX 5080': 2.4, 'RTX 5090': 3.4, 'RTX PRO 6000': 3.4, 'RX 9070': 1.7, 'RX 9070 XT': 2 };
const perfLabel = x => (x >= .95 ? t('perf.max', 'Maxed out') : x >= .7 ? t('perf.exc', 'Excellent') : x >= .45 ? t('perf.great', 'Great') : t('perf.good', 'Good'));
function renderPerf() {
  const box = $('[data-perf]'); if (!box) return;
  const chip = part('gpu', (variant?.build || p.build)?.gpu)?.chip, sc = SCORE[chip] || 1.5;
  box.innerHTML = [['1080p', sc * .9], ['1440p', sc * .55], ['4K', sc * .3]].map(([r, v]) => { v = Math.min(1, v);
    return `<div class="perf-row"><span>${r}</span><i><em style="--p:${v}"></em></i><b>${perfLabel(v)}</b></div>`; }).join('')
    + `<p class="muted small">${t('perf.note', 'Estimated from the {chip} graphics tier — measured in-game FPS will be published after in-house testing.', { chip: chip || 'GPU' })}</p>`;
}
const logistics = () => ({ SKU: variant?.sku || p.sku, 'HS code': p.hs, ...(p.weight ? { Weight: p.weight } : {}), ...(p.dims ? { Dimensions: p.dims } : {}), Warranty: p.warranty });
function renderSpecs() {
  const box = $('[data-specs]'); if (!box) return;
  box.innerHTML = Object.entries({ ...(variant?.specs || p.specs), ...logistics() }).map(([k, v]) => `<dt>${esc(t('spec.' + k, k))}</dt><dd>${esc(v)}</dd>`).join('');
}
const STORY = (fam || p.build) ? (USE[p.series] || USE.anubis).map(([g, h, d]) => [g, t(`use.${p.series}.${h}`, h), t(`use.${p.series}.${d}`, d)]) : [
  ['ankh', t('pdp.o1t', 'Authentic & sealed'), t('pdp.o1p', 'Sourced from authorised distributors and delivered factory-sealed.')],
  ['eye', t('pdp.o2t', 'Warranty handled locally'), t('pdp.o2p', 'We manage manufacturer claims for you through our service desk.')],
  ['was', t('pdp.o3t', 'Insured delivery'), t('pdp.o3p', 'Tracked, insured and delivered to your door in your market.')],
];
const PAIRS = { 'gaming-pcs': ['pg27ucdm', 'wooting-80he', 'superlight-2'], workstations: ['32gs95ue', 'nova-pro', 'desk-mat-xl'], 'graphics-cards': ['psu-psu-1000p', 'storage-990pro-2tb'],
  processors: ['mobo-x870e-strix', 'cooling-aio-360b'], motherboards: ['ram-ddr5-32-6000'], memory: ['storage-990pro-2tb'], 'luxury-phones': ['nova-pro', 'desk-mat-xl'], laptops: ['superlight-2', 'nova-pro'], monitors: ['wooting-80he', 'superlight-2'] };
const pairs = (PAIRS[p.cat] || ['desk-mat-xl', 'superlight-2']).map(byId).filter(x => x && x.id !== p.id && x.price);
const related = [...PRODUCTS.filter(x => x.series === p.series && x.id !== p.id), ...PRODUCTS.filter(x => x.cat === p.cat && x.series !== p.series && x.id !== p.id)].slice(0, 4);

// ── Tier comparison (every tier of this model side by side) ────────────────
const GPU_CLASS = chip => { const c = String(chip || ''); return /PRO|Ada/.test(c) ? [7, 'Pro visualisation'] : /5090/.test(c) ? [6, '4K ultra'] : /5080/.test(c) ? [5, '4K high']
  : /5070 Ti|9070 XT/.test(c) ? [4, '1440p ultra'] : /5070|9070/.test(c) ? [3, '1440p high'] : /5060 Ti|9060/.test(c) ? [2, '1080p ultra'] : [1, '1080p high']; };
const SICON = { Graphics: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/><path d="M5 17v2"/>',
  Processor: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  Motherboard: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><rect x="7" y="6" width="5" height="5"/><path d="M14 6h3M14 9h3M7 14h10M7 17h7"/>',
  Memory: '<rect x="3" y="8" width="18" height="7" rx="1"/><path d="M6 15v2M10 15v2M14 15v2M18 15v2M6 10.5h2M10 10.5h2M14 10.5h2"/>',
  Storage: '<rect x="3" y="9" width="18" height="6" rx="1"/><path d="M6 12h4M18 9v6"/>', Cooling: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 10c-1-3 1-5 3-4.5M14 12c3-1 5 1 4.5 3M12 14c1 3-1 5-3 4.5M10 12c-3 1-5-1-4.5-3"/>',
  'Power supply': '<rect x="3" y="6" width="18" height="12" rx="1.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 9.5v5M9.5 12h5"/>', Chassis: '<rect x="6" y="3" width="12" height="18" rx="1.5"/><rect x="8.5" y="6" width="7" height="9" rx=".5"/><circle cx="12" cy="18" r=".8"/>' };
const svgI = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ROWS = ['Graphics', 'Processor', 'Motherboard', 'Memory', 'Storage', 'Cooling', 'Power supply', 'Chassis'];
function tiersSection() {
  if (!fam || fam.tiers.length < 2) return '';
  const m = market();
  const cards = fam.tiers.map(tk => {
    const v = variantOf(fam, tk, fcolor) || variantOf(fam, tk, fam.colors[0]); if (!v) return '';
    const g = part('gpu', v.build.gpu), [rank, cls] = GPU_CLASS(g?.chip || g?.name);
    const name = `${p.name} ${tierName(tk)}`.trim();
    return `<article class="tier-card${tk === tier ? ' on' : ''}" style="--i:${fam.tiers.indexOf(tk)}">
      <a class="tc-media" href="product.html?id=${p.id}&tier=${tk}&color=${v.color}">${mediaHTML(v.media, { size: 520, alt: name })}</a>
      <div class="tc-colors">${fam.colors.map(c => `<a class="tc-dot${c === v.color ? ' on' : ''}" href="product.html?id=${p.id}&tier=${tk}&color=${c}" style="--c1:${COLOR[c][1]};--c2:${COLOR[c][2]}" title="${COLOR[c][0]}"><i></i><span>${COLOR[c][0]}</span></a>`).join('')}</div>
      <h3 class="tc-name">${esc(name.toUpperCase())}</h3>
      <p class="tc-tag">${esc(L(s, 'epithet'))}. ${esc(p.short || '')}</p>
      <p class="tc-price">${t('pan.from', 'From')} <b data-price="${v.price}">${money(v.price)}</b></p>
      ${m.tabby ? `<p class="tc-month">${t('tc.tabby', 'or 4 payments of {x} with Tabby', { x: money(v.price / 4) })}</p>` : ''}
      <a class="tc-btn" href="configure.html?preset=${p.id}&tier=${tk}&color=${v.color}">${t('tc.cfg', 'Configure and buy')}</a>
      <a class="tc-btn ghost" href="product.html?id=${p.id}&tier=${tk}&color=${v.color}">${t('tc.details', 'Details')}</a>
      <div class="tc-res">${[['1080p', 1], ['1440p', 3], ['4K', 5]].map(([r, need]) => `<span class="${rank >= need ? 'on' : ''}">${rank >= need ? '✓' : '–'} ${r}</span>`).join('')}</div>
      <div class="tc-perf" title="${t('tc.perfNote', 'Estimated from the graphics card class — measured FPS will be published after in-house testing.')}">
        <span class="tc-ring" style="--p:${rank / 7}"><b>${rank}</b><small>/7</small></span>
        <span><b>${t('tc.perf', 'Performance class')}</b><small>${esc(cls)} · ${t('tc.est', 'estimate')}</small></span></div>
      <dl class="tc-specs">${ROWS.filter(r => v.specs[r]).map(r => `<div>${svgI(SICON[r])}<dt>${t('spec.' + r, r === 'Graphics' ? 'GPU' : r === 'Processor' ? 'CPU' : r === 'Memory' ? 'RAM' : r)}</dt><dd>${esc(String(v.specs[r]).replace(/\s*\[.*?\]/g, ''))}</dd></div>`).join('')}</dl>
    </article>`;
  }).join('');
  return `<section class="tiers-sec"><header class="sec-head"><p class="eyebrow">${t('tc.eyebrow', 'Choose your tier')}</p><h2 class="h-2 ink">${esc(p.name)} · ${fam.tiers.map(tierName).filter(Boolean).join(' / ')}</h2></header>
    <div class="tier-grid" style="--n:${fam.tiers.length}">${cards}</div></section>`;
}

// "Watch it being built": the 3D assembly film, played when it scrolls into view (4K master linked).
const buildSrc = () => (isPC && p.assembly ? (fam ? `media/video/${fam.id}-${fcolor}-build-1080.mp4` : p.assembly.src) : null);
const buildSection = () => (buildSrc() ? `<section class="build-sec"><header class="sec-head"><p class="eyebrow">${t('bf.eyebrow', 'Hand-built in Dubai')}</p>
  <h2 class="h-2 ink" data-split>${t('bf.title', 'Watch it being built.')}</h2><p class="muted">${t('bf.text', 'Empty chassis, motherboard, cooler, memory, graphics card, radiator, fans — then the glass closes and it powers on.')}</p></header>
  <div class="build-film"><video data-build-film src="${buildSrc()}" muted playsinline preload="metadata"></video><button class="build-replay" data-build-replay>${t('bf.replay', 'Build it again')} ↻</button></div></section>` : '');
$('[data-sections]').innerHTML = `
  ${tiersSection()}
  ${buildSection()}
  ${isPC ? `<section class="perf-sec"><header class="sec-head"><p class="eyebrow">${t('perf.eyebrow', 'Performance class')}</p><h2 class="h-2 ink" data-split>${t('perf.title', 'How it plays.')}</h2></header><div class="perf" data-perf></div></section>` : ''}
  <section><header class="sec-head"><p class="eyebrow">${fam || p.build ? t('pdp.use', 'Intended use') : t('pdp.why', 'Why buy here')}</p><h2 class="h-2 ink" data-split>${esc(fam ? L(s, 'desc') : p.name)}</h2></header>
    <div class="story story-4" data-stagger>${STORY.map(([g, h, d]) => `<article>${glyph(g, { size: 30 })}<h3>${h}</h3><p>${d}</p></article>`).join('')}</div></section>
  ${p.imported ? `<section><header class="sec-head"><p class="eyebrow">${t('pdp.desc', 'Description')}</p></header>
    <p class="pdp-desc" data-desc>${esc(p.description)}</p>
    ${p.part ? `<p style="margin-top:18px"><a class="btn btn-ghost" data-use-in-builder href="configure.html?b=${p.part.cat === 'extras' ? '' : `${p.part.cat}:${encodeURIComponent(p.part.id)}`}${p.part.cat === 'extras' ? `&x=${encodeURIComponent(p.part.id)}*1` : ''}&step=${p.part.cat}">${t('pdp.useBuilder', 'Use in PC builder')} ${ICON.arrow}</a></p>` : ''}
    <p class="pdp-note" data-pdp-note>${[p.illustration ? t('pdp.noteImg', 'Image: illustration — product photo coming soon.') : '', p.priceStatus === 'estimate' ? t('pdp.notePrice', 'Price is an estimate and will be confirmed at order.') : '', p.review.some(r => r.startsWith('specs to verify')) ? t('pdp.noteSpecs', 'Some specifications are still being verified with the manufacturer.') : ''].filter(Boolean).join(' ')}</p></section>` : ''}
  <section><header class="sec-head"><p class="eyebrow">${t('pdp.specs', 'Specifications')}</p></header><dl class="spec-list" data-specs></dl></section>
  ${fam || p.build ? `<section class="promise"><header class="sec-head"><p class="eyebrow">${t('pdp.promise', 'Our promise')}</p></header><div class="promise-row" data-stagger>
    <div><b>${WARRANTY_YEARS}</b><span>${t('pdp.pr1', 'Year parts & labour warranty')}</span></div><div><b>14</b><span>${t('pdp.pr2', 'Day returns, collected from your door')}</span></div>
    <div><b>24h</b><span>${t('pdp.pr3', 'Burn-in test before every shipment')}</span></div><div><b>11</b><span>${t('pdp.pr4', 'Countries with insured delivery')}</span></div></div></section>` : ''}
  ${pairs.length && p.price ? `<section><header class="sec-head"><p class="eyebrow">${t('pdp.fbt', 'Frequently bought together')}</p></header>
    <div class="fbt"><div class="fbt-items"><label class="fbt-item"><input type="checkbox" checked disabled>${mediaHTML(curMedia(), { size: 200, alt: p.name })}<span><b>${esc(p.name)}</b><small data-fbt-main></small></span></label>
      ${pairs.map(x => `<span class="fbt-plus">+</span><label class="fbt-item"><input type="checkbox" checked data-fbt="${x.id}">${mediaHTML(x.media, { size: 200, alt: x.name })}<span><b>${esc(x.name)}</b><small data-price="${x.price}">${money(x.price)}</small></span></label>`).join('')}</div>
      <div class="fbt-total"><span class="muted">${t('pdp.fbtTotal', 'Total for selected')}</span><strong data-fbt-total></strong><button class="btn btn-gold" data-fbt-add>${t('pdp.fbtAdd', 'Add selected to cart')}</button></div></div></section>` : ''}
  ${related.length ? `<section><header class="sec-head split"><div><p class="eyebrow">${t('pdp.more', 'More in {cat}', { cat: esc(s ? L(s, 'name') : L(c)) })}</p></div><a class="link-arrow" href="shop.html?${s ? `series=${p.series}` : `cat=${c.id}`}">${t('cta.view', 'View')} ${ICON.arrow}</a></header>
    <div class="grid grid-4">${related.map(x => productCard(x)).join('')}</div></section>` : ''}`;

function fbtTotal() {
  const el = $('[data-fbt-total]'); if (!el) return;
  const main = $('[data-fbt-main]'); if (main) main.textContent = money(price());
  animateNumber(el, price() + $$('[data-fbt]:checked').reduce((n, i) => n + byId(i.dataset.fbt).price, 0), v => money(v));
}
function injectLD() {
  const m = market(), ld = { '@context': 'https://schema.org', '@type': 'Product', name: `${p.name} ${tierName(variant?.tier) || ''}`.trim(), sku: variant?.sku || p.sku, brand: { '@type': 'Brand', name: p.brand }, category: c.en,
    ...(p.price ? { offers: { '@type': 'Offer', priceCurrency: m.cur, price: (price() * m.rate * (m.incl ? 1 + m.vat : 1)).toFixed(2), availability: `https://schema.org/${p.stock === 'in' || p.stock === 'low' ? 'InStock' : 'PreOrder'}` } } : {}) };
  let tag = $('#ld'); if (!tag) { tag = document.createElement('script'); tag.type = 'application/ld+json'; tag.id = 'ld'; document.head.append(tag); }
  tag.textContent = JSON.stringify(ld);
}
function addThis() {
  if (fam) cart.add({ key: `${p.id}|${variant.sku}`, id: p.id, name: `${p.name} ${tierName(variant.tier)}`.trim(), sub: `${COLOR[variant.color][0]} · ${p.short}`,
    price: variant.price, sku: variant.sku, media: variant.media, href: `product.html?id=${p.id}&tier=${variant.tier}&color=${variant.color}` });
  else addProduct(p, variant);
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-view],[data-color],[data-storage],[data-buy],[data-fbt-add],[data-tier],[data-fcolor]'); if (!el) return;
  if (el.matches('[data-view]')) setView(el.dataset.view);
  else if (el.matches('[data-tier]')) { tier = el.dataset.tier; updateBuy(); }
  else if (el.matches('[data-fcolor]')) { fcolor = el.dataset.fcolor; updateBuy(); renderGallery(curView === '3d' ? '34' : curView); }
  else if (el.matches('[data-color]')) { color = p.colors[+el.dataset.color]; $$('[data-color]').forEach(b => b.setAttribute('aria-pressed', b === el)); if (views().length) setView(el.dataset.color); updateBuy(); }
  else if (el.matches('[data-storage]')) { storage = p.storage[+el.dataset.storage]; $$('[data-storage]').forEach(b => b.classList.toggle('on', b === el)); updateBuy(); }
  else if (el.matches('[data-buy]')) { addThis(); flyToCart($('[data-gmain] .media, [data-gmain] video') || el); toast(t('toast.added', 'Added to cart: {name}', { name: p.name })); }
  else if (el.matches('[data-fbt-add]')) { addThis(); $$('[data-fbt]:checked').forEach(i => addProduct(byId(i.dataset.fbt))); flyToCart(el); toast(t('pdp.fbtAdded', 'Bundle added to cart')); }
});
document.addEventListener('change', e => e.target.matches('[data-fbt]') && fbtTotal());
document.addEventListener('market:change', () => updateBuy(false));
renderGallery(); renderPerf(); renderSpecs(); updateBuy(false);
initReveals($('[data-sections]')); hydrateMedia(); refreshPrices();

// play the assembly film once when it comes into view; "Build it again" replays it
{
  const v = $('[data-build-film]');
  if (v) {
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { v.play().catch(() => {}); o.disconnect(); } }, { threshold: .45 }).observe(v);
    document.addEventListener('click', e => { if (e.target.closest('[data-build-replay]')) { v.currentTime = 0; v.play().catch(() => {}); } });
  }
}
