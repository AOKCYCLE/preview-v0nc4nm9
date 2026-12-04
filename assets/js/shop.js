import { kaSVG } from './ka.js?v=bd357d4c3f';
import { initPage, $, $$, t, tr, L, Llist, esc, market, productCard, hydrateMedia, refreshPrices, mediaHTML, ICON, glyph, isAr } from './ui.js?v=bd357d4c3f';
import { hasShowcase, showcaseHTML, mountShowcase } from './series-showcase.js?v=bd357d4c3f';   // the interactive series showcase (owner, 2026-11-29)
import { PRODUCTS, CATEGORIES, GROUPS, SERIES, catsFor, catParam, cat, stressCatalog, seriesProducts, PC_FINDER, pcMatches, pcBuilds, pcEditions, byId, GAME_REQ, idOfNumber, NUMBER_QUERY, OFF_LIST, SEARCHABLE } from './catalog.js?v=bd357d4c3f';
// a series sold only from its own page (ELIXIR, owner 2026-12-01): an old link to its shop list opens that page
if (OFF_LIST.has(new URLSearchParams(location.search).get('series'))) location.replace('elixir.html');
// shop.html?q=416 — a shop number goes straight to its product (the search box does the same)
{ const m = (new URLSearchParams(location.search).get('q') || '').match(NUMBER_QUERY), id = m && idOfNumber(+m[1]); if (id) location.replace(`product.html?id=${encodeURIComponent(id)}`); }
import { part } from './parts.js?v=bd357d4c3f';
import { familyOf, familyKey, familyCmp } from './families.js?v=bd357d4c3f';
import { search } from './search.js?v=bd357d4c3f';
import { ACCENT_HEX } from './art.js?v=bd357d4c3f';
import { BRAND } from './config.js?v=bd357d4c3f';
import { facetsFor, valuesOf, facetLabel, valueLabel, sortValues, SWATCH, editionColour } from './facets.js?v=bd357d4c3f';
import { getLang } from './i18n.js?v=bd357d4c3f';
import { track } from './track.js?v=bd357d4c3f';   // analytics, built in (owner, 2026-11-29): the shop's search box is a search too

initPage();
const q = new URLSearchParams(location.search || document.querySelector('meta[name="sekhem-page"]')?.content || '');   // a real category page names its category in a meta tag
const stress = Math.min(20000, +q.get('stress') || 0);
const SOURCE = stress ? stressCatalog(stress) : PRODUCTS;
const S = {
  cat: q.get('cat') === 'input-audio' ? 'peripherals' : catParam(q.get('cat')), series: q.get('series') || '', q: q.get('q') || '',
  brands: new Set((q.get('brand') || '').split(',').filter(Boolean)),
  min: q.get('min') ? +q.get('min') : null, max: q.get('max') ? +q.get('max') : null,
  stock: q.get('stock') === '1', sort: q.get('sort') || 'featured', for: q.get('for') || '', fam: q.get('fam') || '',
  // PC finder (Catalog menu): ?task=4k&game=pubg&gpu=5080&cpu=amd&feature=white&under=20000
  pc: Object.fromEntries(Object.keys(PC_FINDER).map(k => [k, PC_FINDER[k][q.get(k)] ? q.get(k) : ''])),
  help: q.get('help') === '1',
  // Attribute facets from the imported catalogue: ?f=Socket~AM5|VRAM~16 GB
  f: (q.get('f') || '').split('|').filter(Boolean).reduce((m, kv) => { const [k, v] = kv.split('~'); if (k && v) (m[k] ||= new Set()).add(v); return m; }, {}),
};
// Every row full (owner, 2026-12-02: "the products shouldn't be empty"): a page is whole rows of the grid's current
// column count, about 24 cards (25 at five a row, 24 at four, three or two), and on the last page the row's empty
// places become one "Not sure which one? Ask Ra" tile.
let PER = 24, lastCols = 0;
const gridCols = () => { const g = $('[data-grid]'); return (g && getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length) || 4; };
// the luxury phones are one page, all of them (owner, 2026-12-03: "one page for all")
const perPage = () => { if (S.cat === 'luxury-phones') return 1e6; const c = gridCols(); return c * Math.ceil(24 / c); };
// …ordered by maker and model, cheapest first within each (owner: "make the page so oriented")
const PHONE_ORDER = ['iPhone 18 Pro Max', 'iPhone Duo', 'iPhone Air', 'Samsung Galaxy S26 Ultra', 'Samsung Galaxy Z Fold8', 'Huawei Mate X6'];
const phoneRank = p => { const i = PHONE_ORDER.indexOf(p.device); return i < 0 ? PHONE_ORDER.length : i; };
let page = Math.max(1, parseInt(q.get('page'), 10) || 1), keepPage = page > 1;   // a shared link opens on its page
const local = p => (p.price == null ? null : p.price * market().rate * (market().incl ? 1 + market().vat : 1));

function scope() {
  let list = S.q && !stress ? SEARCHABLE : SOURCE;   // a search also finds the ELIXIR builds (not the lists)
  if (S.cat) { const c = catsFor(S.cat); list = list.filter(p => c.includes(p.cat)); }
  if (S.series) list = list.filter(p => p.series === S.series);
  if (Object.values(S.pc).some(Boolean)) list = list.filter(p => pcMatches(p, S.pc));
  if (S.q) list = search(S.q, list);
  return list;
}
const defOf = k => facetsFor(S.cat).find(d => d.id === k);
const valsFor = (p, k) => { const d = defOf(k); return d ? valuesOf(p, d) : [String(p.filters?.[k] ?? p.specs?.[k] ?? '')]; };
const attrOk = (p, skip) => Object.entries(S.f).every(([k, set]) => k === skip || !set.size || valsFor(p, k).some(v => set.has(v)));
// skip = one filter group to leave out: that is how each group counts "what you would get if you ticked this too"
const passes = (p, skip) => (skip === 'brand' || !S.brands.size || S.brands.has(p.brand)) && attrOk(p, skip) && (!S.stock || p.stock === 'in' || p.stock === 'low') && (!S.for || (p.for || []).includes(S.for)) && (skip === 'fam' || !S.fam || familyKey(p) === S.fam)
  && (skip === 'price' || ((S.min == null || (local(p) ?? -1) >= S.min) && (S.max == null || (local(p) ?? Infinity) <= S.max)));
