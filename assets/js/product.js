import { pageQty, initPage, kycChip, feeNote, initReveals, filmHTML, $, $$, t, L, esc, money, taxNote, market, mediaHTML, hydrateMedia, productCard, refreshPrices, addProduct, cart, flyToCart, toast, ICON, glyph, stockLabel, animateNumber, isAr, controlled, complianceHTML } from './ui.js?v=e3ae331418';
import { PRODUCTS, byId, cat, GROUPS, SERIES, TIERS, variantOf, PC_FINDER, OFF_LIST, pageOf } from './catalog.js?v=e3ae331418';
import { part } from './parts.js?v=e3ae331418';
import { WARRANTY_YEARS, BRAND, BADGES, PARTNER_ICONS } from './config.js?v=e3ae331418';
import { WTY_BASE, WTY_MAX, wtyEligible, wtyFee, yearsTxt, wtyGroupHTML, renderWty, wtyCartLine } from './warranty.js?v=e3ae331418';
import { COOLANTS, coolant, coolKey, coolSrc, coolSku, coolExtra, editionIncl, elixirNet, extraNet, isElixir, BUILD_DAYS, madeBadge } from './elixir.js?v=e3ae331418';
import { ACCENT_HEX } from './art.js?v=e3ae331418';
import { promiseHTML, mountPromise } from './kapromise.js?v=e3ae331418';
import { instalmentBanks, instalmentNote, INSTALMENT_MIN_AED } from './instalments.js?v=e3ae331418';
import { inCmp } from './compare.js?v=e3ae331418';
import { tr as trCmp } from './i18n.js?v=e3ae331418';
import { kycRaHTML, kycGate, kycOnEnter, kycConfirmed } from './kyc.js?v=e3ae331418';   // servers: KYC notice (owner, 2026-11-29)
import { openZoom } from './zoom.js?v=e3ae331418';

// schema.org availability per stock status — the same map as backend/seo.py (usa: orderable, ships from the USA)
const AVAIL = { in: 'InStock', low: 'LimitedAvailability', out: 'OutOfStock', order: 'PreOrder', made: 'PreOrder', quote: 'PreOrder', usa: 'BackOrder' };

// ELIXIR has no product page for customers (owner, 2026-12-01: "hide his builds from product"): a link to one opens the
// ELIXIR page at that build, before anything of this page is drawn
{ const id = new URLSearchParams(location.search || document.querySelector('meta[name="sekhem-page"]')?.content || '').get('id'), x = id && byId(id);
  if (x && OFF_LIST.has(x.series)) { location.replace(pageOf(x)); await new Promise(() => {}); }
  // a luxury phone no longer sold (owner, 2026-12-03: the earlier designs left the shop for the Atelier set): its old
  // link opens the Smartphones page, never another product
  if (!x && /^lux-/.test(id || '')) { location.replace('shop.html?cat=luxury-phones'); await new Promise(() => {}); } }
initPage();
const q = new URLSearchParams(location.search || document.querySelector('meta[name="sekhem-page"]')?.content || '');   // a real product page names its product in a meta tag
const p = byId(q.get('id')) || byId('osiris-3');
const fam = p.family, c = cat(p.cat), s = SERIES[p.series];
let tier = fam ? (fam.tiers.includes(q.get('tier')) ? q.get('tier') : p.tier) : null;
let fcolor = fam ? (fam.colors.includes(q.get('color')) ? q.get('color') : p.color) : null;
let color = p.colors?.[0], storage = p.storage?.[0];
let variant = fam ? variantOf(fam, tier, fcolor) : (p.variants?.[0] || null);
// ELIXIR (owner, 2026-11-30): sold as built, in black or white and seven coolant colours, each with its own price (elixir.js)
const elx = fam && isElixir(p);
let cool = elx ? coolKey(q.get('coolant')) : null;
const price = () => (elx ? elixirNet(editionIncl(p.id, variant.color) ?? variant.priceIncl, cool, market()) : variant?.price ?? p.price);
const isPC = p.media.kind === 'pc';
const curMedia = () => (fam ? variant.media : p.media);
const curFilm = () => (fam ? p.video?.colors?.[fcolor] : p.video);
const accent = ACCENT_HEX[p.media?.accent] || p.media?.c1 || ACCENT_HEX.gold;
const COLOR = { black: [t('pdp.black', 'Black'), '#2b2b30', '#0b0b0d'], white: [t('pdp.white', 'White'), '#f4f2ee', '#c9c6bf'] };
const tierName = tk => (tk === 'std' ? '' : TIERS[tk]);
const isBuild = !!(fam || p.build);
const GPU_CLASS = chip => { const c = String(chip || ''); return /PRO|Ada/.test(c) ? [7, 'Pro visualisation'] : /5090/.test(c) ? [6, '4K ultra'] : /5080|7900 XTX/.test(c) ? [5, '4K high']
  : /5070 Ti|9070 XT|7900 XT/.test(c) ? [4, '1440p ultra'] : /5070|9070/.test(c) ? [3, '1440p high'] : /5060 Ti|9060/.test(c) ? [2, '1080p ultra'] : [1, '1080p high']; };
// tier cards show the four parts people compare: GPU · CPU · RAM · SSD
const cpuShort = c => String(c?.name || '').split(',')[0].replace(/ Desktop Processor| Processor/, '').replace(/^(AMD|Intel) /, '').replace('Core Ultra', 'Ultra');
const capLabel = (n, unit) => (n == null ? '' : unit === 'TB' && n < 1 ? `${Math.round(n * 1000)} GB` : `${n} ${unit}`);
const mini = b => { const g = part('gpu', b.gpu), cp = part('cpu', b.cpu), r = part('ram', b.ram), sd = part('storage', b.storage);
  return [g?.chip?.replace(/^(GeForce|Radeon) /, ''), cpuShort(cp), capLabel(r?.capacity, 'GB'), capLabel(sd?.capacity, 'TB')].filter(Boolean); };
document.title = `${p.name} — ${BRAND.name}`;
document.body.dataset.cat = p.cat;   // lets luxury editions carry gold (obsidian.css scopes gold to them)

$('[data-crumbs]').innerHTML = [`<a href="index.html">${t('crumb.home', 'Home')}</a>`, `<a href="shop.html?cat=${c.group}">${esc(L(GROUPS[c.group]))}</a>`,
  `<a href="shop.html?cat=${c.id}">${esc(L(c))}</a>`, `<span>${esc(p.name)}</span>`].join('<span aria-hidden="true">/</span>');

