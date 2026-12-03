// Series showcase on shop.html?series=… (owner, 2026-11-29: "when i click view series not loading alot and make it more
// premium interactive not ugly as per My website with keeping same way"). The same language as the home page's series
// panel — the series' real case photo on the photo stage (drag to turn), its colour, its models — but interactive:
// pick a model, a tier and a colour and the photo, parts and price follow at once, then compare the whole series side
// by side. No 3D render here (it loaded three.js before anything showed): only the makers' photos, the first angle first.
import { esc, money, taxNote, refreshPrices, glyph, ICON, L, t, tr, reduceMotion, animateNumber, mediaHTML, hydrateMedia } from './ui.js?v=ac1295c2f0';
import { SERIES, seriesProducts, TIERS } from './catalog.js?v=ac1295c2f0';
import { part, fullName } from './parts.js?v=ac1295c2f0';
import { ACCENT_HEX } from './art.js?v=ac1295c2f0';
import { stageHTML, mountStage } from './photostage.js?v=ac1295c2f0';
import { inCmp } from './compare.js?v=ac1295c2f0';   // ui.js handles the [data-cmp] buttons

const COLOUR = { black: ['#16181C', tr('Black', 'أسود')], white: ['#F1F1EE', tr('White', 'أبيض')] };
const models = k => seriesProducts(k).filter(p => p.build || p.family);
// a model's tab shows the price of the build it opens on, its cheapest black (2026-12-03, the tabs run cheapest first)
const tabPrice = p => (p.family ? p.family.default.price : p.price);
export const hasShowcase = k => !!SERIES[k] && models(k).length > 0;

const tiersOf = p => (p.family ? [...new Set(p.family.variants.map(v => v.tier))] : []);
const coloursOf = (p, tier) => (p.family ? [...new Set(p.family.variants.filter(v => !tier || v.tier === tier).map(v => v.color))] : []);
const pick = (p, tier, colour) => {
  if (!p.family) return { price: p.price, photo: p.photo, build: p.build, media: p.media };
  const vs = p.family.variants;
  return vs.find(v => v.tier === tier && v.color === colour) || vs.find(v => v.tier === tier) || p.family.default;
};
const cap = c => (c == null ? '' : c < 1 ? `${Math.round(c * 1000)} GB` : c < 50 ? `${c} TB` : c >= 1000 ? `${+(c / 1000).toFixed(1)} TB` : `${c} GB`);
const specs = b => {
  const g = part('gpu', b.gpu), c = part('cpu', b.cpu), r = part('ram', b.ram), s = part('storage', b.storage), k = part('cooling', b.cooling);
  return [
    ['gpu', tr('Graphics', 'الرسوميات'), g ? `${g.chip || fullName(g)}` : '', g?.vram ? `${g.vram} GB` : ''],
    ['cpu', tr('Processor', 'المعالج'), c ? fullName(c).replace(/^(AMD|Intel)\s+/, '').replace(/\s+(Desktop\s+)?Processor.*$/i, '').replace(/,.*$/, '') : '', c?.cores ? `${c.cores} ${tr('cores', 'نواة')}` : ''],
    ['ram', tr('Memory', 'الذاكرة'), r ? `${r.capacity} GB` : '', r?.speed ? `DDR5-${r.speed}` : 'DDR5'],
    ['ssd', tr('Storage', 'التخزين'), s ? cap(s.capacity) : '', 'NVMe'],
    ['cool', tr('Cooling', 'التبريد'), k ? (k.type === 'aio' ? `${k.rad || 360} mm ${tr('liquid', 'سائل')}` : tr('Air', 'هوائي')) : '', ''],
  ];
};
const IC = {
  gpu: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  ram: '<rect x="3" y="8" width="18" height="7" rx="1"/><path d="M6 15v2M10 15v2M14 15v2M18 15v2"/>',
  ssd: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8 7h8M8 11h8M12 17h.01"/>',
  cool: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4c2 3 2 5 0 6M20 12c-3 2-5 2-6 0M12 20c-2-3-2-5 0-6M4 12c3-2 5-2 6 0"/>',
};
const ic = k => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

function ensureStyles() {
  if (document.querySelector('link[data-ssx-css]')) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/series-showcase.css', import.meta.url).href; l.dataset.ssxCss = '';
  document.head.append(l);
}

