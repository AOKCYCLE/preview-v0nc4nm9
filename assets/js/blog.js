// Ra's blog (owner, 2026-12-02: "build the news like Ra is taking all of this and makes his own blog in each field, him and
// the GILTRO team, make it full like we understand, and keep feeding Ra with this news"). Reference look: HYPERPC's
// "News. The world of HYPERPC" — tabs, big picture cards with views and date, arrows and dots.
//
// The articles are GILTRO's own: tools/news/ra_blog.py writes them in Ra's voice from the stories the news fetcher collects
// (data/blog.json lists them, data/blog/<id>.json holds each one) every time the news refreshes. A publisher's headline
// appears only as the credited link to its article; its teaser and picture are never used. Covers are GILTRO's own studio
// photos and catalogue cut-outs. Views are counted by the shop (backend/blog.py), once a day per reader and article; robots
// (crawlers, scrapers, remote-controlled browsers) are left out.
// Used by the home page (news.js), blog.html (blogpage.js) and article.html (article.js).
import { $, $$, esc, isAr, t, tr, hydrateMedia, refreshPrices } from './ui.js?v=9e986638a5';
import { PRODUCTS, CUT } from './catalog.js?v=9e986638a5';
import { API_BASE, REMOTE, BRAND } from './config.js?v=9e986638a5';
import { AUTO } from './track.js?v=9e986638a5';