const facet = list => list.filter(p => passes(p));
const RANK = p => (p.series ? 4 : 0) + (p.tags?.includes('best') ? 2 : 0) + (p.tags?.includes('new') ? 1 : 0);
function sorted(list) {
  const l = [...list];
  switch (S.sort) {
    case 'price-asc': return l.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    case 'price-desc': return l.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    case 'name': return l.sort((a, b) => a.name.localeCompare(b.name));
    case 'new': return l.sort((a, b) => (b.tags?.includes('new') ? 1 : 0) - (a.tags?.includes('new') ? 1 : 0));
    // a series and the gaming PCs keep the catalogue's order: Anubis, Osiris, Horus, Bastet, Amun, each cheapest first
    // (owner, 2026-12-03: "orient them by pricing"; until then a "best" or "new" tag pulled a dearer PC to the top)
    // a category lists its families together (owner, 2026-11-28): every RTX 5060 side by side, then the 5070s …
    default: if (!S.q && l.length && l.every(p => p.cat === 'luxury-phones')) return l.sort((a, b) => phoneRank(a) - phoneRank(b) || (a.price ?? Infinity) - (b.price ?? Infinity));
      return S.q ? l : l.length && l.every(p => p.series && p.cat === 'gaming-pcs') ? l : grouped() ?l.sort((a, b) => familyCmp(familyOf(a), familyOf(b)) || RANK(b) - RANK(a) || (a.price ?? Infinity) - (b.price ?? Infinity)) : l.sort((a, b) => RANK(b) - RANK(a));
  }
}
// families apply inside one category (not a group like "Components", not a series or a search)
const grouped = () => !!S.cat && !GROUPS[S.cat] && !S.series && !S.q;
function link(over = {}) {
  // (attribute facets are category-specific, so category links drop them)
  const o = { cat: S.cat, series: S.series, q: S.q, fam: S.fam, sort: S.sort === 'featured' ? '' : S.sort, ...over }, u = new URLSearchParams();
  if ('cat' in over && over.cat !== S.cat) o.fam = '';
  for (const [k, v] of Object.entries(o)) if (v) u.set(k, v);
  if (stress) u.set('stress', stress);
  return 'shop.html' + (u.toString() ? `?${u}` : '');
}
function syncURL() {
  const u = new URLSearchParams(link().split('?')[1] || '');
  if (S.brands.size) u.set('brand', [...S.brands].join(','));
  if (S.min != null) u.set('min', S.min); if (S.max != null) u.set('max', S.max); if (S.stock) u.set('stock', '1');
  if (page > 1) u.set('page', page);
  const f = Object.entries(S.f).flatMap(([k, set]) => [...set].map(v => `${k}~${v}`)); if (f.length) u.set('f', f.join('|'));
  for (const [k, v] of Object.entries(S.pc)) if (v) u.set(k, v);
  if (S.help) u.set('help', '1');
  history.replaceState(null, '', `shop.html?${u}`);
}