const stage = (v, name) => (v.photo ? stageHTML(v.photo, { alt: name }) : mediaHTML(v.media, { size: 900, alt: name }));
const infoHTML = (p, tier, colour) => {
  const v = pick(p, tier, colour), tiers = tiersOf(p), cols = coloursOf(p, tier);
  const q = p.family ? `&tier=${encodeURIComponent(tier)}&color=${encodeURIComponent(colour)}` : '';
  return `
    <p class="ssx-short"><bdi>${esc(p.short || '')}</bdi></p>
    <h2 class="ssx-model"><bdi>${esc(p.name)}</bdi>${p.family && tier ? ` <span>${esc(TIERS[tier] || tier)}</span>` : ''}</h2>
    ${tiers.length > 1 ? `<div class="ssx-tiers" role="radiogroup" aria-label="${esc(tr('Tier', 'الفئة'))}">${tiers.map(x => `<button type="button" role="radio" aria-checked="${x === tier}" data-ssx-tier="${esc(x)}">${esc(TIERS[x] || x)}</button>`).join('')}</div>` : ''}
    <ul class="ssx-specs">${specs(v.build).filter(s => s[2]).map(([k, h, a, b]) => `<li>${ic(k)}<span><small>${esc(h)}</small><b><bdi>${esc(a)}</bdi></b>${b ? `<em><bdi>${esc(b)}</bdi></em>` : ''}</span></li>`).join('')}</ul>
    ${cols.length > 1 ? `<div class="ssx-colours"><small>${esc(tr('Colour', 'اللون'))}</small>${cols.map(c => `<button type="button" class="ssx-sw" data-ssx-colour="${esc(c)}" aria-pressed="${c === colour}" title="${esc(COLOUR[c]?.[1] || c)}" style="--sw:${COLOUR[c]?.[0] || '#888'}"><i></i><span>${esc(COLOUR[c]?.[1] || c)}</span></button>`).join('')}</div>` : ''}
    <div class="ssx-buy">
      <span class="ssx-price">${v.price == null ? `<strong>${esc(t('price.quote', 'Price on request'))}</strong>` : `<strong data-ssx-price data-price="${v.price}">${money(v.price)}</strong><small data-tax-note>${esc(taxNote())}</small>`}</span>
      <span class="ssx-ctas">${p.series === 'elixir'     // ELIXIR is sold as built: its builds page, not the configurator
          ? `<a class="btn btn-gold" href="elixir.html">${esc(t('cc.explore', 'Choose your colours'))} ${ICON.arrow}</a>`
          : `<a class="btn btn-gold" href="configure.html?preset=${encodeURIComponent(p.id)}${q}">${esc(t('cta.customize', 'Customise'))} ${ICON.arrow}</a>`}
        <a class="btn btn-ghost" href="product.html?id=${encodeURIComponent(p.id)}">${esc(tr('Details', 'التفاصيل'))}</a>
        <button class="card-cmp ssx-cmp" type="button" data-cmp="${esc(p.id)}" aria-pressed="${inCmp(p.id)}" aria-label="${esc(tr('Compare', 'قارن'))}: ${esc(p.name)}" title="${esc(tr('Add to compare', 'أضف إلى المقارنة'))}">${ICON.chart}</button></span>
    </div>`;
};

export function showcaseHTML(k) {
  ensureStyles();
  const s = SERIES[k], list = models(k), first = list.find(p => p.photo) || list[0];
  const tier = first.family ? first.tier : '', colour = first.family ? first.color : '';
  const rows = [[tr('Graphics', 'الرسوميات'), 0], [tr('Processor', 'المعالج'), 1], [tr('Memory', 'الذاكرة'), 2], [tr('Storage', 'التخزين'), 3], [tr('Cooling', 'التبريد'), 4]];
  const sp = p => specs((p.family ? p.family.default : p).build);
  return `
  <section class="ssx" style="--sa:${ACCENT_HEX[s.accent] || ACCENT_HEX.gold}" data-ssx="${esc(k)}" aria-label="${esc(L(s, 'name'))}">
    <div class="ssx-models" role="tablist" aria-label="${esc(tr('Models', 'الطرازات'))}">
      ${list.map(p => `<button type="button" role="tab" aria-selected="${p === first}" data-ssx-model="${esc(p.id)}"><b><bdi>${esc(p.name)}</bdi></b>${p.price == null ? '' : `<small data-price="${tabPrice(p)}">${money(tabPrice(p))}</small>`}</button>`).join('')}
    </div>
    <div class="ssx-main">
      <div class="ssx-stage"><span class="ssx-ring" aria-hidden="true"></span><span class="ssx-glyph" aria-hidden="true">${glyph(s.glyph, { size: 26 })}</span><div class="ssx-stage-in" data-ssx-stage>${stage(pick(first, tier, colour), first.name)}</div></div>
      <div class="ssx-info" data-ssx-info data-model="${esc(first.id)}" data-tier="${esc(tier)}" data-colour="${esc(colour)}">${infoHTML(first, tier, colour)}</div>
    </div>
    ${list.length > 1 ? `<details class="ssx-cmpt">
      <summary><span>${esc(tr(`Compare the ${L(s, 'name')} series`, `قارن سلسلة ${L(s, 'name')}`))}</span>${ICON.chev || ''}</summary>
      <div class="ssx-table-wrap"><table class="ssx-table">
        <thead><tr><th scope="col"><span class="sr-only">${esc(tr('Part', 'القطعة'))}</span></th>${list.map(p => `<th scope="col"><a href="product.html?id=${encodeURIComponent(p.id)}"><bdi>${esc(p.name)}</bdi></a></th>`).join('')}</tr></thead>
        <tbody>${rows.map(([h, i]) => `<tr><th scope="row">${esc(h)}</th>${list.map(p => { const x = sp(p)[i]; return `<td><bdi>${esc(x[2])}</bdi>${x[3] ? `<small><bdi>${esc(x[3])}</bdi></small>` : ''}</td>`; }).join('')}</tr>`).join('')}
          <tr class="ssx-row-price"><th scope="row">${esc(tr('From', 'ابتداءً من'))}</th>${list.map(p => `<td>${p.price == null ? esc(t('price.quote', 'Price on request')) : `<b data-price="${p.price}">${money(p.price)}</b>`}</td>`).join('')}</tr>
        </tbody></table></div>
    </details>` : ''}
  </section>`;
}

