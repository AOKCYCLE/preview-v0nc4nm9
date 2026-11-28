// Home page: "News. The world of SEKHEM" — gaming, hardware and AI headlines (data/news.json, refreshed by serve.py
// every 6 hours via tools/news/fetch_news.py). Each card links to the original article; the artwork is our own
// studio tile with a real product photo that matches the topic, never the publisher's image.
// Every brand the shop sells has its own stories (fetch_news.py → "brands"): the brand row filters the cards, and a
// story about a brand is illustrated with one of that brand's own products.
import { $, esc, isAr, t } from './ui.js?v=34357db8ac';
import { PRODUCTS, CUT } from './catalog.js?v=34357db8ac';
import { BRAND } from './config.js?v=34357db8ac';

const TABS = [['all', 'Recommended', 'nw.rec'], ['gaming', 'Gaming', 'nw.gaming'], ['hardware', 'Hardware', 'nw.hardware'], ['ai', 'AI', 'nw.ai'], ['latest', 'All news', 'nw.latest']];
const TILE = { gaming: ['#2a2418', '#C8A96E'], hardware: ['#1d1f24', '#D9DBE0'], ai: ['#16241f', '#2F8A63'] };
// topic → which real product photo illustrates it
const ART = [[/\b(gpu|rtx|geforce|radeon|graphics|driver)\b/i, 'gpu-'], [/\b(monitor|oled|display)\b/i, 'monitor-'],  [/\b(ram|ddr5|memory)\b/i, 'ram-'], [/\b(ssd|nvme|storage|microsd)\b/i, 'storage-'], [/\b(cool|liquid|water)/i, 'cooler-'], [/\b(cpu|ryzen|intel|core ultra|motherboard)\b/i, 'mobo-'],
  [/\b(case|chassis|build)\b/i, 'case-'], [/./, 'gpu-']];

const withPhoto = PRODUCTS.filter(p => CUT[p.id] && !CUT[p.id].scene);
const pool = prefix => withPhoto.filter(p => p.id.startsWith(prefix));
function artFor(item, i, brand) {
  const hay = `${item.title} ${item.blurb}`, b = brand || item.brands?.[0];
  let list = [];
  if (b) {                                       // the brand's own product, on topic when it has one
    const mine = withPhoto.filter(p => p.brand === b);
    for (const [rx, prefix] of ART) if (rx.test(hay) && (list = mine.filter(p => p.id.startsWith(prefix))).length) break;
    if (!list.length) list = mine;
  }
  if (!list.length) for (const [rx, prefix] of ART) if (rx.test(hay) && (list = pool(prefix)).length) break;
  const p = list[(i * 7 + item.title.length) % list.length];
  return p ? (CUT[p.id].card || CUT[p.id]).src : '';
}
const ago = iso => {
  const h = Math.max(1, Math.round((Date.now() - new Date(iso)) / 36e5));
  return h < 24 ? t('nw.hours', '{n} h ago', { n: h }) : t('nw.days', '{n} d ago', { n: Math.round(h / 24) });
};

export async function mountNews() {
  const root = $('[data-news]'); if (!root) return;
  let data;
  try { data = await (await fetch('data/news.json', { cache: 'no-cache' })).json(); } catch { return; }
  const items = (data.items || []).map((x, i) => ({ ...x, brands: x.brands || [], i }));
  if (!items.length) { root.hidden = true; return; }
  // brands in the order the shop carries them most, each with at least one story
  const brands = Object.keys(data.brands || {}).filter(b => items.some(x => x.brands.includes(b)));
  // Recommended: the newest stories, never more than two about one brand in a row of twelve
  const recommended = () => {
    const out = [], per = new Map();
    for (const x of items) {
      const b = x.brands[0]; if (b && (per.get(b) || 0) >= 2) continue;
      if (b) per.set(b, (per.get(b) || 0) + 1); out.push(x); if (out.length >= 12) break;
    }
    return out;
  };
  const pick = sel => (sel.brand ? items.filter(x => x.brands.includes(sel.brand))
    : sel.tab === 'latest' ? items : sel.tab === 'all' ? recommended() : items.filter(x => x.tags.includes(sel.tab))).slice(0, sel.brand ? 24 : 12);
  const topic = x => (x.tags.includes('hardware') ? 'hardware' : x.tags[0]);
  const card = (x, brand) => {
    const [a, b] = TILE[topic(x)] || TILE.gaming, src = artFor(x, x.i, brand);
    const who = brand || x.brands[0];
    return `<a class="nw-card" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">
      <span class="nw-art" style="--s1:${a};--s2:${b}">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : ''}<em>${esc(who || t('nw.' + topic(x), topic(x)))}</em></span>
      <span class="nw-meta"><b>${esc(x.source)}</b> · ${ago(x.date)}</span>
      <strong class="nw-title">${esc(x.title)}</strong>
      <span class="nw-blurb">${esc(x.blurb)}</span>
      <span class="nw-more">${t('nw.read', 'Read on {source}', { source: esc(x.source) })} ↗</span></a>`;
  };
  root.innerHTML = `<div class="container">
    <header class="nw-head"><h2 class="h-1 ink">${t('nw.title', 'News.')} <span class="nw-dim">${t('nw.world', 'The world of {brand}', { brand: esc(BRAND.name) })}</span></h2>
      <p class="muted">${t('nw.lead2', 'Gaming, hardware and AI, and the latest from every brand we carry. Updated through the day.')}</p>
      <div class="nw-tabs" role="tablist">${TABS.map(([k, l, key], i) => `<button role="tab" aria-selected="${i === 0}" data-nw="${k}">${t(key, l)}</button>`).join('')}</div>
      ${brands.length ? `<div class="nw-brands" role="group" aria-label="${t('nw.byBrand', 'News by brand')}"><span class="nw-brands-l">${t('nw.brands', 'Brands')}</span>${brands.map(b =>
        `<button type="button" aria-pressed="false" data-nw-brand="${esc(b)}">${esc(b)}</button>`).join('')}</div>` : ''}</header>
    <div class="nw-row" data-nw-row></div>
    <p class="nw-note muted small">${t('nw.note', 'Headlines link to the original publishers. Updated {when}.', { when: new Date(data.updated).toLocaleString(isAr() ? 'ar-AE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }) })}</p></div>`;
  const row = $('[data-nw-row]', root), sel = { tab: 'all', brand: null };
  const show = () => { row.innerHTML = pick(sel).map(x => card(x, sel.brand)).join(''); row.scrollTo({ left: 0 }); };
  root.addEventListener('click', e => {
    const br = e.target.closest('[data-nw-brand]');
    if (br) {
      sel.brand = sel.brand === br.dataset.nwBrand ? null : br.dataset.nwBrand;   // a second tap clears the brand
      root.querySelectorAll('[data-nw-brand]').forEach(x => x.setAttribute('aria-pressed', x.dataset.nwBrand === sel.brand));
      return show();
    }
    const b = e.target.closest('[data-nw]'); if (!b) return;
    sel.tab = b.dataset.nw; sel.brand = null;
    root.querySelectorAll('[data-nw]').forEach(x => x.setAttribute('aria-selected', x === b));
    root.querySelectorAll('[data-nw-brand]').forEach(x => x.setAttribute('aria-pressed', 'false'));
    show();
  });
  show();
}
