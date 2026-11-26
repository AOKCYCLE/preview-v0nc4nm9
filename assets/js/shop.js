import { initPage, $, $$, t, L, esc, market, productCard, hydrateMedia, refreshPrices, mediaHTML, ICON, glyph, isAr } from './ui.js';
import { PRODUCTS, CATEGORIES, GROUPS, SERIES, catsFor, cat, stressCatalog, seriesProducts, PC_FINDER, pcMatches, GAME_REQ } from './catalog.js';
import { search } from './search.js';
import { ACCENT_HEX } from './art.js';
import { BRAND } from './config.js';

initPage();
const q = new URLSearchParams(location.search);
const stress = Math.min(20000, +q.get('stress') || 0);
const SOURCE = stress ? stressCatalog(stress) : PRODUCTS;
const S = {
  cat: q.get('cat') || '', series: q.get('series') || '', q: q.get('q') || '',
  brands: new Set((q.get('brand') || '').split(',').filter(Boolean)),
  min: q.get('min') ? +q.get('min') : null, max: q.get('max') ? +q.get('max') : null,
  stock: q.get('stock') === '1', sort: q.get('sort') || 'featured',
  // PC finder (Catalog menu): ?task=4k&game=pubg&gpu=5080&cpu=amd&feature=white&under=20000
  pc: Object.fromEntries(Object.keys(PC_FINDER).map(k => [k, PC_FINDER[k][q.get(k)] ? q.get(k) : ''])),
  help: q.get('help') === '1',
  // Attribute facets from the imported catalogue: ?f=Socket~AM5|VRAM~16 GB
  f: (q.get('f') || '').split('|').filter(Boolean).reduce((m, kv) => { const [k, v] = kv.split('~'); if (k && v) (m[k] ||= new Set()).add(v); return m; }, {}),
};
const PER = 24; let shown = PER;
const local = p => (p.price == null ? null : p.price * market().rate * (market().incl ? 1 + market().vat : 1));

function scope() {
  let list = SOURCE;
  if (S.cat) { const c = catsFor(S.cat); list = list.filter(p => c.includes(p.cat)); }
  if (S.series) list = list.filter(p => p.series === S.series);
  if (Object.values(S.pc).some(Boolean)) list = list.filter(p => pcMatches(p, S.pc));
  if (S.q) list = search(S.q, list);
  return list;
}
const attrOk = p => Object.entries(S.f).every(([k, set]) => !set.size || set.has(String(p.filters?.[k] ?? p.specs?.[k] ?? '')));
const facet = list => list.filter(p => (!S.brands.size || S.brands.has(p.brand)) && attrOk(p) && (!S.stock || p.stock === 'in' || p.stock === 'low')
  && (S.min == null || (local(p) ?? -1) >= S.min) && (S.max == null || (local(p) ?? Infinity) <= S.max));