export function mountShowcase(root) {
  const box = root.querySelector('[data-ssx]'); if (!box) return;
  const k = box.dataset.ssx, list = models(k), info = box.querySelector('[data-ssx-info]'), stg = box.querySelector('[data-ssx-stage]');
  mountStage(stg.querySelector('[data-ps3]')); hydrateMedia(stg);
  requestAnimationFrame(() => box.classList.add('is-ready'));
  let lastPrice = null;
  const show = (id, tier, colour, photoChanged) => {
    const p = list.find(x => x.id === id); if (!p) return;
    if (p.family) {
      const tiers = tiersOf(p); if (!tiers.includes(tier)) tier = p.tier;
      const cols = coloursOf(p, tier); if (!cols.includes(colour)) colour = cols.includes(p.color) ? p.color : cols[0];
    }
    const v = pick(p, tier, colour), prevPrice = info.querySelector('[data-ssx-price]')?.dataset.price;
    info.dataset.model = id; info.dataset.tier = tier || ''; info.dataset.colour = colour || '';
    const swapInfo = () => {
      info.innerHTML = infoHTML(p, tier, colour); refreshPrices(info);
      const el = info.querySelector('[data-ssx-price]');
      if (el && prevPrice && v.price != null && !reduceMotion) { el.textContent = money(+prevPrice); animateNumber(el, v.price, x => money(x)); }
      info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
    };
    swapInfo();
    if (photoChanged) {
      const next = document.createElement('div'); next.className = 'ssx-stage-in in'; next.dataset.ssxStage = ''; next.innerHTML = stage(v, p.name);
      const old = box.querySelector('[data-ssx-stage]'); old.classList.add('out'); old.removeAttribute('data-ssx-stage');
      old.after(next); mountStage(next.querySelector('[data-ps3]')); hydrateMedia(next);
      setTimeout(() => old.remove(), reduceMotion ? 0 : 520);
    }
    lastPrice = v.price;
  };
  box.addEventListener('click', e => {
    const m = e.target.closest('[data-ssx-model]');
    if (m) {
      box.querySelectorAll('[data-ssx-model]').forEach(b => b.setAttribute('aria-selected', String(b === m)));
      const p = list.find(x => x.id === m.dataset.ssxModel);
      return show(p.id, p.family ? p.tier : '', p.family ? p.color : '', true);
    }
    const tierBtn = e.target.closest('[data-ssx-tier]');
    if (tierBtn) { const p = list.find(x => x.id === info.dataset.model); const before = pick(p, info.dataset.tier, info.dataset.colour); const after = pick(p, tierBtn.dataset.ssxTier, info.dataset.colour); return show(p.id, tierBtn.dataset.ssxTier, info.dataset.colour, before.photo?.src !== after.photo?.src); }
    const sw = e.target.closest('[data-ssx-colour]');
    if (sw) { const p = list.find(x => x.id === info.dataset.model); return show(p.id, info.dataset.tier, sw.dataset.ssxColour, true); }
  });
  document.addEventListener('market:change', () => refreshPrices(box));
  void lastPrice;
}
