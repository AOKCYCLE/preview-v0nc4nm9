// Home page: "News. The world of SEKHEM" — gaming, hardware and AI headlines (data/news.json, refreshed by serve.py
// every 6 hours via tools/news/fetch_news.py). Each card links to the original article; the artwork is our own
// studio tile with a real product photo that matches the topic, never the publisher's image.
import { $, esc, isAr } from './ui.js';
import { PRODUCTS, CUT } from './catalog.js';
import { BRAND } from './config.js';

const TABS = [['all', 'Recommended'], ['gaming', 'Gaming'], ['hardware', 'Hardware'], ['ai', 'AI'], ['latest', 'All news']];
const TILE = { gaming: ['#2a2418', '#C8A96E'], hardware: ['#1d1f24', '#D9DBE0'], ai: ['#16241f', '#2F8A63'] };
// topic → which real product photo illustrates it
const ART = [[/\b(gpu|rtx|geforce|radeon|graphics|driver)\b/i, 'gpu-'], [/\b(monitor|oled|display)\b/i, 'monitor-'], [/\b(laptop|notebook)\b/i, 'laptop-'],
  [/\b(ram|ddr5|memory)\b/i, 'ram-'], [/\b(ssd|nvme|storage|microsd)\b/i, 'storage-'], [/\b(cool|liquid|water)/i, 'cooler-'], [/\b(cpu|ryzen|intel|core ultra|motherboard)\b/i, 'mobo-'],
  [/\b(case|chassis|build)\b/i, 'case-'], [/./, 'gpu-']];

const pool = prefix => PRODUCTS.filter(p => p.id.startsWith(prefix) && CUT[p.id]);
function artFor(item, i) {
  const hay = `${item.title} ${item.blurb}`;
  let list = [];
  for (const [rx, prefix] of ART) if (rx.test(hay) && (list = pool(prefix)).length) break;
  const p = list[(i * 7 + item.title.length) % list.length];
  return p ? CUT[p.id].src : '';
}
const ago = iso => {
  const h = Math.max(1, Math.round((Date.now() - new Date(iso)) / 36e5));
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
};

export async function mountNews() {
  const root = $('[data-news]'); if (!root) return;
  let data;
  try { data = await (await fetch('data/news.json', { cache: 'no-cache' })).json(); } catch { return; }
  const items = (data.items || []).map((x, i) => ({ ...x, i }));
  if (!items.length) { root.hidden = true; return; }
  const pick = tab => (tab === 'latest' ? items : tab === 'all' ? items.filter((x, i) => i % 2 === 0 || x.tags.length > 1) : items.filter(x => x.tags.includes(tab))).slice(0, 12);
  const topic = x => (x.tags.includes('hardware') ? 'hardware' : x.tags[0]);
  const card = x => {
    const [a, b] = TILE[topic(x)] || TILE.gaming, src = artFor(x, x.i);
    return `<a class="nw-card" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">
      <span class="nw-art" style="--s1:${a};--s2:${b}">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : ''}<em>${esc(topic(x))}</em></span>
      <span class="nw-meta"><b>${esc(x.source)}</b> · ${ago(x.date)}</span>
      <strong class="nw-title">${esc(x.title)}</strong>
      <span class="nw-blurb">${esc(x.blurb)}</span>
      <span class="nw-more">Read on ${esc(x.source)} ↗</span></a>`;
  };
  root.innerHTML = `<div class="container">
    <header class="nw-head"><h2 class="h-1 ink">News. <span class="nw-dim">The world of ${esc(BRAND.name)}</span></h2>
      <p class="muted">Gaming, hardware and AI — the stories that matter for your next build. Updated through the day.</p>
      <div class="nw-tabs" role="tablist">${TABS.map(([k, l], i) => `<button role="tab" aria-selected="${i === 0}" data-nw="${k}">${l}</button>`).join('')}</div></header>
    <div class="nw-row" data-nw-row></div>
    <p class="nw-note muted small">Headlines link to the original publishers. Updated ${new Date(data.updated).toLocaleString(isAr() ? 'ar-AE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })}.</p></div>`;
  const row = $('[data-nw-row]', root);
  const show = tab => { row.innerHTML = pick(tab).map(card).join(''); row.scrollTo({ left: 0 }); };
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-nw]'); if (!b) return;
    root.querySelectorAll('[data-nw]').forEach(x => x.setAttribute('aria-selected', x === b));
    show(b.dataset.nw);
  });
  show('all');
}