const RANK = p => (p.series ? 4 : 0) + (p.tags?.includes('best') ? 2 : 0) + (p.tags?.includes('new') ? 1 : 0);
function sorted(list) {
  const l = [...list];
  switch (S.sort) {
    case 'price-asc': return l.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    case 'price-desc': return l.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    case 'name': return l.sort((a, b) => a.name.localeCompare(b.name));
    case 'new': return l.sort((a, b) => (b.tags?.includes('new') ? 1 : 0) - (a.tags?.includes('new') ? 1 : 0));
    default: return S.q ? l : l.sort((a, b) => RANK(b) - RANK(a));
  }
}
function link(over = {}) {
  // (attribute facets are category-specific, so category links drop them)
  const o = { cat: S.cat, series: S.series, q: S.q, sort: S.sort === 'featured' ? '' : S.sort, ...over }, u = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v) u.set(k, v);
  if (stress) u.set('stress', stress);
  return 'shop.html' + (u.toString() ? `?${u}` : '');
}
function syncURL() {
  const u = new URLSearchParams(link().split('?')[1] || '');
  if (S.brands.size) u.set('brand', [...S.brands].join(','));
  if (S.min != null) u.set('min', S.min); if (S.max != null) u.set('max', S.max); if (S.stock) u.set('stock', '1');
  const f = Object.entries(S.f).flatMap(([k, set]) => [...set].map(v => `${k}~${v}`)); if (f.length) u.set('f', f.join('|'));
  for (const [k, v] of Object.entries(S.pc)) if (v) u.set(k, v);
  if (S.help) u.set('help', '1');
  history.replaceState(null, '', `?${u}`);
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
  document.title = `${S.cat === 'luxury-phones' && c && !s && !S.q ? L(c) : $('[data-shop-title]').textContent} — ${BRAND.name}`;
  const sep = '<span aria-hidden="true">/</span>';
  const crumbs = [`<a href="index.html">${t('crumb.home', 'Home')}</a>`, `<a href="shop.html">${t('shop.eyebrow', 'Shop')}</a>`];
  if (c?.group) crumbs.push(`<a href="${link({ cat: c.group, series: '', q: '' })}">${L(GROUPS[c.group])}</a>`);
  if (c || s) crumbs.push(`<span>${esc(s ? L(s, 'name') : L(c))}</span>`);
  $('[data-crumbs]').innerHTML = crumbs.join(sep);
  const banner = $('[data-series-banner]');
  if (S.help && !s) { banner.innerHTML = helpHTML(); return; }
  if (s) {
    const hero = seriesProducts(S.series).find(p => p.tags?.includes('best')) || seriesProducts(S.series).at(-1);
    banner.innerHTML = `<div class="series-banner" style="--ca:${ACCENT_HEX[s.accent]}"><div style="display:grid;gap:16px">
      <p class="eyebrow">${glyph(s.glyph, { size: 18 })}${esc(L(s, 'name'))}</p><ul class="pan-hl" style="--sa:${ACCENT_HEX[s.accent]}">${(isAr() ? s.highlightsAr : s.highlights).map(h => `<li>${ICON.check}<span>${esc(h)}</span></li>`).join('')}</ul>
      ${hero?.price ? `<div><a class="btn btn-gold" href="configure.html?preset=${hero.id}">${t('cta.customize', 'Customise')} ${ICON.arrow}</a></div>` : ''}</div>
      ${hero ? mediaHTML(hero.media, { size: 820, alt: hero.name }) : ''}</div>`;
    hydrateMedia(banner);
  } else banner.innerHTML = '';
}