if (!document.querySelector('link[href*="blog.css"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('../css/blog.css', import.meta.url).href }));

export const L = x => (x == null ? '' : typeof x === 'string' ? x : (isAr() ? x.ar : x.en) ?? x.en ?? '');
const DATA = new URL('../../data/', import.meta.url).href;
let indexP, viewsP;
export const loadIndex = () => (indexP ||= fetch(DATA + 'blog.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null));
export const loadPost = id => (/^[a-z0-9-]{3,100}$/.test(id || '') ? fetch(DATA + `blog/${id}.json`, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null) : Promise.resolve(null));
// views: the shop counts them; the static preview has no shop, so its cards simply show none
export const loadViews = () => (viewsP ||= REMOTE ? fetch(API_BASE + 'store/blog/views', { credentials: 'same-origin' }).then(r => (r.ok ? r.json() : {})).then(j => j.views || {}).catch(() => ({})) : Promise.resolve({}));
export function countView(id) {
  if (!REMOTE) return Promise.resolve(null);
  let seen = {}; const day = new Date().toISOString().slice(0, 10);
  try { seen = JSON.parse(localStorage.getItem('rb.seen') || '{}'); } catch { /* private mode */ }
  if (seen[id] === day) return Promise.resolve(null);
  seen[id] = day;
  try { localStorage.setItem('rb.seen', JSON.stringify(Object.fromEntries(Object.entries(seen).filter(([, d]) => d === day).slice(-200)))); } catch { /* full */ }
  return fetch(API_BASE + 'store/blog/view', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(AUTO ? { id, auto: 1 } : { id }) })
    .then(r => (r.ok ? r.json() : null)).catch(() => null);
}

// ── words ────────────────────────────────────────────────────────────────────────────────────────────────────────────
export const FIELDS = [['gaming', 'nw.gaming', 'Gaming'], ['esports', 'nw.esports', 'Esports'], ['hardware', 'nw.hardware', 'Hardware'], ['ai', 'nw.ai', 'AI']];
export const fieldName = f => { const x = FIELDS.find(y => y[0] === f); return x ? t(x[1], x[2]) : f; };
const loc = () => (isAr() ? 'ar-AE' : 'en-GB');
export const dateText = iso => new Date(iso).toLocaleDateString(loc(), { day: 'numeric', month: 'long', year: 'numeric' });
export const numText = n => Number(n || 0).toLocaleString(loc());
const arMin = n => (n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتان' : n <= 10 ? `${n} دقائق` : `${n} دقيقة`);
export const readText = n => tr(`${n} min read`, `قراءة ${arMin(n)}`);
export const ago = iso => {
  const h = Math.max(1, Math.round((Date.now() - new Date(iso)) / 36e5));
  return h < 24 ? t('nw.hours', '{n} h ago', { n: h }) : t('nw.days', '{n} d ago', { n: Math.round(h / 24) });
};
export const byline = idx => L(idx?.byline) || tr(`Ra & the ${BRAND.name} team`, `رع وفريق ${BRAND.name}`);
export const EYE = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
export const ARROW = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const SUN = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/></g></svg>';
export const raMark = () => `<span class="rb-mark">${SUN}<b>${tr("Ra's blog", 'مدوّنة رع')}</b></span>`;

// ── covers: the lead story's own news photo, credited to its publisher (owner, 2026-12-02) ───────────────────────────────
// without one: the four series stage photos (finder.js SERIES_PHOTO), or a catalogue cut-out for a brand or a kind of part
const PC_PHOTO = { anubis: 'assets/img/home/pan-anubis.webp', osiris: 'assets/img/home/pan-osiris.webp', amun: 'assets/img/home/pan-amun.webp', bastet: 'assets/img/home/pan-bastet.webp' };
let withPhoto;
const photos = () => (withPhoto ||= PRODUCTS.filter(p => CUT[p.id] && !CUT[p.id].scene));
const hash = s => [...String(s)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
function coverSrc(p) {
  const c = p.cover || {};
  if (c.photo) return { src: c.photo, cls: 'is-photo' };
  if (c.img) return { src: c.img, cls: 'is-wide' };
  if (c.series && PC_PHOTO[c.series]) return { src: PC_PHOTO[c.series], cls: 'is-pc' };
  const all = photos(), kind = c.kind ? c.kind + '-' : '';
  let list = all.filter(x => (!c.brand || x.brand === c.brand) && (!kind || x.id.startsWith(kind)));
  if (!list.length && c.brand) list = all.filter(x => x.brand === c.brand);
  if (!list.length) list = all.filter(x => x.id.startsWith(kind || 'gpu-'));
  const x = list[hash(p.id) % (list.length || 1)];
  return x ? { src: (CUT[x.id].card || CUT[x.id]).src, cls: 'is-part' } : null;
}
export function coverHTML(p, { big = false, eager = false } = {}) {
  const img = coverSrc(p), word = L(p.cover?.word) || L(p.topic?.name), photo = img?.cls === 'is-photo';
  const credit = photo && p.cover.credit ? `<small class="rb-credit">${esc(tr(`Photo: ${p.cover.credit}`, `الصورة: ${p.cover.credit}`))}</small>` : '';
  return `<span class="rb-cover rb-f-${esc(p.field)}${big ? ' rb-cover-big' : ''}${photo ? ' rb-has-photo' : ''}" style="--rb-tilt:${(hash(p.id) % 9) - 4}deg">
    ${photo ? '' : `<span class="rb-sun" aria-hidden="true"></span><span class="rb-word" aria-hidden="true">${esc(word)}</span>`}
    ${img ? `<img class="rb-cover-img ${img.cls}" src="${esc(img.src)}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : ''}
    <em class="rb-chip">${esc(p.type === 'desk' ? fieldName(p.field) : L(p.topic?.name) || fieldName(p.field))}</em>${raMark()}${credit}</span>`;
}

// ── a card, as on HYPERPC: picture, title, views and date ─────────────────────────────────────────────────────────────
export function cardHTML(p, views = {}, { lead = false } = {}) {
  const v = views[p.id] || 0;
  return `<a class="rb-card${lead ? ' rb-lead' : ''}" href="article.html?p=${encodeURIComponent(p.id)}" data-rb-id="${esc(p.id)}">
    ${coverHTML(p, { big: lead })}
    <span class="rb-body">
      <span class="rb-kicker"><b>${esc(fieldName(p.field))}</b> · ${esc(readText(p.read || 2))}</span>
      <strong class="rb-title">${esc(L(p.title))}</strong>
      ${lead ? `<span class="rb-dek">${esc(L(p.dek))}</span>` : ''}
      <span class="rb-foot"><span class="rb-views" data-rb-views="${esc(p.id)}"${v >= SHOW_VIEWS ? '' : ' hidden'} aria-label="${esc(tr(`${numText(v)} views`, `${numText(v)} مشاهدة`))}">${EYE}<b>${numText(v)}</b></span>
        <time datetime="${esc(p.date)}">${esc(dateText(p.date))}</time></span>
    </span></a>`;
}
// a view count shows once an article has a meaningful number of real readers (owner, 2026-12-02, asked for big numbers:
// real counts only, never invented — small ones stay hidden instead)
export const SHOW_VIEWS = 100;
export function paintViews(root, views) {
  $$('[data-rb-views]', root).forEach(el => { const v = views[el.dataset.rbViews] || 0; el.hidden = v < SHOW_VIEWS; const b = el.querySelector('b'); if (b) b.textContent = numText(v);
    el.setAttribute('aria-label', tr(`${numText(v)} views`, `${numText(v)} مشاهدة`)); });
}

// Recommended: the newest post of each field in turn, led by what most visitors come for (games), briefings before desks
const MIX = ['gaming', 'hardware', 'esports', 'gaming', 'ai', 'gaming', 'hardware', 'esports'];
export function recommended(posts, n = 12) {
  // the busiest fresh story leads: more reports and more recent score higher (a day-old briefing of 10 beats a new one of 2)
  const now = Date.now(), heat = p => (p.n || 1) / (1 + Math.max(0, now - new Date(p.date)) / 36e5 / 12);
  const out = [], pool = [...posts].sort((a, b) => (b.date > a.date ? 1 : -1));
  const ordered = [...pool.filter(p => p.type !== 'desk').sort((a, b) => heat(b) - heat(a)), ...pool.filter(p => p.type === 'desk')];
  for (let i = 0; out.length < n && i < MIX.length * 3; i++) { const x = ordered.find(p => p.field === MIX[i % MIX.length] && !out.includes(p)); if (x) out.push(x); }
  for (const p of pool) { if (out.length >= n) break; if (!out.includes(p)) out.push(p); }
  return out;
}

// a carousel row: arrows (step a page), dots (one per page), both following the scroll
export function carousel(row, prev, next, dots) {
  const rtl = () => document.documentElement.dir === 'rtl';
  const pages = () => Math.max(1, Math.ceil(row.scrollWidth / Math.max(1, row.clientWidth) - 0.1));   // the gaps leave a few px over
  const page = () => Math.round(Math.abs(row.scrollLeft) / Math.max(1, row.clientWidth));
  const paint = () => {
    const max = row.scrollWidth - row.clientWidth - 4, x = Math.abs(row.scrollLeft);
    prev?.toggleAttribute('disabled', x <= 4); next?.toggleAttribute('disabled', x >= max);
    if (!dots) return;
    const n = pages();
    if (dots.childElementCount !== n) dots.innerHTML = n > 1 ? Array.from({ length: n }, (_, i) => `<button type="button" data-rb-dot="${i}" aria-label="${esc(tr(`Page ${i + 1}`, `الصفحة ${i + 1}`))}"></button>`).join('') : '';
    const cur = x >= max ? n - 1 : page();
    $$('[data-rb-dot]', dots).forEach((d, i) => d.setAttribute('aria-current', i === cur ? 'true' : 'false'));
  };
  const go = dir => row.scrollBy({ left: dir * (rtl() ? -1 : 1) * row.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  prev?.addEventListener('click', () => go(-1)); next?.addEventListener('click', () => go(1));
  dots?.addEventListener('click', e => { const d = e.target.closest('[data-rb-dot]'); if (d) row.scrollTo({ left: +d.dataset.rbDot * row.clientWidth * (rtl() ? -1 : 1), behavior: 'smooth' }); });
  row.addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint);
  paint();
  return paint;
}

// ── the article ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const SECTION = {
  short: s => `<ul class="rb-short">${s.list.map(x => `<li>${esc(L(x))}</li>`).join('')}</ul>`,
  stories: s => `<ol class="rb-stories">${s.items.map(it => `<li class="rb-story rb-k-${esc(it.kind)}">
      <div class="rb-story-top"><span class="rb-label">${esc(L(it.label))}</span><time datetime="${esc(it.date)}">${esc(ago(it.date))}</time></div>
      <p class="rb-note">${esc(L(it.note))}</p>
      <a class="rb-src" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer nofollow"><span class="rb-src-who">${esc(tr('Source', 'المصدر'))} · <b>${esc(it.source)}</b></span>
        <span class="rb-src-t" lang="en" dir="ltr">${esc(it.title)}</span><span class="rb-src-go">${esc(t('nw.read', 'Read on {source}', { source: it.source }))} ↗</span></a>
      ${it.post ? `<a class="rb-more" href="article.html?p=${encodeURIComponent(it.post)}">${esc(L(it.more) || tr("Ra's full briefing", 'موجز رع الكامل'))} →</a>` : ''}</li>`).join('')}</ol>`,
  explain: s => `<div class="rb-terms">${s.terms.map(x => `<div class="rb-term"><b>${esc(x.name)}</b><p>${esc(L(x.text))}</p></div>`).join('')}</div>`,
  background: s => s.p.map(x => `<p>${esc(L(x))}</p>`).join(''),
  names: s => `<dl class="rb-names">${s.names.map(x => `<div><dt>${esc(L(x.name))}</dt><dd>${esc(L(x.text))}</dd></div>`).join('')}</dl>`,
  // no product cards inside an article (owner, 2026-12-02: "remove this inside my blog"): the words and the shop links only
  means: s => {
    const sh = s.shop || {};
    return `${s.p.map(x => `<p>${esc(L(x))}</p>`).join('')}
      ${sh.link ? `<p class="rb-cta"><a class="btn btn-gold" href="${esc(sh.link)}">${esc(L(sh.cta) || tr('Shop now', 'تسوّق الآن'))}</a>
        <a class="btn btn-ghost" href="configure.html">${esc(t('cta.configure', 'Configure your PC'))}</a></p>` : ''}`;
  },
  take: s => `<blockquote class="rb-take"><span class="rb-take-ra" data-rb-ra></span><div>${s.p.map(x => `<p>${esc(L(x))}</p>`).join('')}<cite>— ${esc(tr('Ra', 'رع'))}</cite></div></blockquote>`,
};
export function articleHTML(post, idx, views = {}) {
  const v = views[post.id] || 0;
  const sources = [...new Map(post.stories.map(s => [s.url, s])).values()];
  const body = post.sections.map(s => SECTION[s.k] ? `<section class="rb-sec rb-sec-${esc(s.k)}" id="rb-${esc(s.k)}"><h2>${esc(L(s.h))}</h2>${SECTION[s.k](s, post)}</section>` : '').join('');
  return `<nav class="crumbs rb-crumbs" aria-label="${esc(tr('Breadcrumb', 'مسار التنقل'))}"><a href="index.html">${esc(t('crumb.home', 'Home'))}</a><span>/</span><a href="blog.html">${esc(tr("Ra's blog", 'مدوّنة رع'))}</a><span>/</span><a href="blog.html?f=${esc(post.field)}">${esc(fieldName(post.field))}</a></nav>
    <header class="rb-art-head">
      <p class="rb-kicker"><b>${esc(fieldName(post.field))}</b>${post.type === 'desk' ? '' : ` · ${esc(L(post.topic?.name))}`}</p>
      <h1 class="rb-h1">${esc(L(post.title))}</h1>
      <p class="rb-art-dek">${esc(L(post.dek))}</p>
      <div class="rb-by"><span class="rb-by-ra" data-rb-ra></span><span><b>${esc(byline(idx))}</b>
        <small><time datetime="${esc(post.date)}">${esc(dateText(post.date))}</time> · ${esc(readText(post.read || 2))}<span class="rb-views" data-rb-views="${esc(post.id)}"${v >= SHOW_VIEWS ? '' : ' hidden'}> · ${EYE}<b>${numText(v)}</b></span></small></span>
        <span class="rb-share"><button type="button" class="rb-icon-btn" data-rb-copy aria-label="${esc(tr('Copy link', 'نسخ الرابط'))}" title="${esc(tr('Copy link', 'نسخ الرابط'))}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg></button>
          <a class="rb-icon-btn" href="https://wa.me/?text=${encodeURIComponent(`${L(post.title)} ${location.href}`)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3Z"/></svg></a></span></div>
    </header>
    <figure class="rb-art-cover">${coverHTML(post, { big: true, eager: true })}</figure>
    <div class="rb-art-grid">
      <article class="rb-art-body">${body}
        <section class="rb-sec rb-sec-sources" id="rb-sources"><h2>${esc(tr('Sources', 'المصادر'))}</h2>
          <ul class="rb-sources">${sources.map(s => `<li><b>${esc(s.source)}</b> <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer nofollow" lang="en" dir="ltr">${esc(s.title)} ↗</a></li>`).join('')}</ul>
          <p class="rb-fine">${esc(tr(`Written by Ra and the ${BRAND.name} team from public reporting, in our own words. Headlines and cover photos belong to their publishers and link to the original articles.`,
            `كتبها رع وفريق ${BRAND.name} من تقارير منشورة، بكلماتنا الخاصة. العناوين وصور الغلاف ملك ناشريها وتقود إلى المقالات الأصلية.`))}</p></section>
      </article>
      <aside class="rb-side">
        <div class="rb-side-box rb-ask"><span class="rb-ask-ra" data-rb-ra></span><b>${esc(tr('Questions about this?', 'لديك أسئلة عن هذا؟'))}</b>
          <p>${esc(tr('Ra has read every story here. Ask him what it means for your PC.', 'قرأ رع كل الأخبار هنا. اسأله ماذا تعني لجهازك.'))}</p>
          <button type="button" class="btn btn-gold" data-rb-ask="${esc(post.type === 'desk' ? fieldName(post.field) : L(post.topic?.name))}">${esc(tr('Ask Ra', 'اسأل رع'))}</button></div>
        <nav class="rb-side-box rb-toc" aria-label="${esc(tr('In this article', 'في هذه المقالة'))}"><b>${esc(tr('In this article', 'في هذه المقالة'))}</b>
          ${post.sections.filter(s => SECTION[s.k]).map(s => `<a href="#rb-${esc(s.k)}">${esc(L(s.h))}</a>`).join('')}<a href="#rb-sources">${esc(tr('Sources', 'المصادر'))}</a></nav>
      </aside>
    </div>`;
}
// Ra's face beside the byline, the question box and his take (ka.js; upgraded to 3D where the page allows)
export function paintRa(root) {
  const els = $$('[data-rb-ra]', root); if (!els.length) return;
  import('./ka.js?v=9e986638a5').then(m => els.forEach((el, i) => { el.innerHTML = m.kaSVG(i === 0 ? 44 : 56); })).catch(() => {});
}
export function wireArticle(root) {
  hydrateMedia(root); refreshPrices(root); paintRa(root);
  root.addEventListener('click', e => {
    const ask = e.target.closest('[data-rb-ask]');
    if (ask) { const topic = ask.dataset.rbAsk; const q = tr(`What's new with ${topic}?`, `ما الجديد في ${topic}؟`);
      if (window.kaAsk) window.kaAsk(q); else import('./kabot.js?v=9e986638a5').then(m => { m.mountKa(); setTimeout(() => window.kaAsk?.(q), 300); }).catch(() => {}); return; }
    const copy = e.target.closest('[data-rb-copy]');
    if (copy) {
      const done = () => { copy.classList.add('is-done'); setTimeout(() => copy.classList.remove('is-done'), 1600); };
      // full audit 2026-12: where the clipboard API is missing or refused (an older browser, an in-app browser) the button
      // did nothing at all; the page's own copy command is the fallback
      const fallback = () => { const t = document.createElement('textarea'); t.value = location.href; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); if (ok) done(); else window.prompt(tr('Copy this link:', 'انسخ هذا الرابط:'), location.href); };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(location.href).then(done, fallback); else fallback();
    }
  });
}
