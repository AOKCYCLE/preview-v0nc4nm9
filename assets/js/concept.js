// The ELIXIR builds (elixir.html; owner, 2026-11-30: our own name for HYPERPC's "Concept" idea: ELIXIR, chosen by the owner, after hyperpc.ae/concept: "5 builds black, 5 white … with the
// specs"; "when I click Explore it takes me to a new page"). Data: config.js → CONCEPT. Styles: obsidian.css → "Concept".
import { $, $$, t, esc, money, isAr, ICON, reduceMotion, finePointer, market, cart, toast, flyToCart, closeLayers } from './ui.js?v=568f46d1bb';
import { byId } from './catalog.js?v=568f46d1bb';
import { CONCEPT } from './config.js?v=568f46d1bb';
import { COOLANTS, coolant, coolSrc, coolSku, hasCoolants, coolExtra, editionIncl, elixirNet, extraNet, BUILD_DAYS, madeBadge, ELIXIR, loopOf, loopCount } from './elixir.js?v=568f46d1bb';

// ── ELIXIR: five custom-loop builds in black or white, each in seven coolant colours (owner, 2026-11-30) ──────────
// Five cards, each with its own black / white choice and coolant swatches: the photo, the name, one line, the exact
// price of that edition and coolant, "built to order" (up to 21 days), "Order now" (straight to checkout) and "Learn more"
// (Ra's lesson, ralesson.js: ELIXIR has no product page for customers), and the spec sheet. The configurator is closed for ELIXIR (owner: "lock the configurator for these PCs"): it is sold as built.
export const CC_SPECS = [['Graphics', 'cc.gpu', 'GPU'], ['Processor', 'cc.cpu', 'CPU'], ['Motherboard', 'cc.mobo', 'Motherboard'], ['Memory', 'cc.ram', 'RAM'], ['Storage', 'cc.ssd', 'SSD']];
const ccClean = s => String(s || '').replace(/\s*\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
const coolName = k => t(coolant(k)[3], coolant(k)[4]);
const edName = col => (col === 'white' ? t('pdp.white', 'White') : t('pdp.black', 'Black'));
function ccBuilds() {
  return CONCEPT.map(c => {
    const p = c.id && byId(c.id); if (!c.preview && !p) return null;
    const v = col => p?.family?.variants?.find(x => x.color === col);
    const sp = p?.specs || c.specs || {}, id = c.id || c.key;
    const spOf = col => v(col)?.specs || sp;                          // the line names the chassis of the edition shown
    return { key: c.key || c.id, id, p, preview: !!c.preview, name: c.name || p.name, v, sp: k => ccClean((v('black')?.specs || sp)[k]),
      line: col => (c.tagline ? t(c.tagline[0], c.tagline[1]) : [ccClean(spOf(col).Cooling), ccClean(spOf(col).Chassis)].filter(Boolean).join(' · ')),
      photo: col => c.photos?.[col] || v(col)?.photo?.src || p?.photo?.src || '',
      // the exact price of this edition with this coolant (elixir-data.js; round figures on every market)
      price: (col, k) => elixirNet(editionIncl(id, col) ?? (v(col) || p)?.priceIncl ?? c.price, k, market()),
      details: () => (c.preview ? c.href : `elixir.html#${id}`),   // ELIXIR has no product page: the PRO MAX is ordered by message
      specs: CC_SPECS.map(([k, key, en]) => [k, t(key, en), ccClean(sp[k])]).filter(([, , x]) => x),
      gpuBlock: ELIXIR.gpuBlock?.[id] || '' };
  }).filter(Boolean);
}
// what a coolant adds, shown beside its name ("Signature" for the yellow that comes with every build)
const extraLabel = k => (coolExtra(k) ? `+ ${money(extraNet(k, market()))}` : t('cc.signature', 'Signature'));
const ccCool = cool => `<div class="cc-cool" role="radiogroup" aria-label="${t('cc.coolant', 'Coolant colour')}">
      <p class="cc-cool-h"><span>${t('cc.coolantS', 'Coolant')}</span><b data-cc-cool-name>${coolName(cool)}</b><em data-cc-cool-x>${extraLabel(cool)}</em></p>
      <span class="cc-cool-dots">${COOLANTS.map(([k, , hex, key, en]) => `<button type="button" role="radio" class="cc-orb" style="--c:${hex}" data-cc-cool="${k}" aria-checked="${k === coolant(cool)[0]}" aria-label="${t(key, en)}" title="${t(key, en)}"></button>`).join('')}</span></div>`;
// ── The spec sheet (owner, 2026-12-01: "more creative, the customer's jaw drops") ────────────────────────────────────
// The five main parts as glass tiles with their own icons, the graphics card first and wide; ELIXIR X's GPU water block
// as a lit strip; the hardline loop as its own panel: liquid flowing along a tube, the count of fittings in a glowing ring
// and every fitting as a pill (what it does on hover). Everything takes the coolant colour the customer picked (--glow).
const ICO = {
  Graphics: '<rect x="2.5" y="6.5" width="19" height="10" rx="1.5"/><circle cx="8.5" cy="11.5" r="2.7"/><circle cx="15.5" cy="11.5" r="2.7"/><path d="M5 16.5v2.5M9 16.5v2.5"/>',
  Processor: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5" rx=".5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  Motherboard: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="6.5" y="6.5" width="5.5" height="5.5" rx=".5"/><path d="M15 7h3M15 10h3M6.5 15.5h11M6.5 18h6"/>',
  Memory: '<rect x="2.5" y="8" width="19" height="7" rx="1"/><path d="M6 10.5v2M9.5 10.5v2M13 10.5v2M16.5 10.5v2M5 15v2.5M19 15v2.5"/>',
  Storage: '<rect x="2.5" y="9" width="19" height="6" rx="1"/><circle cx="5.8" cy="12" r="1"/><path d="M9.5 11h7M9.5 13h4.5"/>',
};
const ico = d => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TUBE = 'M-10 13 C 40 2, 85 24, 140 13 S 235 2, 310 13';
// each build has its own count of each fitting (elixir-data.js → loopQty); ELIXIR X's GPU block leads its list
const loopPanel = b => { const list = loopOf(b.id); if (!list.length) return '';
  return `<section class="cc-loop" aria-label="${t('cc.loopT', 'The hardline loop')}">
      <svg class="cc-flow" viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true"><path class="cc-flow-tube" d="${TUBE}"/><path class="cc-flow-liquid" d="${TUBE}"/></svg>
      <header class="cc-loop-h"><span class="cc-loop-n"><b>${loopCount(b.id)}</b><small>${t('cc.fittings', 'fittings')}</small></span>
        <span class="cc-loop-t"><b>${t('cc.loopT', 'The hardline loop')}</b><small>${t('cc.loopS', 'Every fitting hand-placed and leak-tested')}</small></span></header>
      <ul class="cc-fits">${b.gpuBlock ? `<li class="cc-fit-block" title="${esc(b.gpuBlock)}"><b>1×</b>${t('cc.gpuBlockShort', 'Alphacool Core RTX 5090 GPU block')}</li>` : ''}${list.map(([n, k, why, i]) =>
        `<li title="${esc(t(`cc.fitWhy${i}`, why))}"><b>${k}×</b>${esc(n)}</li>`).join('')}</ul></section>`; };
const tiles = (b, keys) => b.specs.filter(([k]) => !keys || keys.includes(k)).map(([k, label, x], i) => `<div class="cc-part${i === 0 && !keys ? ' cc-part-hero' : ''}"><dt>${ico(ICO[k] || '')}<span>${esc(label)}</span></dt><dd>${esc(x)}</dd></div>`).join('');
const sheet = b => `<div class="cc-sheet">
    <dl class="cc-parts">${tiles(b)}</dl>
    ${blocks(b)}
    ${loopPanel(b)}</div>`;
const blocks = b => `<div class="cc-gblock"><span class="cc-gblock-tag">${b.gpuBlock ? t('cc.blocks2', 'CPU + GPU water blocks') : t('cc.block1', 'CPU water block')}</span>
    <b>${b.gpuBlock ? esc(b.gpuBlock) : t('cc.blockCpu', 'A precision block on the processor, plumbed into the hardline loop')}</b></div>`;
// Black or White on each card (owner, 2026-11-30: the section's switch removed; every card chooses its own edition)
// …and since 2026-12-01 ELIXIR comes in black only (owner: "make only Black, I don't need the white option"): the
// edition is a label, not a choice. To offer white again, list 'white' here (its photos and prices are all still there).
const EDITIONS = ['black'];
const ccEd = (b, col) => (EDITIONS.length > 1
  ? `<div class="cc-ed" role="radiogroup" aria-label="${t('cc.editionL', 'Edition')}">${EDITIONS.filter(c => b.photo(c)).map(c =>
    `<button type="button" role="radio" data-cc-ed="${c}" aria-checked="${c === col}"><i class="cc-dot cc-${c}"></i>${edName(c)}</button>`).join('')}</div>`
  : `<p class="cc-ed cc-ed-one"><i class="cc-dot cc-${col}"></i>${t('cc.edition', '{c} edition', { c: edName(col) })}</p>`);
const ccCard = (b, col, cool) => { const cools = hasCoolants(b.photo(col)), k = cools ? coolant(cool)[0] : 'yellow', price = b.price(col, k);
  return `<article class="cc-card${b.preview && !price ? ' cc-preview' : ''}" data-cc="${esc(b.key)}"${cools ? ` style="--glow:${coolant(k)[2]}"` : ''}>
    <button type="button" class="cc-media" data-cc-learn tabindex="-1" aria-hidden="true"><img src="${esc(coolSrc(b.photo(col), k))}" alt="" loading="lazy" decoding="async"></button>
    <div class="cc-opts">${ccEd(b, col)}
    ${cools ? ccCool(k) : ''}</div>
    <h3 class="cc-name">${esc(b.name)}</h3>
    <p class="cc-line">${esc(b.line(col))}</p>
    <p class="cc-price" data-cc-price>${price ? money(price) : t('cc.onRequest', 'Price on request')}</p>
    ${madeBadge()}
    <div class="cc-ctas"><button type="button" class="btn cc-buy" data-cc-order>${b.preview ? t('cc.order', 'Order this build') : t('cc.orderNow', 'Order now')}</button>
      <button type="button" class="btn cc-more" data-cc-learn>${t('cc.learn', 'Learn more')}</button></div>
    ${sheet(b)}
  </article>`; };
export function conceptSection() {
  const el = document.createElement('section');
  el.className = 'cc'; el.id = 'concept'; el.setAttribute('aria-labelledby', 'cc-title');
  el.innerHTML = `<header class="cc-head"><h2 class="h-1 ink" id="cc-title"><b>ELIXIR.</b> <span>${t('cc.title', 'Handcrafted with custom liquid cooling')}</span></h2></header>
    <div class="cc-track" data-cc-track></div>
    <div class="cc-nav"><button type="button" class="cc-arrow" data-cc-step="-1" aria-label="${t('hb.prev', 'Previous')}">${ICON.arrow}</button><button type="button" class="cc-arrow" data-cc-step="1" aria-label="${t('hb.next', 'Next')}">${ICON.arrow}</button></div>`;
  return el;
}
export function mountConcept() {
  const sec = $('#concept'), track = $('[data-cc-track]', sec); if (!sec) return;
  const builds = ccBuilds(), cool = {}, ed = {};                     // each card's coolant and edition (key → choice)
  const colOf = b => ed[b.key] || 'black';
  track.innerHTML = builds.map(b => ccCard(b, colOf(b), cool[b.key])).join('');
  const buildOf = el => builds.find(x => x.key === el.closest('.cc-card').dataset.cc);
  // Order now: this edition and coolant into the cart, then straight to checkout (the PRO MAX is ordered by message)
  const orderNow = (b, col, k, from) => {
    if (b.preview) { location.href = b.details(col, k); return; }
    const v = b.v(col); if (!v) return;
    cart.add({ key: `${b.id}|${coolSku(v.sku, k)}`, id: b.id, name: b.name, sku: coolSku(v.sku, k),
      sub: [t('cc.edition', '{c} edition', { c: edName(col) }), `${t('cc.coolantS', 'Coolant')}: ${coolName(k)}`, t('cc.madeShort', 'Built to order · up to {d} days', { d: BUILD_DAYS })].join(' · '),
      price: b.price(col, k), _net: (editionIncl(b.id, col) + coolExtra(k)) / 1.05, media: { kind: 'img', src: coolSrc(b.photo(col), k) },
      href: `elixir.html#${b.id}` });
    if (from) flyToCart(from);
    setTimeout(() => { closeLayers(); import('./checkout.js?v=568f46d1bb').then(m => m.openCheckout()); }, 150);
  };
  // Learn more: Ra's lesson on how THIS build is made (ralesson.js), in the edition and coolant chosen on the card
  const lesson = (b, col, k) => import('./ralesson.js?v=568f46d1bb').then(m => m.openLesson(b, {
    col, cool: k, coolName: coolName(k), edName: edName(col), price: b.price(col, k), photo: coolSrc(b.photo(col), k), glow: coolant(k)[2],
    loopN: loopCount(b.id), spec: key => b.sp(key), parts: keys => tiles(b, keys), blocks: blocks(b), loop: loopPanel(b),
    orderLabel: `${b.preview ? t('cc.order', 'Order this build') : t('cc.orderNow', 'Order now')}${b.price(col, k) ? ` · ${money(b.price(col, k))}` : ''}`,
    onOrder: () => orderNow(b, col, k) }));
  // a link to one build (elixir.html#amun-3: search, Ra's chat, an old product link) brings its card into view, lit
  const spot = () => {
    const id = decodeURIComponent(location.hash.slice(1)), card = id && $(`.cc-card[data-cc="${CSS.escape(id)}"]`, track); if (!card) return;
    setTimeout(() => { card.scrollIntoView({ block: 'center', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
      card.classList.add('cc-spot'); setTimeout(() => card.classList.toggle('cc-spot', false), 2600); }, 350);
  };
  spot(); addEventListener('hashchange', spot);
  // 3D (owner, 2026-11-30, after StarForge: "make the cards more 3D a little bit"): with a mouse, the card tilts a few
  // degrees towards the pointer, a soft light follows it and the PC floats forward (obsidian.css → .cc-tilt)
  if (finePointer && !reduceMotion) {
    track.addEventListener('pointermove', e => {
      const card = e.target.closest('.cc-card'); if (!card) return;
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.classList.add('cc-tilt');
      card.style.transform = `perspective(1100px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
      card.style.setProperty('--mx', `${((x + .5) * 100).toFixed(1)}%`); card.style.setProperty('--my', `${((y + .5) * 100).toFixed(1)}%`);
    });
    track.addEventListener('pointerout', e => {
      const card = e.target.closest('.cc-card'); if (!card || card.contains(e.relatedTarget)) return;
      card.classList.toggle('cc-tilt', false); card.style.transform = '';
    });
  }
  // a new photo is shown once it has loaded, so the card never goes blank
  const whenLoaded = (src, done) => { const pre = new Image(); pre.onload = pre.onerror = done; pre.src = src; };
  sec.addEventListener('pointerover', e => {                        // pointing at a card's choices loads its photos ahead
    const row = e.target.closest('.cc-cool, .cc-ed'); if (!row || row.dataset.pre) return; row.dataset.pre = '1';
    const b = buildOf(row); ['black', 'white'].forEach(c => COOLANTS.forEach(([k]) => { new Image().src = coolSrc(b.photo(c), k); }));
  });
  sec.addEventListener('click', e => {
    const eb = e.target.closest('[data-cc-ed]');
    if (eb) {                                                         // that card in black or white, drawn again once its photo is in
      const card = eb.closest('.cc-card'), b = buildOf(card), c = eb.dataset.ccEd; if (c === colOf(b)) return;
      ed[b.key] = c; card.classList.add('cc-loading');
      $$('[data-cc-ed]', card).forEach(x => x.setAttribute('aria-checked', x === eb));
      whenLoaded(coolSrc(b.photo(c), cool[b.key]), () => { if (colOf(b) === c && card.isConnected) card.outerHTML = ccCard(b, c, cool[b.key]); });
      return;
    }
    const cb = e.target.closest('[data-cc-cool]');
    if (cb) {                                                         // the photo, glow, price and links follow the coolant
      const card = cb.closest('.cc-card'), b = buildOf(card), k = cb.dataset.ccCool, col = colOf(b); cool[b.key] = k;
      const src = coolSrc(b.photo(col), k);
      card.classList.add('cc-loading');
      whenLoaded(src, () => { if (cool[b.key] !== k) return; $('.cc-media img', card).src = src; card.classList.toggle('cc-loading', false); });
      $('[data-cc-cool-name]', card).textContent = coolName(k); $('[data-cc-cool-x]', card).textContent = extraLabel(k);
      card.style.setProperty('--glow', coolant(k)[2]);
      $$('[data-cc-cool]', card).forEach(x => x.setAttribute('aria-checked', x === cb));
      const pr = b.price(col, k); if (pr) $('[data-cc-price]', card).textContent = money(pr);
      return;
    }
    const ord = e.target.closest('[data-cc-order]');
    if (ord) { const b = buildOf(ord); return orderNow(b, colOf(b), cool[b.key] || 'yellow', ord); }
    const learn = e.target.closest('[data-cc-learn]');
    if (learn) { const b = buildOf(learn); return lesson(b, colOf(b), cool[b.key] || 'yellow'); }
    const st = e.target.closest('[data-cc-step]');
    if (st) { const w = track.querySelector('.cc-card')?.getBoundingClientRect().width || 360; track.scrollBy({ left: (isAr() ? -1 : 1) * +st.dataset.ccStep * (w + 16), behavior: reduceMotion ? 'auto' : 'smooth' }); }
  });
}