// ── Gallery ─────────────────────────────────────────────────────────────────
// a real photo of the case first (catalog.js → housePhoto), then the 3D model, films and live 3D as before
// a real photo of the case: every view is that same case from another side (owner, 2026-11-28) — the 3D model and films
// show a different, generic case, so they are only used for a colour that has no photo yet
const coolPhoto = ph => (ph && elx ? { ...ph, src: coolSrc(ph.src, cool), angles: ph.angles?.map(a => ({ ...a, src: coolSrc(a.src, cool) })) } : ph);
const curPhoto = () => (fam ? coolPhoto(variant?.photo) : (p.photos?.[color?.n] || p.photo));   // a luxury phone's photos follow its colour
const angles = () => curPhoto()?.angles || (curPhoto() ? [curPhoto()] : []);
const photoViews = () => angles().map((a, i) => [`ph${i}`, a.cap || `${t('pdp.photo', 'Photo')} ${i + 1}`]);
const views = () => curPhoto() ? photoViews()
  : isPC ? [...(curFilm() ? [['film', t('pdp.film', '360° film')]] : []), ['34', t('pdp.v34', 'Three-quarter')], ['front', t('pdp.front', 'Front')], ['side', t('pdp.side', 'Side')], ['3d', t('pdp.live', 'Live 3D')]]
  : p.colors?.length > 1 ? p.colors.map((cl, i) => [String(i), cl.n]) : [];
const viewMedia = v => (/^ph\d+$/.test(v) && curPhoto() ? { ...(angles()[+v.slice(2)] || curPhoto()), photoView: true } : isPC ? { ...curMedia(), angle: v } : p.colors ? { ...p.media, c1: p.colors[+v || 0].c1, c2: p.colors[+v || 0].c2 } : p.media);
const viewHTML = (v, size = 1100) => (v === 'film' ? filmHTML({ name: p.name, video: curFilm() }) : mediaHTML(viewMedia(v), { size, alt: p.name, sizes: size > 600 ? '(max-width: 900px) 92vw, 700px' : '' }));
const thumbHTML = v => v === 'film' ? `<img src="${curFilm().poster}" alt=""><span class="g-play">▶</span>`
  : v === '3d' ? `<span style="display:grid;place-items:center;height:100%;font:600 13px var(--font-display);color:var(--gold)">360°</span>` : viewHTML(v, 220);
let live = null, curView = null;
function renderGallery(v = views()[0]?.[0] ?? 'main') {
  const V = views();
  if (V.length && !V.some(([k]) => k === v)) v = V[0][0];   // e.g. "Photo" on a colour that only has the 3D model
  // a look-alike case photo says so: the customer always knows which chassis the build ships in
  const ph = curPhoto(), chassis = short((fam ? variant?.specs : p.specs)?.Chassis || '');
  const note = ph && !ph.exactCase && ph.caseName ? `<p class="g-note">${t('pdp.pictured', 'Pictured in the {case}. This build ships in the {chassis}.', { case: esc(ph.caseName), chassis: esc(chassis || t('pdp.chassisSpec', 'chassis listed in the specifications')) })}</p>` : '';
  $('[data-gallery]').innerHTML = `<div class="g-main" style="--ca:${accent}" data-gmain></div>
    ${V.length > 1 ? `<div class="g-thumbs">${V.map(([k, label]) => `<button aria-pressed="false" data-view="${k}" aria-label="${esc(label)}" title="${esc(label)}">${thumbHTML(k)}</button>`).join('')}</div>` : ''}${note}`;
  setView(v); hydrateMedia($('[data-gallery]'));
}
function setView(v) {
  curView = v;
  $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
  const main = $('[data-gmain]'); live?.dispose(); live = null;
  if (v === '3d') {
    main.innerHTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:pan-y"></canvas><span class="g-hint">${t('cfg.drag', 'Drag to rotate')}</span>`;
    const m = curMedia();
    import('./pc3d.js?v=e3ae331418').then(mod => mod.createStage($('canvas', main), { mode: 'config', accent: m.accent, glyph: m.glyph, finish: m.finish, config: m, bg: 0x0b0b0e })).then(st => (live = st));
  } else { main.innerHTML = viewHTML(v); hydrateMedia(main); }
  main.classList.toggle('g-zoomable', /^ph\d+$/.test(v));
}
// a photo view opens in the 4K zoom, every angle of the same case (owner, 2026-11-29: "all the images 4K crispy")
document.addEventListener('click', e => {
  if (!e.target.closest('.g-zoomable .media-img img') || !/^ph\d+$/.test(curView || '')) return;
  openZoom(angles().map(a => a.src), +curView.slice(2), p.name);
});

// ── Buy panel ───────────────────────────────────────────────────────────────
const KEY = ['Graphics', 'Processor', 'Memory', 'Storage', 'Chassis', 'Cooling'];
const short = v => String(v).replace(/\s*\[.*?\]/g, '');
const warranty = (fam || p.build) ? t('pdp.warrantyPC2', '{y} parts & labour warranty, extendable to {max}', { y: yearsTxt(WARRANTY_YEARS), max: yearsTxt(WTY_MAX) })
  : t('pdp.warranty1', '{y} warranty, handled by us end to end', { y: yearsTxt(WARRANTY_YEARS) });
const famBlock = () => !fam ? '' : `
  ${fam.tiers.length > 1 ? `<div class="opt-group"><span>${t('pdp.tier', 'Tier')}</span><div class="tiers" role="radiogroup" data-tiers></div></div>` : ''}
  ${fam.colors.length > 1 ? `<div class="opt-group"><span>${t('pdp.color', 'Colour')}: <b data-color-name></b></span><div class="swatches">${fam.colors.map(k => `<button class="swatch" style="--c1:${COLOR[k][1]};--c2:${COLOR[k][2]}" data-fcolor="${k}" aria-label="${COLOR[k][0]}"></button>`).join('')}</div></div>` : ''}
  ${elx ? `<div class="opt-group pdp-cool"><span>${t('cc.coolantS', 'Coolant')}: <b data-cool-name></b> <em data-cool-x></em></span><div class="cc-cool-dots" role="radiogroup" aria-label="${t('cc.coolant', 'Coolant colour')}">${COOLANTS.map(([k, , hex, key, en]) => `<button type="button" role="radio" class="cc-orb" style="--c:${hex}" data-pdp-cool="${k}" aria-label="${t(key, en)}" title="${t(key, en)}"></button>`).join('')}</div></div>${madeBadge()}` : ''}
  <div class="keyspecs-wrap" data-keyspecs></div>`;