function renderHead() {
  document.body.dataset.cat = S.cat || 'all';   // lets a category carry its own editorial treatment (e.g. luxury phones)
  const c = S.cat && (GROUPS[S.cat] ? { ...GROUPS[S.cat] } : cat(S.cat)), s = SERIES[S.series];
  let eyebrow = t('shop.eyebrow', 'Shop'), title = t('shop.all', 'All products'), lead = '';
  if (s) { eyebrow = L(s, 'epithet'); title = L(s, 'name'); lead = L(s, 'desc'); }
  else if (S.q) { eyebrow = t('shop.search', 'Search'); title = t('shop.results', 'Results for “{q}”', { q: esc(S.q) }); }
  else if (S.cat === 'luxury-phones') {   // editorial, fashion-house register (same strings as the home page section)
    eyebrow = t('lux.eyebrow', 'Atelier phones');
    title = t('lux.title', 'Flagships, <em class="gold-ink">re-forged in gold.</em>');
    lead = t('lux.lead', 'Numbered editions in gold, titanium, ceramic and leather, made with our partner atelier and engraved for you.');
  }
  else if (c) { eyebrow = c.group ? L(GROUPS[c.group]) : eyebrow; title = L(c); }
  const finder = Object.entries(S.pc).filter(([, v]) => v).map(([k, v]) => t(`finder.${k}.${v}`, PC_FINDER[k][v][0]));
  if (finder.length) { eyebrow = t('mc.finder', 'Gaming PCs'); title = esc(finder.join(' · ')); lead = S.pc.game ? t('mc.gameReq', 'Matched to the game: {r}.', { r: GAME_REQ[S.pc.game] }) : ''; }
  if (stress) lead = t('shop.stress', 'Stress test: {n} demo SKUs generated in the browser to prove the catalog stays fast at real-world scale.', { n: SOURCE.length.toLocaleString() });
  if (S.help) lead = '';
  $('[data-shop-eyebrow]').textContent = eyebrow; $('[data-shop-title]').innerHTML = title; $('[data-shop-lead]').textContent = lead;
  // a plain category page opens with Ra's short guide to the range (catintro.js); mounted once per category
  const intro = $('[data-cat-intro]'), plain = S.cat && c && !s && !S.q && !S.help && !finder.length && !GROUPS[S.cat];
  if (intro && (plain ? intro.dataset.cat !== S.cat : intro.dataset.cat)) {
    intro.dataset.cat = plain ? S.cat : '';
    if (!plain) intro.innerHTML = '';
    else import('./catintro.js?v=bd357d4c3f').then(m => m.mountIntro(intro, S.cat, SOURCE.filter(p => catsFor(S.cat).includes(p.cat)),
      o => { const u = new URLSearchParams({ cat: S.cat, ...(o.brand ? { brand: o.brand } : {}), ...(o.f ? { f: o.f } : {}) }); return `shop.html?${u}`; }, L(c))).catch(e => console.warn('intro', e));
  }
  // the luxury phones open on the GILTRO Atelier landing (owner, 2026-12-03: "the landing page here"); a search, a filter
  // or For him / For her shows the list alone
  const atl = $('[data-atelier]');
  if (atl) {
    const show = S.cat === 'luxury-phones' && !s && !S.q && !S.help && !finder.length && !S.for && !S.brands.size && !Object.values(S.f).some(x => x.size) && S.min == null && S.max == null;
    import('./atelier.js?v=bd357d4c3f').then(m => (show ? m.mountAtelier(atl) : m.unmountAtelier(atl))).catch(e => console.warn('atelier', e));
  }
  // the server's guide is for the plain category or for one finder filter on it (backend/seo_finder.py intent pages)
  const picked = Object.entries(S.pc).filter(([, v]) => v);
  showGuide(plain ? S.cat : picked.length === 1 && S.cat && c && !s && !S.q && !S.help && !GROUPS[S.cat] ? `${S.cat}|${picked[0][0]}=${picked[0][1]}` : '');
  document.title = `${S.cat === 'luxury-phones' && c && !s && !S.q ? L(c) : $('[data-shop-title]').textContent} — ${BRAND.name}`;
  const sep = '<span aria-hidden="true">/</span>';
  const crumbs = [`<a href="index.html">${t('crumb.home', 'Home')}</a>`, `<a href="shop.html">${t('shop.eyebrow', 'Shop')}</a>`];
  if (c?.group) crumbs.push(`<a href="${link({ cat: c.group, series: '', q: '' })}">${L(GROUPS[c.group])}</a>`);
  if (c || s) crumbs.push(`<span>${esc(s ? L(s, 'name') : L(c))}</span>`);
  $('[data-crumbs]').innerHTML = crumbs.join(sep);
  const banner = $('[data-series-banner]');
  if (S.help && !s) { banner.innerHTML = helpHTML(); return; }
  // a PC series opens on its interactive showcase (real photos, models, tiers, colours); kept while the filters change
  if (s && hasShowcase(S.series)) {
    if (banner.dataset.ssx !== S.series) { banner.dataset.ssx = S.series; banner.innerHTML = showcaseHTML(S.series); mountShowcase(banner); }
    return;
  }
  delete banner.dataset.ssx;
  if (s) {
    const hero = seriesProducts(S.series).find(p => p.tags?.includes('best')) || seriesProducts(S.series).at(-1);
    banner.innerHTML = `<div class="series-banner" style="--ca:${ACCENT_HEX[s.accent]}"><div style="display:grid;gap:16px">
      <p class="eyebrow">${glyph(s.glyph, { size: 18 })}${esc(L(s, 'name'))}</p><ul class="pan-hl" style="--sa:${ACCENT_HEX[s.accent]}">${Llist(s.highlights, s.highlightsAr).map(h => `<li>${ICON.check}<span>${esc(h)}</span></li>`).join('')}</ul>
      ${hero?.price ? `<div><a class="btn btn-gold" href="${hero.series === 'elixir' ? 'elixir.html' : `configure.html?preset=${hero.id}`}">${hero.series === 'elixir' ? t('cc.explore', 'Choose your colours') : t('cta.customize', 'Customise')} ${ICON.arrow}</a></div>` : ''}</div>
      ${hero ? mediaHTML(hero.media, { size: 820, alt: hero.name }) : ''}</div>`;
    hydrateMedia(banner);
  } else banner.innerHTML = '';
}