// "Help me choose": three questions → finder filters (same rules as the Catalog menu).
function helpHTML() {
  const opt = (k, list, all) => `<label class="hc-q"><span>${all}</span><select data-help="${k}"><option value="">${t('hc.any', 'No preference')}</option>${list.map(v => `<option value="${v}" ${S.pc[k] === v ? 'selected' : ''}>${esc(t(`finder.${k}.${v}`, PC_FINDER[k][v][0]))}</option>`).join('')}</select></label>`;
  return `<div class="help-chooser"><div><p class="eyebrow">${t('mc.help', 'Help me choose')}</p><h2 class="h-3 ink">${t('hc.title', 'Three questions, then the PCs that fit.')}</h2></div>
    <div class="hc-grid">${opt('task', Object.keys(PC_FINDER.task), t('hc.use', 'What will you use it for?'))}${opt('game', Object.keys(PC_FINDER.game), t('hc.game', 'Which game matters most?'))}${opt('under', Object.keys(PC_FINDER.under), t('hc.budget', 'What is your budget?'))}</div>
    <p class="muted small" data-help-count></p></div>`;
}
function renderFilters(base) {
  const all = S.q ? search(S.q, SOURCE) : SOURCE;
  const countIn = id => { const c = catsFor(id); return all.filter(p => c.includes(p.cat)).length; };
  const groups = Object.entries(GROUPS).map(([g, G]) =>
    `<a class="f-cat${S.cat === g ? ' on' : ''}" href="${link({ cat: g, series: '' })}"><span>${L(G)}</span><em>${countIn(g)}</em></a>` +
    CATEGORIES.filter(c => c.group === g).map(c => `<a class="f-cat sub${S.cat === c.id ? ' on' : ''}" href="${link({ cat: c.id, series: '' })}"><span>${L(c)}</span><em>${countIn(c.id)}</em></a>`).join('')).join('');
  const brands = [...base.reduce((m, p) => m.set(p.brand, (m.get(p.brand) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
  $('[data-filters]').innerHTML = `
    <div class="f-head"><strong>${t('shop.filters', 'Filters')}</strong><button class="icon-btn" data-close-filters aria-label="Close">${ICON.close}</button></div>
    <div class="f-group"><h4>${t('shop.category', 'Category')}</h4><a class="f-cat${!S.cat && !S.series ? ' on' : ''}" href="${link({ cat: '', series: '' })}"><span>${t('shop.all', 'All products')}</span><em>${all.length}</em></a>${groups}</div>
    <div class="f-group"><h4>${t('shop.series', 'Series')}</h4>${Object.entries(SERIES).map(([k, s]) => `<a class="f-cat${S.series === k ? ' on' : ''}" href="${link({ series: k, cat: '' })}"><span style="display:inline-flex;gap:8px;align-items:center;color:${ACCENT_HEX[s.accent]}">${glyph(s.glyph, { size: 14 })}<span style="color:var(--text)">${esc(L(s, 'name'))}</span></span><em>${seriesProducts(k).length}</em></a>`).join('')}</div>
    ${brands.length > 1 ? `<div class="f-group"><h4>${t('shop.brand', 'Brand')}</h4>${brands.slice(0, showAllBrands ? 99 : 14).map(([b, n]) => `<label class="check"><input type="checkbox" data-brand="${esc(b)}" ${S.brands.has(b) ? 'checked' : ''}><span>${esc(b)}</span><em>${n}</em></label>`).join('')}${brands.length > 14 && !showAllBrands ? `<button class="f-more" data-all-brands>${t('shop.moreBrands', 'Show all {n} brands', { n: brands.length })}</button>` : ''}</div>` : ''}
    ${attrFacets(base)}
    <div class="f-group"><h4>${t('shop.price', 'Price')} (${market().cur})</h4><div class="range-row"><input type="number" inputmode="numeric" min="0" placeholder="${t('shop.min', 'Min')}" data-min value="${S.min ?? ''}"><input type="number" inputmode="numeric" min="0" placeholder="${t('shop.max', 'Max')}" data-max value="${S.max ?? ''}"></div></div>
    <div class="f-group"><h4>${t('shop.avail', 'Availability')}</h4><label class="check"><input type="checkbox" data-stock ${S.stock ? 'checked' : ''}><span>${t('stock.in', 'In stock')}</span></label></div>`;
}

// Facet groups appear when one component category is selected (values come from product.filters).
let showAllBrands = false;
const FACET_ORDER = ['Socket', 'CPU generation', 'Cores', 'Chipset', 'Form factor', 'Memory', 'Capacity', 'Speed', 'GPU chipset', 'VRAM', 'Chipset maker',
  'Interface', 'Cooling type', 'Radiator', 'Wattage', 'Efficiency', 'Max radiator', 'Fan size', 'RGB', 'Colour', 'Type'];
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true });
function attrFacets(base) {
  if (!S.cat || GROUPS[S.cat]) return '';
  const keys = new Map();
  for (const p of base) for (const [k, v] of Object.entries(p.filters || {})) { const m = keys.get(k) || new Map(); m.set(String(v), (m.get(String(v)) || 0) + 1); keys.set(k, m); }
  return [...keys].filter(([, m]) => m.size > 1 || S.f[[...m.keys()][0]]).sort((a, b) => (FACET_ORDER.indexOf(a[0]) + 99) % 99 - (FACET_ORDER.indexOf(b[0]) + 99) % 99)
    .map(([k, m]) => `<div class="f-group" data-facet="${esc(k)}"><details ${S.f[k]?.size || m.size <= 8 ? 'open' : ''}><summary><h4>${esc(t('facet.' + k, k))}</h4><em class="muted small">${m.size}</em></summary>${[...m].sort((a, b) => natural(a[0], b[0])).map(([v, n]) =>
      `<label class="check"><input type="checkbox" data-attr="${esc(k)}" value="${esc(v)}" ${S.f[k]?.has(v) ? 'checked' : ''}><span>${esc(v)}</span><em>${n}</em></label>`).join('')}</details></div>`).join('');
}

let sentinelIO;
function renderResults(reset = true) {
  const base = scope(), list = sorted(facet(base)), grid = $('[data-grid]');
  if (reset) { shown = PER; renderFilters(base); }
  const from = reset ? 0 : grid.children.length;
  const html = list.slice(from, shown).map((p, i) => productCard(p).replace('style="--ca', `style="--i:${i};--ca`)).join('');
  if (reset) grid.innerHTML = html; else grid.insertAdjacentHTML('beforeend', html);
  hydrateMedia(grid);
  $('[data-count]').textContent = t('shop.count', '{n} products', { n: list.length.toLocaleString() });
  const more = $('[data-more]');
  if (!list.length) more.innerHTML = `<div class="empty">${glyph('eye', { size: 48 })}<p>${t('shop.none', 'Nothing matches these filters.')}</p><a class="btn btn-ghost" href="${link({ q: '', cat: '', series: '' })}">${t('shop.clear', 'Clear all filters')}</a></div>`;
  else if (shown < list.length) more.innerHTML = `<div class="bar"><i style="transform:scaleX(${shown / list.length})"></i></div><span>${t('shop.showing', 'Showing {a} of {b}', { a: Math.min(shown, list.length).toLocaleString(), b: list.length.toLocaleString() })}</span><button class="btn btn-sm btn-ghost" data-more-btn>${t('shop.more', 'Load more')}</button><span data-sentinel></span>`;
  else more.innerHTML = list.length > PER ? `<span>${t('shop.end', 'You have seen all {n}.', { n: list.length.toLocaleString() })}</span>` : '';
  sentinelIO?.disconnect();
  const sen = $('[data-sentinel]');
  if (sen) { sentinelIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { shown += PER; renderResults(false); } }, { rootMargin: '600px' }); sentinelIO.observe(sen); }
  const chips = [...Object.entries(S.pc).filter(([, v]) => v).map(([k, v]) => [`pc:${k}`, PC_FINDER[k][v][0]]), ...[...S.brands].map(b => [`brand:${b}`, b]), ...Object.entries(S.f).flatMap(([k, set]) => [...set].map(v => [`attr:${k}~${v}`, `${k}: ${v}`])), S.min != null && ['min', `≥ ${S.min}`], S.max != null && ['max', `≤ ${S.max}`], S.stock && ['stock', t('stock.in', 'In stock')]].filter(Boolean);
  $('[data-active]').innerHTML = chips.map(([k, l]) => `<button class="chip on" data-rm-filter="${esc(k)}">${esc(l)} ${ICON.close}</button>`).join('');
  syncURL(); refreshPrices(grid);
}
const all = () => { renderHead(); renderResults(); };