// ── Add-ons (PC pages): small cards that only tick into the total. The page never leaves the PC and the PC
//    picture never changes, so the customer always sees what they are building. Added to the cart with the PC.
const resOf = x => { const s2 = `${x.name} ${Object.values(x.specs || {}).join(' ')}`; return /3840|\b4K\b|UHD/i.test(s2) ? 3 : /2560|1440|QHD/i.test(s2) ? 2 : 1; };
const gpuRankNow = () => GPU_CLASS(part('gpu', (variant?.build || p.build)?.gpu)?.chip)[0];
const ADDON_SETS = isBuild ? [
  ['mon', t('pdp.addMon', 'Monitors'), () => { const want = gpuRankNow() >= 5 ? 3 : gpuRankNow() >= 3 ? 2 : 1;
    return PRODUCTS.filter(x => x.cat === 'monitors' && x.price).sort((a, b) => (resOf(b) === want) - (resOf(a) === want) || a.price - b.price).slice(0, 8); }],
  ['per', t('pdp.addPer', 'Keyboards, mice & audio'), () => ['mice', 'keyboards', 'headsets'].flatMap(c => PRODUCTS.filter(x => x.cat === c && x.price).slice(0, 3)).slice(0, 9)],
  ['acc', t('pdp.addAcc', 'Desk & accessories'), () => PRODUCTS.filter(x => x.cat === 'accessories' && x.price).slice(0, 8)],
] : [];
const addons = new Set();
const addonTotal = () => [...addons].reduce((n, id) => n + (byId(id)?.price || 0), 0);
// ── Warranty (warranty.js): 1 year free · 2 years +6 % · 3 years +12 % of this product's price, on every electronic
//    product over AED 500 (PCs, phones, monitors, peripherals). Ticks into the total; its own line in the cart.
let wtyYears = WTY_BASE;
const wtyOK = () => p.price != null && wtyEligible(p.cat, price());
const wtyPrice = () => (wtyOK() ? wtyFee(price(), wtyYears) : 0);
function renderWtyBox() {
  const g = $('[data-wty-group]'); if (!g) return;
  g.hidden = !wtyOK(); if (!wtyOK()) { wtyYears = WTY_BASE; return; }
  renderWty(g, price(), wtyYears);
}
const total = () => price() + addonTotal() + wtyPrice();
const addonsBlock = () => ADDON_SETS.map(([k, label, list], i) => { const xs = list(); if (!xs.length) return '';
  return `<div class="addons" data-addons="${k}"><div class="addons-h"><span>${label}</span>${i === 0 ? `<small>${t('pdp.addHint', 'Tick to add · your PC stays as it is')}</small>` : ''}</div>
    <div class="addon-rail">${xs.map(x => `<button class="addon" type="button" aria-pressed="false" data-addon="${esc(x.id)}" title="${esc(x.name)}">
      <span class="addon-m">${mediaHTML(x.media, { size: 220, alt: '' })}</span><b>${esc(x.name)}</b><small data-price="${x.price}">${money(x.price)}</small><i class="addon-tick" aria-hidden="true"></i></button>`).join('')}</div></div>`; }).join('');
const priceHTML = `<div class="buy-price">
      <div>${p.price == null ? `<strong>${t('price.quote', 'Price on request')}</strong>` : `<strong data-buy-price></strong>${p.was ? `<s data-price="${p.was}">${money(p.was)}</s>` : ''}`}</div>
      ${p.price == null ? '' : `<small class="muted" data-tax-note>${taxNote()}</small><p class="tabby" data-tabby hidden></p><p class="pay-monthly" data-inst hidden>${instalmentNote(true)}</p>`}
      ${isBuild ? '<p class="addon-sum" data-addon-sum hidden></p>' : ''}
    </div>`;
// a server: KYC applies (kyc.js); a KYC server's quote goes through the end-user notice to the compliance forms, others to
// the server configurator's quote form with that build
const isSrv = p.cat === 'servers', quoteHref = p.kyc || !p.srv ? `compliance.html?product=${encodeURIComponent(p.name)}` : `server.html?preset=${encodeURIComponent(p.id)}#srv-quote`;
// a maker's system (HGX, Vera Rubin) is ordered by quotation after KYC even when it shows a price (owner, 2026-11-29)
const actionsHTML = `<div class="buy-actions${isBuild ? ' buy-sticky' : ''}">${p.price == null || p.system
      ? (isSrv ? `<a class="btn btn-gold" data-kyc-quote href="${esc(quoteHref)}">${t('pdp.quote', 'Request a quote')} ${ICON.arrow}</a>`
        : `<a class="btn btn-gold" href="mailto:${BRAND.email}?subject=${encodeURIComponent('Quote: ' + p.name)}">${t('pdp.quote', 'Request a quote')} ${ICON.arrow}</a>`)
      : `<button class="btn btn-gold" data-buy>${t('pdp.add', 'Add to cart')} ${ICON.bag}</button>`}
      ${isBuild && !elx ? `<a class="btn btn-ghost" data-customise href="#">${t('cta.customize', 'Customise')}</a>` : ''}${p.cat === 'luxury-phones' ? `${/^lux-colours/.test(p.id) ? '' : `<a class="btn btn-ghost" href="phone-configurator.html?design=${encodeURIComponent(p.id)}">${t('pdp.customisePhone', 'Customise this design')}</a>`}<a class="btn btn-ghost" href="page.html?id=about#contact">${t('pdp.manager', 'Contact a manager')}</a>` : ''}<button class="btn btn-ghost pdp-cmp" type="button" data-cmp="${esc(p.id)}" aria-pressed="${inCmp(p.id)}">${ICON.chart}<span>${trCmp('Compare', 'قارن')}</span></button></div>`;