// The category's line under its title and its guide below the products (owner, 2026-11-29, after HYPERPC). The server
// writes both into the page for search engines and visitors alike (backend/seo.py, text in backend/seo_guides.py), in
// English with the Arabic in a <template>. Shown, in English or Arabic, when the page is the one the guide was written
// for (key: "gaming-pcs", or "gaming-pcs|task=4k" for an intent page); long guides fold.
// Arabic counted noun, as the server writes it (backend/seo.py _ar_count)
const arCount = n => { const r = n % 100; return n === 1 ? 'منتج واحد' : n === 2 ? 'منتجان' : r >= 3 && r <= 10 ? `${n} منتجات` : r >= 11 ? `${n} منتجًا` : `${n} منتج`; };
function showGuide(key) {
  const lead = $('[data-cat-lead]'), guide = $('[data-cat-guide]'), lang = getLang();
  const on = !!(key && guide && guide.dataset.catGuide === key && (lang === 'en' || lang === 'ar'));
  if (lead) lead.hidden = !on || !lead.textContent.trim();
  if (guide) guide.hidden = !on;
  if (!on || guide.dataset.shown) return;
  guide.dataset.shown = '1';
  if (lang === 'ar') {
    const la = $('template[data-cat-lead-ar]'), ga = $('template[data-cat-guide-ar]');
    if (lead && la) lead.textContent = la.content.textContent;
    if (ga) guide.replaceChildren(ga.content.cloneNode(true));
  }
  // the line's count is the server's (every colour edition); the grid shows colour editions as one product, so the line
  // says the grid's number (owner's rating, 2026-11-30: "184 graphics cards" above "173 products")
  if (lead && key === S.cat) {
    const n = SOURCE.filter(p => catsFor(S.cat).includes(p.cat)).length;
    if (n) lead.textContent = lang === 'ar' ? lead.textContent.replace(/^(?:\d[\d,]*\s+منتج(?:ات|ًا)?|منتجان|منتج واحد)/, arCount(n))
      : lead.textContent.replace(/^\d[\d,]*(?=\s)/, n.toLocaleString('en'));
  }
  const body = guide.querySelector('.cg-body');
  // two columns on wide screens, the guide on the left and its questions on the right (owner, 2026-11-30: "any card like
  // this move it to the right side to minimize it"); on a phone the two parts stay one under the other
  const qh = body && [...body.children].find(el => el.tagName === 'H3' && el.nextElementSibling?.matches('.cg-faq'));
  if (qh) {
    const side = document.createElement('div'), main = document.createElement('div'), dl = qh.nextElementSibling;
    side.className = 'cg-side'; side.append(qh, dl);
    main.className = 'cg-main'; main.append(...[...body.children].filter(el => !el.matches('.cg-h')));
    body.append(main, side);
  }
  // folded by height and a fade, so the whole text stays on the page; a guide that fits in two columns shows in full
  if (body && body.scrollHeight > 420) {
    guide.classList.add('is-folded');
    const more = document.createElement('button');
    more.type = 'button'; more.className = 'cg-more'; more.textContent = t('cg.more', 'Read more');
    more.addEventListener('click', () => { guide.classList.remove('is-folded'); more.remove(); body.querySelector('h3')?.scrollIntoView({ block: 'nearest' }); });
    guide.append(more);
  }
}

// "Help me choose": three questions → finder filters (same rules as the Catalog menu).
function helpHTML() {
  const opt = (k, list, all) => `<label class="hc-q"><span>${all}</span><select data-help="${k}"><option value="">${t('hc.any', 'No preference')}</option>${list.map(v => `<option value="${v}" ${S.pc[k] === v ? 'selected' : ''}>${esc(t(`finder.${k}.${v}`, PC_FINDER[k][v][0]))}</option>`).join('')}</select></label>`;
  return `<div class="help-chooser"><div><p class="eyebrow">${t('mc.help', 'Help me choose')}</p><h2 class="h-3 ink">${t('hc.title', 'Three questions, then the PCs that fit.')}</h2></div>
    <div class="hc-grid">${opt('task', Object.keys(PC_FINDER.task), t('hc.use', 'What will you use it for?'))}${opt('game', Object.keys(PC_FINDER.game), t('hc.game', 'Which game matters most?'))}${opt('under', Object.keys(PC_FINDER.under), t('hc.budget', 'What is your budget?'))}</div>
    <p class="muted small" data-help-count></p></div>`;
}
function renderFilters(base) {
  const all = S.q ? search(S.q, stress ? SOURCE : SEARCHABLE) : SOURCE;
  const countIn = id => { const c = catsFor(id); return all.filter(p => c.includes(p.cat)).length; };
  const groups = Object.entries(GROUPS).map(([g, G]) =>
    `<a class="f-cat${S.cat === g ? ' on' : ''}" href="${link({ cat: g, series: '' })}"><span>${L(G)}</span><em>${countIn(g)}</em></a>` +
    CATEGORIES.filter(c => c.group === g).map(c => `<a class="f-cat sub${S.cat === c.id ? ' on' : ''}" href="${link({ cat: c.id, series: '' })}"><span>${L(c)}</span><em>${countIn(c.id)}</em></a>`).join('')).join('');
  const brands = [...base.reduce((m, p) => m.set(p.brand, (m.get(p.brand) || 0) + (passes(p, 'brand') ? 1 : 0)), new Map())].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const inCat = S.cat && !GROUPS[S.cat];
  const brandList = brands.length > 1 ? `${brands.filter(([b, n]) => n || S.brands.has(b)).slice(0, showAllBrands ? 99 : 14).map(([b, n]) => `<label class="check${n || S.brands.has(b) ? '' : ' zero'}"><input type="checkbox" data-brand="${esc(b)}" ${S.brands.has(b) ? 'checked' : ''} ${n || S.brands.has(b) ? '' : 'disabled'}><span>${esc(b)}</span><em>${n}</em></label>`).join('')}${brands.length > 14 && !showAllBrands ? `<button class="f-more" data-all-brands>${t('shop.moreBrands', 'Show all {n} brands', { n: brands.length })}</button>` : ''}` : '';
  const brandGroup = brandList ? fold('brand', t('shop.brand', 'Brand'), brandList, S.brands.size) : '';
  const priceGroup = fold('price', `${t('shop.price', 'Price')} (${market().cur})`, `${priceHisto(base)}<div class="range-row"><input type="number" inputmode="numeric" min="0" placeholder="${t('shop.min', 'Min')}" aria-label="${t('shop.minPrice', 'Lowest price')}" data-min value="${S.min ?? ''}"><input type="number" inputmode="numeric" min="0" placeholder="${t('shop.max', 'Max')}" aria-label="${t('shop.maxPrice', 'Highest price')}" data-max value="${S.max ?? ''}"></div>`, (S.min != null) + (S.max != null));
  const catGroup = fold('category', t('shop.category', 'Category'), `<a class="f-cat${!S.cat && !S.series ? ' on' : ''}" href="${link({ cat: '', series: '' })}"><span>${t('shop.all', 'All products')}</span><em>${all.length}</em></a>${groups}`);
  const seriesGroup = fold('series', t('shop.series', 'Series'), Object.entries(SERIES).filter(([k]) => !OFF_LIST.has(k)).map(([k, s]) => `<a class="f-cat${S.series === k ? ' on' : ''}" href="${link({ series: k, cat: '' })}"><span style="display:inline-flex;gap:8px;align-items:center;color:${ACCENT_HEX[s.accent]}">${glyph(s.glyph, { size: 14 })}<span style="color:var(--text)">${esc(L(s, 'name'))}</span></span><em>${seriesProducts(k).length}</em></a>`).join(''), +!!S.series);
  $('[data-filters]').innerHTML = `
    <div class="f-head"><strong>${t('shop.filters', 'Filters')}</strong><button class="icon-btn" data-close-filters aria-label="Close">${ICON.close}</button></div>
    ${inCat ? `${brandGroup}${attrFacets(base)}${priceGroup}${catGroup}${seriesGroup}` : `${catGroup}${seriesGroup}${brandGroup}${attrFacets(base)}${priceGroup}`}`;
}

