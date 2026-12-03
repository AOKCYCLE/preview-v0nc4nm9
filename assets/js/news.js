// Home page: "News. The world of GILTRO" — gaming, hardware and AI headlines (data/news.json, refreshed by serve.py
// every 6 hours via tools/news/fetch_news.py). Each card links to the original article; the artwork is our own
// studio tile with a real product photo that matches the topic, never the publisher's image.
// Every brand the shop sells has its own stories (fetch_news.py → "brands"): the brand row filters the cards, and a
// story about a brand is illustrated with one of that brand's own products.
// Owner, 2026-11-29 ("Picture are Boring here and the news Boring add More interactive news games ESPORTS GTA …"):
// an Esports tab, a Trending row of the games in the news, each story's own picture (saved small on our server by
// fetch_news.py; the studio tile stays for a story without one), a large lead story and arrows through the row.
// Owner, 2026-12-02 ("build the news like Ra is taking all of this and makes his own blog in each field, him and the GILTRO
// team"): the section is now Ra's blog (blog.js, tools/news/ra_blog.py) in HYPERPC's layout — the same tabs, big picture
// cards with views and date, and the publishers' headline cards under their own "Headlines" tab.
// Owner, 2026-12-02 ("no need to mention the filters, just two arrows near the news image, one left one right, for the
// transition between pages, that's it"): no Brands or Trending rows and no dots; one arrow on each side of the row.
import { $, $$, esc, isAr, t, tr } from './ui.js?v=ac1295c2f0';
import { PRODUCTS, CUT } from './catalog.js?v=ac1295c2f0';
import { BRAND } from './config.js?v=ac1295c2f0';
import { loadIndex, loadViews, cardHTML, paintViews, recommended as raRecommended, carousel, ARROW as RB_ARROW } from './blog.js?v=ac1295c2f0';

const TABS = [['all', 'Recommended', 'nw.rec'], ['gaming', 'Gaming', 'nw.gaming'], ['esports', 'Esports', 'nw.esports'], ['hardware', 'Hardware', 'nw.hardware'], ['ai', 'AI', 'nw.ai'], ['latest', 'All news', 'nw.latest'], ['wire', 'Headlines', 'nw.wire']];
const TILE = { gaming: ['#2a2418', '#C8A96E'], esports: ['#1b1630', '#8C6CFF'], hardware: ['#1d1f24', '#D9DBE0'], ai: ['#16241f', '#2F8A63'] };
// Trending: the games people follow, each shown when the news has a story about it (most-covered first)
const TRENDS = [['GTA 6', /gta ?(6|vi)|grand theft auto|rockstar games/i, 'gta6'], ['Call of Duty', /call of duty|warzone|black ops/i, 'cod'], ['Fortnite', /fortnite/i, 'fortnite'],
  ['Counter-Strike 2', /cs2|counter-strike|major.*(pgl|blast|iem)|hltv/i, 'cs2'], ['Valorant', /valorant|vct/i, 'valorant'], ['League of Legends', /league of legends|lck|lec|worlds/i, 'lol'],
  ['Dota 2', /dota/i, 'dota2'], ['Minecraft', /minecraft/i, 'minecraft'], ['EA Sports FC', /ea sports fc|fc ?2[5-9]/i, 'eafc'], ['Pokémon', /pok[eé]mon/i, 'pokemon'], ['Battlefield', /battlefield/i, 'battlefield'],
  ['Elden Ring', /elden ring/i, 'eldenring'], ['Marvel Rivals', /marvel rivals/i, 'marvelrivals'], ['Roblox', /roblox/i, 'roblox'], ['Nintendo Switch 2', /switch 2|nintendo/i, 'nintendo'], ['PlayStation', /playstation|ps5|ps6/i, 'playstation'],
  ['Xbox', /xbox/i, 'xbox'], ['Steam', /steam/i, 'steam']];
const ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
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
  const [data, idx] = await Promise.all([fetch('data/news.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({})), loadIndex()]);
  const items = (data.items || []).map((x, i) => ({ ...x, brands: x.brands || [], tags: x.tags || [], i }));
  const posts = idx?.posts || [];
  if (!items.length && !posts.length) { root.hidden = true; return; }
  // Headlines tab, Recommended: the newest stories, never more than two about one brand in a row of twelve — led by what
  // most visitors come for (owner, 2026-11-29: "games, ESPORTS, GTA … which real consumers like"): a gaming story first,
  // then the topics in turn, stories with their own picture before the rest
  const MIX = ['gaming', 'esports', 'hardware', 'gaming', 'ai', 'gaming', 'esports', 'hardware'];
  const recommended = () => {
    const out = [], per = new Map(), pool = [...items.filter(x => x.img), ...items.filter(x => !x.img)];
    const ok = x => !out.includes(x) && !(x.brands[0] && (per.get(x.brands[0]) || 0) >= 2);
    const take = x => { if (x.brands[0]) per.set(x.brands[0], (per.get(x.brands[0]) || 0) + 1); out.push(x); };
    for (let i = 0; out.length < 12 && i < MIX.length * 3; i++) { const x = pool.find(y => y.tags.includes(MIX[i % MIX.length]) && ok(y)); if (x) take(x); }
    for (const x of items) { if (out.length >= 12) break; if (ok(x)) take(x); }
    return out;
  };
  const hay = x => `${x.title} ${x.blurb}`;
  // the publishers' headlines for a selection (the Headlines tab, or a brand / game Ra has not written about yet)
  const pick = sel => (sel.hot ? items.filter(x => TRENDS.find(t => t[0] === sel.hot)[1].test(hay(x))).slice(0, 24) : sel.brand ? items.filter(x => x.brands.includes(sel.brand))
    : sel.tab === 'latest' || sel.tab === 'wire' ? items : sel.tab === 'all' ? recommended() : items.filter(x => x.tags.includes(sel.tab))).slice(0, sel.brand ? 24 : 12);
  // Ra's articles for a selection
  const byDate = [...posts].sort((a, b) => (b.date > a.date ? 1 : -1));
  const pickPosts = sel => {
    if (sel.hot) { const key = TRENDS.find(x => x[0] === sel.hot)?.[2]; return byDate.filter(p => p.games?.includes(key)).slice(0, 24); }
    if (sel.brand) return byDate.filter(p => p.brands?.includes(sel.brand)).slice(0, 24);
    if (sel.tab === 'wire') return [];
    if (sel.tab === 'all') return raRecommended(posts, 12);
    if (sel.tab === 'latest') return byDate.slice(0, 24);
    return byDate.filter(p => p.field === sel.tab).slice(0, 16);
  };
  const topic = x => (x.tags.includes('esports') ? 'esports' : x.tags.includes('hardware') ? 'hardware' : x.tags[0]);
  const card = (x, brand, lead) => {
    const [a, b] = TILE[topic(x)] || TILE.gaming, src = artFor(x, x.i, brand);
    const who = brand || x.brands[0];
    // the story's own picture fills the tile; our studio tile (a product photo on the topic's colours) when it has none
    const art = x.img ? `<img class="nw-photo" src="${esc(x.img)}" alt="" loading="lazy" decoding="async" data-nw-fallback="${esc(src)}">`
      : src ? `<img src="${esc(src)}" alt="" loading="lazy">` : '';
    return `<a class="nw-card${lead ? ' nw-lead' : ''}${x.img ? ' has-photo' : ''}" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">
      <span class="nw-art${x.img ? ' is-photo' : ''}" style="--s1:${a};--s2:${b}">${art}<em>${esc(who || t('nw.' + topic(x), topic(x)))}</em></span>
      <span class="nw-meta"><b>${esc(x.source)}</b> · ${ago(x.date)}</span>
      <strong class="nw-title">${esc(x.title)}</strong>
      <span class="nw-blurb">${esc(x.blurb)}</span>
      <span class="nw-more">${t('nw.read', 'Read on {source}', { source: esc(x.source) })} ↗</span></a>`;
  };
  const when = new Date(idx?.updated || data.updated || Date.now()).toLocaleString(isAr() ? 'ar-AE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  root.innerHTML = `<div class="container">
    <header class="nw-head rb-home-head"><div class="rb-headline"><h2 class="h-1 ink">${t('nw.title', 'News.')} <span class="nw-dim">${t('nw.world', 'The world of {brand}', { brand: esc(BRAND.name) })}</span></h2></div>
      <p class="muted rb-home-lead">${esc(tr(`Ra's blog: Ra and the ${BRAND.name} team explain the day's gaming, esports, hardware and AI news in plain words, and what it means for your PC. Updated through the day.`,
        `مدوّنة رع: يشرح رع وفريق ${BRAND.name} أخبار الألعاب والرياضات الإلكترونية والعتاد والذكاء الاصطناعي لليوم بكلمات بسيطة، وما تعنيه لجهازك. تُحدَّث على مدار اليوم.`))}</p>
      <div class="nw-tabs" role="tablist">${TABS.map(([k, l, key], i) => `<button role="tab" aria-selected="${i === 0}" data-nw="${k}">${k === 'wire' ? tr('Headlines', 'العناوين') : t(key, l)}</button>`).join('')}</div></header>
    <p class="rb-wire-note muted small" data-rb-wire-note hidden></p>
    <div class="rb-stage">
      <button type="button" class="rb-arrow rb-edge rb-prev" aria-label="${t('nw.prev', 'Previous stories')}">${RB_ARROW}</button>
      <div class="rb-row" data-nw-row></div>
      <button type="button" class="rb-arrow rb-edge rb-next" aria-label="${t('nw.next', 'More stories')}">${RB_ARROW}</button>
    </div>
    <div class="rb-sign">
      <span class="rb-sign-mark" aria-hidden="true"></span>
      <p class="rb-sign-by">${tr(`Written &amp; crafted by the <b>${esc(BRAND.name)}</b> team`, `بقلم فريق <b>${esc(BRAND.name)}</b> وبعناية`)}</p>
      <p class="rb-sign-meta">${esc(tr('Every story credited to its publisher', 'كل خبر منسوب إلى ناشره'))}<i aria-hidden="true">·</i>${esc(tr(`Updated ${when}`, `آخر تحديث ${when}`))}</p>
      <a class="rb-sign-open" href="blog.html">${esc(tr("Read Ra's blog", 'اقرأ مدوّنة رع'))} <span aria-hidden="true">→</span></a>
    </div></div>`;
  const row = $('[data-nw-row]', root), note = $('[data-rb-wire-note]', root), sel = { tab: 'all', brand: null, hot: null };
  let views = {}, repaint = () => {};
  const show = () => {
    const list = pickPosts(sel);
    if (list.length) {
      note.hidden = true;
      row.innerHTML = list.map(p => cardHTML(p, views)).join('');
    } else {   // the publishers' headlines: the Headlines tab, or a brand or game Ra has not written about yet
      note.hidden = sel.tab === 'wire' && !sel.brand && !sel.hot;
      note.textContent = tr(`Ra has not written about ${sel.brand || sel.hot || 'this'} yet. Here are the latest headlines, straight from the publishers:`,
        `لم يكتب رع عن ${sel.brand || sel.hot || 'هذا'} بعد. إليك آخر العناوين من ناشريها مباشرة:`);
      row.innerHTML = pick(sel).map(x => card(x, sel.brand, false)).join('');
    }
    row.scrollTo({ left: 0 }); repaint();
  };
  // a story picture that will not load falls back to the studio tile
  row.addEventListener('error', e => { const im = e.target; if (!im.matches?.('.nw-photo')) return; const art = im.parentElement;
    art.classList.remove('is-photo'); art.closest('.nw-card')?.classList.remove('has-photo', 'nw-lead');
    if (im.dataset.nwFallback) { im.className = ''; im.src = im.dataset.nwFallback; delete im.dataset.nwFallback; } else im.remove(); }, true);
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-nw]'); if (!b) return;
    sel.tab = b.dataset.nw;
    $$('[data-nw]', root).forEach(x => x.setAttribute('aria-selected', x === b));
    show();
  });
  repaint = carousel(row, $('.rb-prev', root), $('.rb-next', root), null);
  show();
  loadViews().then(v => { views = v; paintViews(root, v); });
}