$('[data-pdp]').innerHTML = `
  <div class="gallery" data-gallery></div>
  <div class="buy">
    <p class="eyebrow">${s ? `${glyph(s.glyph, { size: 16 })}${esc(L(s, 'name'))} · ${esc(L(s, 'epithet'))}` : esc(p.brand)}</p>
    <h1>${esc(p.name)} <span class="tier-name" data-tier-name></span></h1>
    ${isSrv ? `<p class="pdp-kyc">${kycChip()}</p>` : ''}
    <div class="buy-meta"><span>${t('cp.modelNo', 'Model')}: <a href="shop.html?q=${encodeURIComponent(p.model || p.name)}">${esc(p.model || p.name)}</a></span>${p.no ? `<span>${t('card.sku', 'SKU')}: <b>${p.no}</b></span>` : ''}<span>${p.no ? t('pdp.code', 'Code') : 'SKU'}: <b data-sku>${esc(variant?.sku || p.sku)}</b></span><span class="stock stock-${p.stock}">${stockLabel(p.stock)}</span>${p.limited ? `<span>${t('pdp.limited', 'Limited to {n} pieces', { n: p.limited })}</span>` : ''}</div>
    ${fam ? '' : `<p class="lead">${esc(p.short)}</p>`}
    ${isBuild ? priceHTML : ''}
    ${famBlock()}
    ${p.colors && !fam ? `<div class="opt-group"><span>${t('pdp.color', 'Colour')}: <b data-color-name>${esc(color.n)}</b></span><div class="swatches">${p.colors.map((cl, i) => `<button class="swatch" style="--c1:${cl.c1};--c2:${cl.c2}" data-color="${i}" aria-pressed="${i === 0}" aria-label="${esc(cl.n)}"></button>`).join('')}</div></div>
      <div class="opt-group"><span>${t('pdp.storage', 'Storage')}</span><div class="chips">${p.storage.map((st, i) => `<button class="chip${i === 0 ? ' on' : ''}" data-storage="${i}">${esc(st.s)}</button>`).join('')}</div></div>` : ''}
    ${isBuild ? (p.price == null ? '' : wtyGroupHTML()) + addonsBlock() : (p.price == null ? '' : wtyGroupHTML()) + priceHTML}
    ${actionsHTML}
    ${controlled(p) && !isSrv ? complianceHTML() : ''}
    <ul class="perks">
      <li>${ICON.check}${p.stock === 'usa' ? `<span>${stockLabel('usa')}${p.lead ? ` · ${esc(trCmp(`Estimated lead time: ${p.lead[0]}.`, `مدة التوريد المتوقعة: ${p.lead[1]}.`))}` : ''}</span>` : '<span data-eta></span>'}</li><li>${ICON.check}<span>${warranty}${!isBuild && wtyOK() ? ` · ${t('pdp.wtyExt', 'extend to {y}', { y: yearsTxt(WTY_MAX) })}` : ''}</span></li>
      ${fam || p.build ? `<li>${ICON.check}<span>${t('pdp.assembly', 'Hand-assembled and burn-in tested before it ships')}</span></li>` : `<li>${ICON.check}<span>${t('pdp.genuine', 'Genuine stock from authorised distributors')}</span></li>`}
      <li>${ICON.check}<span>${t('pdp.returns', '14-day returns on unopened items')}</span></li>
    </ul>
    ${isSrv ? kycRaHTML({ lead: p.lead || false }) : ''}
    ${!fam && p.build ? '<div class="keyspecs-wrap" data-keyspecs></div>' : ''}
    ${!fam && p.build ? `<dl class="spec-list">${Object.entries(p.specs).slice(0, 5).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
  </div>`;

function updateBuy(animate = true) {
  if (fam) {
    variant = variantOf(fam, tier, fcolor);
    const tiers = $('[data-tiers]');
    if (tiers) tiers.innerHTML = fam.tiers.map(tk => { const v = variantOf(fam, tk, fcolor), g = part('gpu', v.build.gpu);
      const m4 = mini(v.build);
      return `<button class="tier" role="radio" aria-checked="${tk === tier}" data-tier="${tk}"><span>${TIERS[tk]}</span><b>${money(v.price)}</b><small class="tier-mini">${(m4.length ? m4 : [g?.chip || '']).map(x => `<i>${esc(x)}</i>`).join('')}</small></button>`; }).join('');
    $$('[data-fcolor]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fcolor === fcolor));
    const cn = $('[data-color-name]'); if (cn) cn.textContent = COLOR[fcolor][0];
    $('[data-tier-name]').textContent = tierName(variant.tier);
    $('[data-keyspecs]').innerHTML = specTiles(variant.build)
      + `<dl class="keyspecs">${['Chassis', 'Cooling'].filter(k => variant.specs[k]).map(k => `<dt>${t('spec.' + k, k)}</dt><dd>${esc(short(variant.specs[k]))}</dd>`).join('')}</dl>`;
    if (elx) {                                  // ELIXIR: the coolant, and no configurator (sold as built)
      $$('[data-pdp-cool]').forEach(b => b.setAttribute('aria-checked', b.dataset.pdpCool === cool));
      $('[data-cool-name]').textContent = t(coolant(cool)[3], coolant(cool)[4]);
      $('[data-cool-x]').textContent = coolExtra(cool) ? `+ ${money(extraNet(cool, market()))}` : t('cc.signature', 'Signature');
    } else $('[data-customise]').href = `configure.html?preset=${p.id}&tier=${variant.tier}&color=${variant.color}`;
    history.replaceState(null, '', `product.html?id=${p.id}&tier=${variant.tier}&color=${variant.color}${elx && cool !== 'yellow' ? `&coolant=${cool}` : ''}`);
    renderPerf(); renderSpecs(); renderTechSpecs();
  } else if (p.colors) {
    variant = p.variants.find(v => v.color === color.n && v.storage === storage.s);
    const cn = $('[data-color-name]'); if (cn) cn.textContent = color.n;
  }
  if (p.build && !fam) { $('[data-customise]').href = `configure.html?preset=${p.id}`; const ks = $('[data-keyspecs]'); if (ks) ks.innerHTML = specTiles(p.build); }
  $('[data-sku]').textContent = variant?.sku || p.sku;
  if (p.price == null) return;
  renderWtyBox(); updateTotal(animate);
  refreshPrices($('.buy')); injectLD(); fbtTotal();
}
// price shown = this PC (or product) + any ticked add-ons; the PC itself never changes when an add-on is ticked
// ── Bottom bar: when the page's own buttons scroll out of view, a slim bar slides up with the name, the price and
//    Add to cart / Buy now — it presses the page's own buttons, so options, warranty and quantity all count. It replaces
//    the old sticky button block, which covered the tier cards (owner, 2026-12-02).
function syncDock() {
  const d = document.querySelector('.pdp-dock'); if (!d) return;
  d.querySelector('[data-dock-price]').textContent = money(total());
  d.querySelector('[data-dock-name]').textContent = [p.name, fam ? tierName(variant?.tier) : '', !fam && color && p.colors?.length > 1 ? color.n : '', storage?.s || ''].filter(Boolean).join(' · ');
}
function mountDock() {
  const acts = $('.buy-actions'); if (!acts || !$('[data-buy]') || document.querySelector('.pdp-dock')) return;
  const dock = document.createElement('div');
  dock.className = 'pdp-dock'; dock.setAttribute('aria-hidden', 'true');
  dock.innerHTML = `<div class="container pdp-dock-in"><div class="pdp-dock-t"><b data-dock-name></b><span data-dock-price></span></div>
    <div class="pdp-dock-b"><button class="btn btn-gold" type="button" data-dock-add tabindex="-1">${t('pdp.add', 'Add to cart')} ${ICON.bag}</button>
    <button class="btn btn-ghost" type="button" data-dock-now tabindex="-1">${t('pdp.buyNow', 'Buy now')}</button></div></div>`;
  document.body.appendChild(dock);
  const show = on => { dock.classList.toggle('show', on); dock.setAttribute('aria-hidden', String(!on));
    dock.querySelectorAll('button').forEach(b => b.tabIndex = on ? 0 : -1); document.body.classList.toggle('has-dock', on); if (on) syncDock(); };
  // shown whenever the page's own buttons are off screen — above (scrolled past) or below (still reading the tiers)
  new IntersectionObserver(([e]) => show(!e.isIntersecting)).observe(acts);
  dock.addEventListener('click', e => {
    if (e.target.closest('[data-dock-add]')) $('[data-buy]')?.click();
    else if (e.target.closest('[data-dock-now]')) (document.querySelector('[data-buynow]') || $('[data-buy]'))?.click();
  });
}

function updateTotal(animate = true) {
  const el = $('[data-buy-price]'); if (!el) return; if (!animate) delete el.dataset.val;
  animateNumber(el, total(), v => money(v));
  mountDock(); syncDock();
  const tb = $('[data-tabby]'); tb.hidden = !market().tabby; tb.textContent = t('cart.tabby', 'or 4 interest-free payments of {x} with Tabby', { x: money(total() / 4) });
  const il = $('[data-inst]'); if (il) il.hidden = !!market().tabby || !instalmentBanks(market().country).length || total() < INSTALMENT_MIN_AED;
  const sum = $('[data-addon-sum]');
  if (sum) { const w = wtyPrice(); sum.hidden = !addons.size && !w;
    sum.textContent = [addons.size ? t('pdp.addSum', '{pc} PC + {n} add-on(s) {a}', { pc: money(price()), n: addons.size, a: money(addonTotal()) }) : `${money(price())} PC`,
      w ? t('pdp.wtySum', '+ {y} warranty {x}', { y: yearsTxt(wtyYears), x: money(w) }) : ''].filter(Boolean).join(' '); }
}

// ── Sections ────────────────────────────────────────────────────────────────
const USE = {   // per series (2026-12-02: five price bands, lineup.js); true of every model in the series
  anubis: [['eye', 'High refresh at 1080p and 1440p', 'Esports at high frame rates and AAA games at high settings.'], ['feather', 'Cool and quiet', 'Air or liquid cooling sized to the processor, with a tuned fan curve.'], ['djed', 'Stream & create', 'Enough cores to game, stream and edit at the same time.'], ['ankh', 'Built to grow', 'Standard parts and room for the next graphics card.']],
  osiris: [['eye', '1440p, high refresh', 'Tuned for 1440p panels at 144 to 240 Hz.'], ['djed', 'Showcase chassis', 'The ASUS ROG Hyperion full tower, cable-managed by hand.'], ['feather', '360 mm liquid cooling', 'A full-size radiator and airflow for long sessions.'], ['ankh', 'Creator-ready', 'Plenty of cores for 3D, video and streaming.']],
  horus: [['eye', '1440p ultra, 4K ready', 'GeForce RTX 5070 to RTX 5080 class graphics.'], ['was', 'Upright graphics card', 'The HYTE Y70 stands the card upright behind wrap-around glass.'], ['feather', 'Room for everything', 'Full-length graphics cards and 360 mm radiators fit.'], ['ankh', 'Built to grow', 'Standard parts and room for the next upgrade.']],
  bastet: [['eye', '4K gaming', 'GeForce RTX 5080 class graphics for 4K at high settings.'], ['djed', 'Dual-chamber showcase', 'The Lian Li O11 Dynamic EVO RGB, glass front and side.'], ['feather', 'Fast storage', 'PCIe 4.0 and 5.0 NVMe drives for quick loads.'], ['ankh', 'Black or white', 'Every build in either finish.']],
  amun: [['feather', 'RTX 5090 in every model', 'The fastest GeForce card, with 32 GB of graphics memory.'], ['eye', 'Uncompromised', 'High-end Ryzen, Core i9 or Core Ultra processors and fast DDR5.'], ['djed', 'A single craftsman', 'One builder takes it from bare chassis to final test.'], ['ankh', 'Concierge service', 'A dedicated engineer, white-glove delivery and setup.']],
};
const SCORE = { 'RTX 5060': 1, 'RTX 5060 Ti': 1.25, 'RTX 5070': 1.6, 'RTX 5070 Ti': 2, 'RTX 5080': 2.4, 'RTX 5090': 3.4, 'RTX PRO 6000': 3.4, 'RX 9070': 1.7, 'RX 9070 XT': 2 };
const perfLabel = x => (x >= .95 ? t('perf.max', 'Maxed out') : x >= .7 ? t('perf.exc', 'Excellent') : x >= .45 ? t('perf.great', 'Great') : t('perf.good', 'Good'));
// Per-game verdicts by resolution (tabs). Honest: a settings class from the GPU tier, never an invented FPS number.
const GAMES = Object.entries(PC_FINDER.game).map(([id, [name, test]]) => ({ id, name, min: [1, 2, 3, 4, 5, 6].find(r => test({ rank: r })) || 1 }));
const RES = [['1080p', 0], ['1440p', 1], ['4K', 2]];
let perfRes = '1440p';
const verdict = (rank, need) => (rank >= need + 2 ? ['max', t('st.max', 'Max settings'), 1] : rank > need ? ['high', t('st.high', 'High settings'), .75]
  : rank === need ? ['ok', t('st.smooth', 'Smooth'), .5] : ['low', t('st.below', 'Below recommended'), .2]);
function renderPerf() {
  const box = $('[data-perf]'); if (!box) return;
  const chip = part('gpu', (variant?.build || p.build)?.gpu)?.chip, sc = SCORE[chip] || 1.5, rank = GPU_CLASS(chip)[0];
  const off = RES.find(([r]) => r === perfRes)[1];
  box.innerHTML = `<div class="ptabs" role="tablist">${RES.map(([r]) => `<button class="ptab" role="tab" aria-selected="${r === perfRes}" data-res="${r}">${r}</button>`).join('')}</div>
    <div class="pgames">${GAMES.map(g => { const [k, label, v] = verdict(rank, Math.min(7, g.min + off));
      return `<article class="pg pg-${k}"><span>${esc(g.name)}</span><b>${esc(label)}</b><i><em style="--p:${v}"></em></i></article>`; }).join('')}</div>`
    + [['1080p', sc * .9], ['1440p', sc * .55], ['4K', sc * .3]].map(([r, v]) => { v = Math.min(1, v);
    return `<div class="perf-row"><span>${r}</span><i><em style="--p:${v}"></em></i><b>${perfLabel(v)}</b></div>`; }).join('')
    + `<p class="muted small">${t('perf.note', 'Estimated from the {chip} graphics tier — measured in-game FPS will be published after in-house testing.', { chip: chip || 'GPU' })}</p>`;
}

// "Tech specs": numbered groups beside the build, with matching numbered markers on the picture (hover either).
// Marker positions are measured on the assembly-film poster, whose camera and layout are the same for every build.
const TS_GROUPS = [['ts.perf', 'Performance', ['Graphics', 'Processor', 'Memory', 'Storage']],
  ['ts.plat', 'Platform & cooling', ['Motherboard', 'Cooling', 'Power', 'Power supply']],
  ['ts.case', 'Case & extras', ['Fans', 'Lighting', 'Custom cables', 'Chassis', 'Operating system']]];
const SPOT = { Graphics: [44, 47], Processor: [41, 31], Memory: [56, 31], Storage: [40, 61], Motherboard: [57, 57], Cooling: [52, 19],
  Power: [60, 74], 'Power supply': [60, 74], Fans: [78, 46], Lighting: [74, 27], 'Custom cables': [66, 38], Chassis: [82, 79] };
const buildPoster = () => (!isPC || !p.assembly ? null : fam ? `media/video/${fam.film || fam.id}-${fcolor}-build.jpg` : p.assembly.poster || null);
function renderTechSpecs() {
  const box = $('[data-ts]'); if (!box) return;
  const specs = variant?.specs || p.specs || {}, poster = buildPoster(), spots = []; let n = 0;
  const groups = TS_GROUPS.map(([k, label, keys]) => { const rows = keys.filter(x => specs[x]).map(x => { n++; if (SPOT[x]) spots.push([n, x]);
    return `<li data-spot="${n}"><i>${n}</i><span>${esc(t('spec.' + x, x))}</span><b>${esc(short(specs[x]))}</b></li>`; }).join('');
    return rows ? `<div class="ts-group"><p class="ts-h">${t(k, label)}</p><ol>${rows}</ol></div>` : ''; }).join('');
  box.innerHTML = `<div class="ts-list">${groups}</div>${poster ? `<figure class="ts-fig"><img src="${poster}" alt="${esc(p.name)}" loading="lazy" decoding="async">
    ${spots.map(([i, x]) => `<button class="ts-spot" type="button" data-spot="${i}" style="left:${SPOT[x][0]}%;top:${SPOT[x][1]}%" aria-label="${i}. ${esc(t('spec.' + x, x))}">${i}</button>`).join('')}</figure>` : ''}`;
}
document.addEventListener('pointerover', e => {
  const el = e.target.closest?.('[data-ts] [data-spot]'), n = el?.dataset.spot;
  $$('[data-ts] [data-spot]').forEach(x => x.classList.toggle('on', !!n && x.dataset.spot === n));
});
const logistics = () => ({ SKU: variant?.sku || p.sku, 'HS code': p.hs, ...(p.weight ? { Weight: p.weight } : {}), ...(p.dims ? { Dimensions: p.dims } : {}), Warranty: yearsTxt(WARRANTY_YEARS) });
function renderSpecs() {
  const box = $('[data-specs]'); if (!box) return;
  box.innerHTML = Object.entries({ ...(variant?.specs || p.specs), ...logistics() }).map(([k, v]) => `<dt>${esc(t('spec.' + k, k))}</dt><dd>${esc(v)}</dd>`).join('');
}
const STORY = (fam || p.build) ? (USE[p.series] || USE.anubis).map(([g, h, d]) => [g, t(`use.${p.series}.${h}`, h), t(`use.${p.series}.${d}`, d)]) : [
  ['ankh', t('pdp.o1t', 'Authentic & sealed'), t('pdp.o1p', 'Sourced from authorised distributors and delivered factory-sealed.')],
  ['eye', t('pdp.o2t', 'Warranty handled locally'), t('pdp.o2p', 'We manage manufacturer claims for you through our service desk.')],
  ['was', t('pdp.o3t', 'Insured delivery'), t('pdp.o3p', 'Tracked, insured and delivered to your door in your market.')],
];
// "Goes well with": one catalogue product with a real photo from each matching category, a best-seller first (it used
// to name fixed products, several of which were deleted on 2026-11-29)
const PAIR_CATS = { 'gaming-pcs': ['monitors', 'keyboards', 'mice'], workstations: ['monitors', 'headsets', 'keyboards'], 'graphics-cards': ['power-supplies', 'storage'],
  processors: ['motherboards', 'cooling'], motherboards: ['memory', 'storage'], memory: ['storage'], 'luxury-phones': ['headsets'], laptops: ['mice', 'headsets'], monitors: ['keyboards', 'mice'] };
const pairOf = c => PRODUCTS.filter(x => x.cat === c && x.imported && x.price && !x.illustration && x.id !== p.id)
  .sort((a, b) => (b.tags?.includes('best') ? 1 : 0) - (a.tags?.includes('best') ? 1 : 0))[0];
const pairs = (PAIR_CATS[p.cat] || ['headsets', 'mice']).map(pairOf).filter(Boolean);
const related = [...PRODUCTS.filter(x => x.series === p.series && x.id !== p.id), ...PRODUCTS.filter(x => x.cat === p.cat && x.series !== p.series && x.id !== p.id)].slice(0, 4);

// ── Spec tiles (StarForge-style "Pro specs"): the graphics card is the hero tile in its maker's colour, then
// processor, memory and storage. Icons are original drawings; official NVIDIA / AMD / Intel badges need partner-program
// approval — once you have them, save as assets/img/brands/<nvidia|amd|intel>.svg and list them in config.js BADGES.
const gpuMaker = chip => (/RX|Radeon/i.test(chip) ? 'amd' : /\bArc\b/i.test(chip) ? 'intel' : 'nvidia');
const cpuMaker = name => (/Ryzen|Threadripper|EPYC|\bAMD\b/i.test(name) ? 'amd' : 'intel');
// The makers' own marks (owner, 2026-11-28), from the same pinned set as the partner row, in each maker's colour.
const MAKER = { nvidia: 'NVIDIA', amd: 'AMD', intel: 'Intel' };
const badge = (maker, icon) => (BADGES.includes(maker) ? `<i class="pspec-logo" role="img" aria-label="${MAKER[maker]}" style="--logo:url('${PARTNER_ICONS}${maker}.svg')"></i>` : svgI(icon));
function specTiles(build) {
  if (!build) return '';
  const g = part('gpu', build.gpu), c = part('cpu', build.cpu), r = part('ram', build.ram), sd = part('storage', build.storage);
  const chip = String(g?.chip || '').replace(/^(GeForce|Radeon)\s+/i, ''), gm = gpuMaker(chip);
  const [gFamily, gModel] = (chip.match(/^(RTX PRO|RTX|RX|Arc)\s+(.+)$/i) || [null, chip, '']).slice(1);
  const cName = cpuShort(c), cm = cpuMaker(c?.name || cName);
  const [cFamily, cModel] = (cName.match(/^((?:Core )?Ultra \d|Core i\d|Ryzen \d|Ryzen Threadripper|Threadripper(?: PRO)?)[\s-]+(.+)$/i) || [null, cName, '']).slice(1);
  const tile = (cls, icon, small, big) => `<div class="pspec ${cls}"><span class="pspec-ic">${icon}</span><span class="pspec-t"><small>${esc(small)}</small><b>${esc(big)}</b></span></div>`;
  const label = { nvidia: gFamily === 'RTX PRO' ? 'NVIDIA RTX PRO' : 'GeForce RTX', amd: 'Radeon RX', intel: 'Intel Arc' }[gm];
  return `<p class="pspecs-h">${t('pdp.proSpecs', '{name} specs', { name: esc(`${p.name} ${tierName(variant?.tier) || ''}`.trim()) })}</p><div class="pspecs">
    ${g ? tile(`gpu ${gm}`, badge(gm, SICON.Graphics), label, gModel || chip) : ''}
    ${c ? tile(`cpu ${cm}`, badge(cm, SICON.Processor), cFamily ? (cm === 'amd' ? `AMD ${cFamily}` : `Intel ${cFamily.replace(/^Ultra/i, 'Core Ultra')}`) : t('spec.Processor', 'Processor'), cFamily ? cModel : cName) : ''}
    ${r ? tile('mem', svgI(SICON.Memory), t('spec.Memory', 'Memory'), `${r.capacity} GB ${String(r.type || 'DDR5').replace(' RDIMM', '')}`) : ''}
    ${sd ? tile('ssd', svgI(SICON.Storage), t('spec.Storage', 'Storage'), `${capLabel(sd.capacity, 'TB')} ${sd.gen ? 'NVMe' : 'SSD'}`) : ''}</div>`;
}

// ── Tier comparison (every tier of this model side by side) ────────────────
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
      <a class="tc-media" href="product.html?id=${p.id}&tier=${tk}&color=${v.color}" aria-label="${esc(name)}">${mediaHTML(v.media, { size: 520, alt: name })}</a>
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
const buildSrc = () => (isPC && p.assembly ? (fam ? `media/video/${fam.film || fam.id}-${fcolor}-build-1080.mp4` : p.assembly.src) : null);
const buildSection = () => (buildSrc() ? `<section class="build-sec"><header class="sec-head"><p class="eyebrow">${t('bf.eyebrow', 'Hand-built, shipped worldwide')}</p>
  <h2 class="h-2 ink" data-split>${t('bf.title', 'Watch it being built.')}</h2><p class="muted">${t('bf.text', 'Empty chassis, motherboard, cooler, memory, graphics card, radiator, fans — then the glass closes and it powers on.')}</p></header>
  <div class="build-film"><video data-build-film src="${buildSrc()}" muted playsinline preload="metadata"></video><button class="build-replay" data-build-replay>${t('bf.replay', 'Build it again')} ↻</button></div></section>` : '');
$('[data-sections]').innerHTML = `
  ${tiersSection()}
  ${isPC ? `<section class="perf-sec"><header class="sec-head"><p class="eyebrow">${t('perf.eyebrow', 'Performance class')}</p><h2 class="h-2 ink" data-split>${t('perf.title', 'How it plays.')}</h2></header><div class="perf" data-perf></div></section>` : ''}
  ${isPC ? `<section class="ts-sec"><header class="sec-head"><p class="eyebrow">${t('ts.eyebrow', 'Inside the machine')}</p><h2 class="h-2 ink">${t('ts.title', 'Tech specs')}</h2></header><div class="ts-in" data-ts></div></section>` : ''}
  ${buildSection()}
  <section><header class="sec-head"><p class="eyebrow">${fam || p.build ? t('pdp.use', 'Intended use') : t('pdp.why', 'Why buy here')}</p><h2 class="h-2 ink" data-split>${esc(fam ? L(s, 'desc') : p.name)}</h2></header>
    <div class="story story-4" data-stagger>${STORY.map(([g, h, d]) => `<article>${glyph(g, { size: 30 })}<h3>${h}</h3><p>${d}</p></article>`).join('')}</div></section>
  ${p.imported || (p.description && !isPC && !p.build && p.kind !== 'pc') ? `<section><header class="sec-head"><p class="eyebrow">${t('pdp.desc', 'Description')}</p></header>
    <p class="pdp-desc" data-desc>${esc(p.description)}</p>
    ${p.part ? `<p style="margin-top:18px"><a class="btn btn-ghost" data-use-in-builder href="configure.html?b=${p.part.cat === 'extras' ? '' : `${p.part.cat}:${encodeURIComponent(p.part.id)}`}${p.part.cat === 'extras' ? `&x=${encodeURIComponent(p.part.id)}*1` : ''}&step=${p.part.cat}">${t('pdp.useBuilder', 'Use in PC builder')} ${ICON.arrow}</a></p>` : ''}
    <p class="pdp-note" data-pdp-note>${[p.illustration ? t('pdp.noteImg', 'Image: illustration — product photo coming soon.') : '', p.priceStatus === 'estimate' ? t('pdp.notePrice', 'Price is an estimate and will be confirmed at order.') : '', p.review?.some(r => r.startsWith('specs to verify')) ? t('pdp.noteSpecs', 'Some specifications are still being verified with the manufacturer.') : ''].filter(Boolean).join(' ')}</p></section>` : ''}
  <section><header class="sec-head"><p class="eyebrow">${t('pdp.specs', 'Specifications')}</p></header><dl class="spec-list" data-specs></dl></section>
  ${promiseHTML(!!(fam || p.build || p.kind === 'pc'))}
  ${pairs.length && p.price ? `<section><header class="sec-head"><p class="eyebrow">${t('pdp.fbt', 'Frequently bought together')}</p></header>
    <div class="fbt"><div class="fbt-items"><label class="fbt-item"><input type="checkbox" checked disabled>${mediaHTML(curMedia(), { size: 200, alt: p.name })}<span><b>${esc(p.name)}</b><small data-fbt-main></small></span></label>
      ${pairs.map(x => `<span class="fbt-plus">+</span><label class="fbt-item"><input type="checkbox" checked data-fbt="${x.id}">${mediaHTML(x.media, { size: 200, alt: x.name })}<span><b>${esc(x.name)}</b><small data-price="${x.price}">${money(x.price)}</small></span></label>`).join('')}</div>
      <div class="fbt-total"><span class="muted">${t('pdp.fbtTotal', 'Total for selected')}</span><strong data-fbt-total></strong><button class="btn btn-gold" data-fbt-add>${t('pdp.fbtAdd', 'Add selected to cart')}</button></div></div></section>` : ''}
  ${related.length ? `<section><header class="sec-head split"><div><p class="eyebrow">${t('pdp.more', 'More in {cat}', { cat: esc(s ? L(s, 'name') : L(c)) })}</p></div><a class="link-arrow" href="shop.html?${s ? `series=${p.series}` : `cat=${c.id}`}">${t('cta.view', 'View')} ${ICON.arrow}</a></header>
    <div class="grid grid-4" data-track-list="Related products">${related.map(x => productCard(x)).join('')}</div></section>` : ''}`;

function fbtTotal() {
  const el = $('[data-fbt-total]'); if (!el) return;
  const main = $('[data-fbt-main]'); if (main) main.textContent = money(price());
  animateNumber(el, price() + $$('[data-fbt]:checked').reduce((n, i) => n + byId(i.dataset.fbt).price, 0), v => money(v));
}
function injectLD() {
  const m = market(), ld = { '@context': 'https://schema.org', '@type': 'Product', name: `${p.name} ${tierName(variant?.tier) || ''}`.trim(), sku: variant?.sku || p.sku, brand: { '@type': 'Brand', name: p.brand }, category: c.en,
    ...(p.price ? { offers: { '@type': 'Offer', priceCurrency: m.cur, price: (price() * m.rate * (m.incl ? 1 + m.vat : 1)).toFixed(2), availability: `https://schema.org/${AVAIL[p.stock] || 'InStock'}` } } : {}) };
  let tag = $('#ld'); if (!tag) { tag = document.createElement('script'); tag.type = 'application/ld+json'; tag.id = 'ld'; document.head.append(tag); }
  tag.textContent = JSON.stringify(ld);
}
function addThis() {
  const qty = pageQty();                      // the quantity picker beside Add to cart (pdp-extras.js)
  if (elx) cart.add({ qty, key: `${p.id}|${coolSku(variant.sku, cool)}`, id: p.id, name: p.name, sku: coolSku(variant.sku, cool),
    sub: [t('cc.edition', '{c} edition', { c: COLOR[variant.color][0] }), `${t('cc.coolantS', 'Coolant')}: ${t(coolant(cool)[3], coolant(cool)[4])}`, t('cc.madeShort', 'Built to order · up to {d} days', { d: BUILD_DAYS })].join(' · '),
    price: price(), _net: ((editionIncl(p.id, variant.color) ?? variant.priceIncl) + coolExtra(cool)) / 1.05, media: curPhoto() ? { kind: 'img', src: curPhoto().src } : variant.media,
    href: location.pathname + location.search });
  else if (fam) cart.add({ qty, key: `${p.id}|${variant.sku}`, id: p.id, name: `${p.name} ${tierName(variant.tier)}`.trim(), sub: `${COLOR[variant.color][0]} · ${p.short}`,
    price: variant.price, sku: variant.sku, media: variant.media, href: `product.html?id=${p.id}&tier=${variant.tier}&color=${variant.color}` });
  else addProduct(p, variant, qty);
  addons.forEach(id => { const x = byId(id); if (x) addProduct(x); });
  // full audit 2026-12: one warranty per machine — with a quantity of 2 the warranty line used to go in once (one PC covered)
  if (wtyPrice()) cart.add({ ...wtyCartLine({ key: `${p.id}|${elx ? coolSku(variant.sku, cool) : variant?.sku || p.sku}`, name: `${p.name} ${fam ? tierName(variant.tier) : variant?.storage || ''}`.trim(),
    price: price(), years: wtyYears, href: location.pathname + location.search }), qty });
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-view],[data-color],[data-storage],[data-buy],[data-fbt-add],[data-tier],[data-fcolor],[data-addon],[data-res],[data-wty-y],[data-pdp-cool]'); if (!el) return;
  if (el.matches('[data-wty-y]')) { wtyYears = +el.dataset.wtyY; renderWtyBox(); return updateTotal(); }
  if (el.matches('[data-pdp-cool]')) { cool = coolKey(el.dataset.pdpCool); renderGallery(curView); return updateBuy(); }
  if (el.matches('[data-addon]')) {   // tick / untick: only the total changes — no navigation, no picture change
    const id = el.dataset.addon; addons.has(id) ? addons.delete(id) : addons.add(id);
    $$('[data-addon]').forEach(b => b.setAttribute('aria-pressed', addons.has(b.dataset.addon))); updateTotal();
  } else if (el.matches('[data-res]')) { perfRes = el.dataset.res; renderPerf(); }
  else if (el.matches('[data-view]')) setView(el.dataset.view);
  else if (el.matches('[data-tier]')) { tier = el.dataset.tier; updateBuy(); }
  else if (el.matches('[data-fcolor]')) { fcolor = el.dataset.fcolor; updateBuy(); renderGallery(curView === '3d' ? '34' : curView); }
  else if (el.matches('[data-color]')) { color = p.colors[+el.dataset.color]; $$('[data-color]').forEach(b => b.setAttribute('aria-pressed', b === el)); if (p.photos) renderGallery(curView); else if (views().length) setView(el.dataset.color); updateBuy(); }
  else if (el.matches('[data-storage]')) { storage = p.storage[+el.dataset.storage]; $$('[data-storage]').forEach(b => b.classList.toggle('on', b === el)); updateBuy(); }
  else if (el.matches('[data-buy]')) { addThis(); flyToCart($('[data-gmain] .media, [data-gmain] video') || el);
    toast(addons.size ? t('toast.addedSet', 'Added to cart: {name} + {n} add-on(s)', { name: p.name, n: addons.size }) : t('toast.added', 'Added to cart: {name}', { name: p.name })); }
  else if (el.matches('[data-fbt-add]')) { addThis(); $$('[data-fbt]:checked').forEach(i => addProduct(byId(i.dataset.fbt))); flyToCart(el); toast(t('pdp.fbtAdded', 'Bundle added to cart')); }
});
document.addEventListener('change', e => e.target.matches('[data-fbt]') && fbtTotal());
document.addEventListener('market:change', () => updateBuy(false));
renderGallery(); renderPerf(); renderSpecs(); renderTechSpecs(); updateBuy(false);
// a luxury phone opens as its maison page (owner, 2026-12-03, after Jacob & Co.): hero, inspiration, craftsmanship, specifications, acquire
if (p.cat === 'luxury-phones') import('./maison-pdp.js?v=e3ae331418').then(m => m.mountMaison(p)).catch(e => console.warn('maison', e));
initReveals($('[data-sections]')); hydrateMedia(); refreshPrices(); mountPromise();

// play the assembly film once when it comes into view; "Build it again" replays it
{
  const v = $('[data-build-film]');
  if (v) {
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { v.play().catch(() => {}); o.disconnect(); } }, { threshold: .45 }).observe(v);
    document.addEventListener('click', e => { if (e.target.closest('[data-build-replay]')) { v.currentTime = 0; v.play().catch(() => {}); } });
  }
}

// servers (owner, 2026-11-29): the KYC notice on arrival (once per visit), and before a quote or a cart the buyer confirms
// they are the end user — capture phase, ahead of the page's own add-to-cart handler
if (isSrv) {
  kycOnEnter({ lead: p.lead || false });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-kyc-quote], [data-buy]');
    if (!b || b.dataset.kycPass || kycConfirmed()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    kycGate(() => { if (b.matches('a[href]')) location.href = b.href; else { b.dataset.kycPass = '1'; b.click(); delete b.dataset.kycPass; } }, { lead: p.lead || false, product: p.name });
  }, true);
}