// Every filter group starts folded, like a clean list of headings (owner, 2026-11-28); the ones a customer opens stay
// open while they filter (the panel is redrawn on every change). A folded group that is in use shows how many of its
// options are ticked, so an active filter is never hidden.
const openGroups = new Set();
function fold(id, title, body, on = 0, extra = '') {
  return `<div class="f-group f-fold${on ? ' is-on' : ''}" data-fold="${esc(id)}"><details${openGroups.has(id) ? ' open' : ''}>
    <summary><h4>${title}</h4>${on ? `<b class="f-count">${on}</b>` : ''}${extra}<i class="f-chev" aria-hidden="true"></i></summary>${body}</details></div>`;
}
document.addEventListener('toggle', e => {
  const g = e.target.closest?.('[data-filters] [data-fold]'); if (!g || e.target.tagName !== 'DETAILS') return;
  e.target.open ? openGroups.add(g.dataset.fold) : openGroups.delete(g.dataset.fold);
}, true);

// Filter groups for the selected category (assets/js/facets.js): what a buyer of that hardware looks for. Counts are
// live — each group counts with every other active filter applied — and options that would show nothing are dimmed.
let showAllBrands = false;
const openMore = new Set();
const SHOW = 6;
function attrFacets(base) {
  if (!S.cat || GROUPS[S.cat]) return '';
  const defs = facetsFor(S.cat);
  if (!defs.length) return '';
  // kind-specific groups (headset, mouse, keyboard …) appear once the list is down to those kinds
  const typed = S.f.Type?.size ? base.filter(p => valsFor(p, 'Type').some(v => S.f.Type.has(v))) : base;
  const kinds = new Set(typed.map(p => p.kind).filter(Boolean));   // house items carry no kind: they never hide a group
  return defs.filter(d => (!d.kinds || [...kinds].every(k => d.kinds.includes(k))) && !(d.notKinds && [...kinds].every(k => d.notKinds.includes(k)))).map(d => {
    const all = new Map(), live = new Map();
    for (const p of base) {
      const vs = valuesOf(p, d); if (!vs.length) continue;
      const ok = passes(p, d.id);
      for (const v of vs) { all.set(v, 1); if (ok) live.set(v, (live.get(v) || 0) + 1); }
    }
    const active = S.f[d.id];
    if (all.size < 2 && !active?.size) return '';
    // options with nothing behind them (given the other filters) step out of the way; a ticked one always stays
    const opts = sortValues(d, [...all.keys()].map(v => [v, live.get(v) || 0]).filter(([v, n]) => n || active?.has(v)));
    if (opts.length < 2 && !active?.size) return '';
    const many = opts.length > SHOW + 1, open = openMore.has(d.id) || active?.size && opts.slice(SHOW).some(([v]) => active.has(v));
    const row = ([v, n], i) => `<label class="check${n || active?.has(v) ? '' : ' zero'}${many && !open && i >= SHOW ? ' f-hide' : ''}">
      <input type="checkbox" data-attr="${esc(d.id)}" value="${esc(v)}" ${active?.has(v) ? 'checked' : ''} ${n || active?.has(v) ? '' : 'disabled'}>
      ${d.swatch ? `<i class="sw" style="--sw:${SWATCH[v] || '#555'}"></i>` : ''}<span>${esc(valueLabel(v))}</span><em>${n}</em></label>`;
    return `<div class="f-group f-facet f-fold${active?.size ? ' is-on' : ''}" data-facet="${esc(d.id)}" data-fold="f:${esc(d.id)}"><details${openGroups.has('f:' + d.id) ? ' open' : ''}>
      <summary><h4>${esc(facetLabel(d))}</h4>${active?.size ? `<b class="f-count">${active.size}</b><button class="f-clear" data-clear-facet="${esc(d.id)}">${t('shop.clearOne', 'Clear')}</button>` : ''}<i class="f-chev" aria-hidden="true"></i></summary>
      <div class="f-opts${d.swatch ? ' f-swatches' : ''}">${opts.map(row).join('')}</div>
      ${many ? `<button class="f-more" data-more-facet="${esc(d.id)}">${open ? t('shop.less', 'Show less') : t('shop.moreN', 'Show {n} more', { n: opts.length - SHOW })}</button>` : ''}</details></div>`;
  }).join('');
}
// Price: a slider over a small histogram of what is in the list (other filters applied)
function priceHisto(base) {
  const prices = base.filter(p => passes(p, 'price')).map(local).filter(v => v != null);
  if (prices.length < 3) return '';
  const lo = Math.floor(Math.min(...prices) / 50) * 50, hi = Math.ceil(Math.max(...prices) / 50) * 50; if (hi <= lo) return '';
  const N = 28, bins = Array(N).fill(0); for (const v of prices) bins[Math.min(N - 1, Math.floor((v - lo) / (hi - lo) * N))]++;
  const peak = Math.max(...bins), a = S.min ?? lo, b = S.max ?? hi;
  return `<div class="ph" data-ph data-lo="${lo}" data-hi="${hi}"><div class="ph-bars">${bins.map((n, i) => { const x0 = lo + (hi - lo) * i / N, x1 = lo + (hi - lo) * (i + 1) / N;
      return `<i style="--h:${n ? Math.max(.08, n / peak) : 0}" class="${x1 >= a && x0 <= b ? 'in' : ''}"></i>`; }).join('')}</div>
    <div class="ph-range"><input type="range" min="${lo}" max="${hi}" step="10" value="${Math.max(lo, a)}" data-pmin aria-label="${t('shop.min', 'Min')}"><input type="range" min="${lo}" max="${hi}" step="10" value="${Math.min(hi, b)}" data-pmax aria-label="${t('shop.max', 'Max')}"></div></div>`;
}