document.addEventListener('change', e => {
  const el = e.target;
  if (el.matches('[data-brand]')) { el.checked ? S.brands.add(el.dataset.brand) : S.brands.delete(el.dataset.brand); renderResults(); }
  else if (el.matches('[data-help]')) { S.pc[el.dataset.help] = el.value; renderResults(); const n = $('[data-help-count]'); if (n) n.textContent = $('[data-count]').textContent; }
  else if (el.matches('[data-attr]')) { const k = el.dataset.attr, set = (S.f[k] ||= new Set()); el.checked ? set.add(el.value) : set.delete(el.value); if (!set.size) delete S.f[k]; renderResults(); }
  else if (el.matches('[data-min]')) { S.min = el.value === '' ? null : +el.value; renderResults(); }
  else if (el.matches('[data-max]')) { S.max = el.value === '' ? null : +el.value; renderResults(); }
  else if (el.matches('[data-stock]')) { S.stock = el.checked; renderResults(); }
  else if (el.matches('[data-sort]')) { S.sort = el.value; renderResults(); }
});
let deb;
$('[data-shop-q]').value = S.q;
$('[data-shop-q]').addEventListener('input', e => { clearTimeout(deb); deb = setTimeout(() => { S.q = e.target.value.trim(); all(); }, 160); });
$('[data-sort]').value = S.sort;
document.addEventListener('click', e => {
  const el = e.target.closest('[data-rm-filter],[data-more-btn],[data-open-filters],[data-close-filters],[data-all-brands]'); if (!el) return;
  if (el.matches('[data-all-brands]')) { showAllBrands = true; renderResults(); return; }
  if (el.matches('[data-more-btn]')) { shown += PER; renderResults(false); }
  else if (el.matches('[data-open-filters]')) $('[data-filters]').classList.add('open');
  else if (el.matches('[data-close-filters]')) $('[data-filters]').classList.remove('open');
  else { const k = el.dataset.rmFilter; if (k.startsWith('pc:')) { S.pc[k.slice(3)] = ''; return all(); } if (k.startsWith('brand:')) S.brands.delete(k.slice(6)); else if (k.startsWith('attr:')) { const [a, v] = k.slice(5).split('~'); S.f[a]?.delete(v); if (!S.f[a]?.size) delete S.f[a]; } else if (k === 'stock') S.stock = false; else S[k] = null; renderResults(); }
});
document.addEventListener('market:change', all);
all();