let sentinelIO;
// PC finder: each PC is shown in the tier that matches what was picked — choose "RTX 5060" and the card is priced
// for the 5060 build and opens on it (not on a 5070 tier of the same family).
// A colour filter opens a model card on that colour (a white filter shows the white edition, not the black one).
function finderCard(p) {
  const want = S.f.Colour, keys = Object.entries(S.pc).filter(([k, v]) => v && PC_FINDER[k]?.[v]);
  const pick = want && (p.cv?.find(v => want.has(editionColour(p, v)))?.id || p.family?.colors?.find(c => want.has(c[0].toUpperCase() + c.slice(1))));
  if (!keys.length || !(p.family || p.kind === 'pc')) return productCard(p, { pick });
  const builds = pcBuilds(p), fits = b => keys.every(([k, v]) => PC_FINDER[k][v][1](b, p));
  // every card shows the exact build that matched (owner, 2026-11-28: "I click Ryzen and it shows Intel"): its
  // processor, graphics card, memory and price, and it opens on that build — never the model's default
  if (p.kind === 'pc') {   // a range model: the matching processor edition (prefer the colour already shown / filtered)
    const eds = pcEditions(p), order = builds.map((b, i) => i).sort((a, b) => (want ? want.has(eds[b].color) - want.has(eds[a].color) : 0));
    const i = order.find(k => fits(builds[k])); const ed = eds[i]; if (!ed) return productCard(p, { pick });
    const fam = byId(ed.id) || ed;
    return productCard(fam, { pick: ed.id });
  }
  const i = builds.findIndex(fits), v = p.family.variants[i]; if (!v) return productCard(p, { pick });
  const cpu = part('cpu', v.build.cpu), ram = part('ram', v.build.ram), gpu = builds[i].gpu, id = encodeURIComponent(p.id);
  const cpuShort = String(cpu?.name || '').replace(/[®™]/g, '').split(',')[0].replace(/ Desktop Processor| Processor/i, '').replace(/^(AMD|Intel)\s+/, '').replace(/\s*\(.*?\)/g, '').trim();
  const gpuName = String(gpu || '').replace(/^(NVIDIA\s+|AMD\s+)/, ''), gpuLabel = gpuName && (/^RTX/.test(gpuName) ? `GeForce ${gpuName}` : gpuName);
  const short = [gpuLabel, cpuShort, ram?.capacity && `${ram.capacity} GB`].filter(Boolean).join(' · ');
  // the card keeps this tier when another colour is picked on it (pickTier)
  return productCard({ ...p, pickTier: v.tier, price: v.price, fromPrice: false, short: short || p.short }, { pick: pick || v.color })
    .replaceAll(`product.html?id=${id}"`, `product.html?id=${id}&amp;tier=${encodeURIComponent(v.tier)}&amp;color=${encodeURIComponent(v.color)}"`);
}
// Pages (owner, 2026-11-28): every listing is a clean grid of 24 — four cards a row, six rows — with page numbers
// under it (no endless scrolling, no family headings in "All"). Any filter goes back to page 1.
function pagerHTML(pages) {
  if (pages <= 1) return '';
  const nums = [...new Set([1, page - 1, page, page + 1, pages].filter(n => n >= 1 && n <= pages))].sort((a, b) => a - b);
  const btn = (n, label = n, cls = '') => `<button type="button" class="pgn${n === page ? ' on' : ''}${cls}" data-page="${n}"${n === page ? ' aria-current="page"' : ''}${label !== n ? ` aria-label="${esc(String(label === '‹' ? t('pg.prev', 'Previous page') : t('pg.next', 'Next page')))}"` : ''}>${label}</button>`;
  let out = page > 1 ? btn(page - 1, '‹', ' pgn-arrow') : '<span class="pgn pgn-arrow off">‹</span>', last = 0;
  for (const n of nums) { if (n - last > 1) out += '<span class="pgn-gap">…</span>'; out += btn(n); last = n; }
  out += page < pages ? btn(page + 1, '›', ' pgn-arrow') : '<span class="pgn pgn-arrow off">›</span>';
  return `<nav class="pager" aria-label="${t('pg.label', 'Pages')}">${out}</nav>`;
}
function renderResults(reset = true) {
  const base = scope(), list = sorted(facet(base)), grid = $('[data-grid]');
  if (reset) { if (!keepPage) page = 1; keepPage = false; renderFilters(base); }
  const per = perPage();
  if (per !== PER) { page = Math.floor(((page - 1) * PER) / per) + 1; PER = per; }   // same first card after a resize
  // a last page of one short row joins the page before it (26 keyboards: one page, not 25 + 1)
  const cols = lastCols = gridCols(), rem = list.length % PER;
  const pages = Math.max(1, Math.ceil(list.length / PER) - (list.length > PER && rem > 0 && rem <= cols ? 1 : 0)); page = Math.min(Math.max(1, page), pages);
  const from = (page - 1) * PER, to = page === pages ? list.length : page * PER;
  const shown = list.slice(from, to), gap = shown.length ? (cols - (shown.length % cols)) % cols : 0;
  const html = shown.map((p, i) => finderCard(p).replace('style="--ca', `style="--i:${i};--ca`)).join('')
    // Ra himself, alive (owner, 2026-12-02: "add the mascot moving normally"); while this tile is on screen the
    // floating Ask Ra button steps aside, so there is never a second Ra
    + (gap ? `<div class="grid-fill" style="grid-column: span ${gap}"><span class="gf-ra">${kaSVG(gap > 1 ? 84 : 72)}</span>
      <div class="gf-copy"><b>${esc(tr('Not sure which one?', 'محتار في الاختيار؟'))}</b><p>${esc(tr('Tell Ra what you need: he compares them for you in seconds.', 'أخبر رع بما تحتاجه: يقارنها لك في ثوانٍ.'))}</p>
      <button type="button" class="btn btn-ghost btn-sm" data-fill-ra>${esc(tr('Help me choose', 'ساعدني في الاختيار'))}</button></div></div>` : '');
  // the list this grid is, for view_item_list / select_item (ui.js watchLists)
  grid.dataset.trackList = S.q ? 'Search results' : S.series ? `Series: ${S.series}` : S.cat ? `Shop: ${S.cat}` : 'Shop';
  grid.innerHTML = html;
  hydrateMedia(grid);
  watchFill(grid.querySelector('.grid-fill'));
  $('[data-count]').textContent = t('shop.count', '{n} products', { n: list.length.toLocaleString() });
  if (S.q && S.q !== renderResults.q) { renderResults.q = S.q; clearTimeout(renderResults.t); renderResults.t = setTimeout(() => track('search', { query: S.q.slice(0, 80), value: list.length }), 1200); }
  // one click to a whole family: "All · GeForce RTX 5090 · RTX 5080 · …" (counts follow the other filters)
  let bar = $('[data-fams]'); if (!bar) { $('[data-active]').insertAdjacentHTML('beforebegin', '<nav class="fam-bar" data-fams aria-label="Families"></nav>'); bar = $('[data-fams]'); }
  if (grouped()) {
    const fams = new Map();
    for (const p of base) { if (!passes(p, 'fam')) continue; const f = familyOf(p); if (f) fams.set(f.key, { ...f, n: (fams.get(f.key)?.n || 0) + 1 }); }
    const items = [...fams.values()].sort(familyCmp);
    // the chips filter in place, from the data already loaded: no page load (owner, 2026-11-28)
    bar.innerHTML = items.length > 1 ? `<button type="button" class="chip${S.fam ? '' : ' on'}" data-fam="">${t('shop.allFam', 'All')}</button>${items.map(f => `<button type="button" class="chip${S.fam === f.key ? ' on' : ''}" data-fam="${esc(f.key)}">${esc(f.label)}<small>${f.n}</small></button>`).join('')}` : '';
  } else bar.innerHTML = '';
  const more = $('[data-more]');
  if (!list.length) more.innerHTML = `<div class="empty">${glyph('eye', { size: 48 })}<p>${t('shop.none', 'Nothing matches these filters.')}</p><a class="btn btn-ghost" href="${link({ q: '', cat: '', series: '' })}">${t('shop.clear', 'Clear all filters')}</a></div>`;
  else more.innerHTML = pagerHTML(pages) + (pages > 1 ? `<span class="pgn-info">${t('shop.showing', 'Showing {a} of {b}', { a: `${(from + 1).toLocaleString()}–${to.toLocaleString()}`, b: list.length.toLocaleString() })}</span>` : '');
  const chips = [...Object.entries(S.pc).filter(([, v]) => v).map(([k, v]) => [`pc:${k}`, PC_FINDER[k][v][0]]), ...[...S.brands].map(b => [`brand:${b}`, b]), ...Object.entries(S.f).flatMap(([k, set]) => [...set].map(v => [`attr:${k}~${v}`, `${defOf(k) ? facetLabel(defOf(k)) : k}: ${valueLabel(v)}`])), S.min != null && ['min', `≥ ${S.min}`], S.max != null && ['max', `≤ ${S.max}`], S.stock && ['stock', t('stock.in', 'In stock')]].filter(Boolean);
  $('[data-active]').innerHTML = chips.map(([k, l]) => `<button class="chip on" data-rm-filter="${esc(k)}">${esc(l)} ${ICON.close}</button>`).join('');
  syncURL(); refreshPrices(grid);
}
// the help tile on screen: Ra waves hello once, and the floating Ask Ra button steps aside (only one Ra at a time)
let fillIO = null;
function watchFill(tile) {
  fillIO?.disconnect(); document.body.classList.remove('ra-in-grid');
  if (!tile || !('IntersectionObserver' in window)) return;
  let waved = false;
  fillIO = new IntersectionObserver(([e]) => {
    document.body.classList.toggle('ra-in-grid', e.isIntersecting);
    const ka = tile.querySelector('.ka');
    if (e.isIntersecting && !waved && ka) { waved = true; setTimeout(() => { ka.dataset.mood = 'wave'; setTimeout(() => { if (ka.dataset.mood === 'wave') ka.dataset.mood = 'idle'; }, 1600); }, 350); }
  }, { threshold: .35 });
  fillIO.observe(tile);
  tile.querySelector('[data-fill-ra]')?.addEventListener('pointerenter', () => { const ka = tile.querySelector('.ka'); if (ka && ka.dataset.mood === 'idle') ka.dataset.mood = 'point'; });
  tile.querySelector('[data-fill-ra]')?.addEventListener('pointerleave', () => { const ka = tile.querySelector('.ka'); if (ka && ka.dataset.mood === 'point') ka.dataset.mood = 'idle'; });
}
const all = () => { renderHead(); renderResults(); };
document.addEventListener('click', e => { if (e.target.closest('[data-fill-ra]')) document.querySelector('[data-kb-fab]')?.click(); });
// when the grid's column count changes (window, rotation, side panel), the page and the help tile follow
{ const g = $('[data-grid]'); let raf = 0;
  const check = () => { raf = 0; if (lastCols && gridCols() !== lastCols) renderResults(false); };
  const soon = () => { if (!raf) raf = requestAnimationFrame(check); };
  if (g && 'ResizeObserver' in window) new ResizeObserver(soon).observe(g); else addEventListener('resize', soon); }

document.addEventListener('input', e => {
  const el = e.target; if (!el.matches('[data-pmin],[data-pmax]')) return;
  const ph = el.closest('[data-ph]'), mn = +ph.querySelector('[data-pmin]').value, mx = +ph.querySelector('[data-pmax]').value, lo = Math.min(mn, mx), hi = Math.max(mn, mx);
  const bmin = $('[data-min]'), bmax = $('[data-max]'); if (bmin) bmin.value = lo; if (bmax) bmax.value = hi;
  const L0 = +ph.dataset.lo, H0 = +ph.dataset.hi, bars = ph.querySelectorAll('.ph-bars i');
  bars.forEach((b, i) => { const x0 = L0 + (H0 - L0) * i / bars.length, x1 = L0 + (H0 - L0) * (i + 1) / bars.length; b.classList.toggle('in', x1 >= lo && x0 <= hi); });
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.matches('[data-brand]')) { el.checked ? S.brands.add(el.dataset.brand) : S.brands.delete(el.dataset.brand); renderResults(); }
  else if (el.matches('[data-help]')) { S.pc[el.dataset.help] = el.value; renderResults(); const n = $('[data-help-count]'); if (n) n.textContent = $('[data-count]').textContent; }
  else if (el.matches('[data-attr]')) { const k = el.dataset.attr, set = (S.f[k] ||= new Set()); el.checked ? set.add(el.value) : set.delete(el.value); if (!set.size) delete S.f[k]; renderResults(); }
  else if (el.matches('[data-min]')) { S.min = el.value === '' ? null : +el.value; renderResults(); }
  else if (el.matches('[data-pmin],[data-pmax]')) { const ph = el.closest('[data-ph]'), lo = +ph.dataset.lo, hi = +ph.dataset.hi, mn = +ph.querySelector('[data-pmin]').value, mx = +ph.querySelector('[data-pmax]').value;
    S.min = Math.min(mn, mx) <= lo ? null : Math.min(mn, mx); S.max = Math.max(mn, mx) >= hi ? null : Math.max(mn, mx); renderResults(); }
  else if (el.matches('[data-max]')) { S.max = el.value === '' ? null : +el.value; renderResults(); }
  else if (el.matches('[data-stock]')) { S.stock = el.checked; renderResults(); }
  else if (el.matches('[data-sort]')) { S.sort = el.value; renderResults(); }
});
let deb;
$('[data-shop-q]').value = S.q;
$('[data-shop-q]').addEventListener('input', e => { clearTimeout(deb); deb = setTimeout(() => { S.q = e.target.value.trim(); all(); }, 160); });
$('[data-sort]').value = S.sort;
// a page or a family chip: the grid fades out, changes, and fades back in — data already in memory, nothing reloads
function smooth(change, toTop) {
  const grid = $('[data-grid]');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { change(); return; }
  grid.classList.add('swap');
  setTimeout(() => {
    change();
    requestAnimationFrame(() => grid.classList.remove('swap'));
    if (toTop) { const y = grid.getBoundingClientRect().top + scrollY - 140; if (scrollY > y) scrollTo({ top: y, behavior: 'smooth' }); }
  }, 180);
}
document.addEventListener('click', e => {
  const pg = e.target.closest('[data-page]');
  if (pg) { e.preventDefault(); const n = +pg.dataset.page; smooth(() => { page = n; renderResults(false); }, true); return; }
  const fam = e.target.closest('[data-fam]');
  if (fam) { e.preventDefault(); if ((fam.dataset.fam || '') === (S.fam || '')) return; smooth(() => { S.fam = fam.dataset.fam || ''; renderResults(); }); return; }
  const el = e.target.closest('[data-rm-filter],[data-more-btn],[data-open-filters],[data-close-filters],[data-all-brands],[data-clear-facet],[data-more-facet]'); if (!el) return;
  if (el.matches('[data-clear-facet]')) { e.preventDefault(); delete S.f[el.dataset.clearFacet]; renderResults(); return; }
  if (el.matches('[data-more-facet]')) { const k = el.dataset.moreFacet; openMore.has(k) ? openMore.delete(k) : openMore.add(k); renderResults(); return; }
  if (el.matches('[data-all-brands]')) { showAllBrands = true; renderResults(); return; }
  if (el.matches('[data-open-filters]')) $('[data-filters]').classList.add('open');
  else if (el.matches('[data-close-filters]')) $('[data-filters]').classList.remove('open');
  else { const k = el.dataset.rmFilter; if (k.startsWith('pc:')) { S.pc[k.slice(3)] = ''; return all(); } if (k.startsWith('brand:')) S.brands.delete(k.slice(6)); else if (k.startsWith('attr:')) { const [a, v] = k.slice(5).split('~'); S.f[a]?.delete(v); if (!S.f[a]?.size) delete S.f[a]; } else if (k === 'stock') S.stock = false; else S[k] = null; renderResults(); }
});
document.addEventListener('market:change', all);
all();
