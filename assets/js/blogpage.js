// blog.html: Ra's blog in full — every article Ra and the GILTRO team have written (about two months), by field, by game
// or brand, or by search; the newest leads, large. Under it, Ra's dictionary: the words the news uses, in plain language.
// Address: blog.html?f=gaming|esports|hardware|ai, &topic=<game key or brand>, &q=<words> (kept as you filter).
import { initPage, $, $$, esc, t, tr } from './ui.js?v=b463840565';
import { BRAND } from './config.js?v=b463840565';
import { loadIndex, loadViews, cardHTML, paintViews, fieldName, FIELDS, L, raMark, paintRa, recommended } from './blog.js?v=b463840565';

initPage();
const root = $('[data-page]');
const idx = await loadIndex();
const posts = idx?.posts || [];
const P = new URLSearchParams(location.search);
const sel = { f: FIELDS.some(x => x[0] === P.get('f')) ? P.get('f') : '', topic: P.get('topic') || '', q: P.get('q') || '' };
const PAGE = 24;
let shown = PAGE, views = {};

// the games and brands Ra has written about, most covered first
const topics = (() => {
  const n = new Map();
  for (const p of posts) {
    for (const g of p.games || []) n.set('g:' + g, (n.get('g:' + g) || 0) + 1);
    for (const b of p.brands || []) n.set('b:' + b, (n.get('b:' + b) || 0) + 1);
  }
  return [...n].sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, c]) => [k, k.startsWith('g:') ? L(idx.games?.[k.slice(2)]) || k.slice(2) : k.slice(2), c]);
})();
const norm = s => String(s || '').toLowerCase();
const match = p => (!sel.f || p.field === sel.f)
  && (!sel.topic || (sel.topic.startsWith('g:') ? (p.games || []).includes(sel.topic.slice(2)) : (p.brands || []).includes(sel.topic.slice(2))))
  && (!sel.q || norm(`${L(p.title)} ${L(p.dek)} ${p.title?.en} ${L(p.topic?.name)} ${(p.brands || []).join(' ')} ${(p.games || []).map(g => L(idx.games?.[g])).join(' ')}`).includes(norm(sel.q)));
const used = new Set(posts.flatMap(p => p.terms || []));
const gloss = Object.entries(idx?.glossary || {}).filter(([k]) => used.has(k)).slice(0, 18);

root.innerHTML = `<header class="rb-page-head">
    <p class="eyebrow">${raMark()}</p>
    <h1 class="h-1 ink">${t('nw.title', 'News.')} <span class="nw-dim">${t('nw.world', 'The world of {brand}', { brand: esc(BRAND.name) })}</span></h1>
    <p class="rb-page-lead"><span class="rb-lead-ra" data-rb-ra></span><span>${esc(tr(`Ra and the ${BRAND.name} team read the gaming, esports, hardware and AI news through the day and explain what matters in plain words, with what it means for your PC. Every story links to the publisher who reported it.`,
      `يقرأ رع وفريق ${BRAND.name} أخبار الألعاب والرياضات الإلكترونية والعتاد والذكاء الاصطناعي على مدار اليوم، ويشرحون المهم بكلمات بسيطة مع ما يعنيه لجهازك. وكل خبر يقود إلى الناشر الذي نقله.`))}</span></p>
    <div class="nw-tabs" role="tablist">${[['', tr('All', 'الكل')], ...FIELDS.map(([f]) => [f, fieldName(f)])].map(([f, l]) => `<button role="tab" type="button" aria-selected="${sel.f === f}" data-rb-f="${f}">${esc(l)}</button>`).join('')}</div>
    <div class="rb-tools">
      ${topics.length ? `<div class="nw-brands rb-topics" role="group" aria-label="${esc(tr('Topics', 'المواضيع'))}"><span class="nw-brands-l">${esc(tr('Topics', 'المواضيع'))}</span>${topics.map(([k, name, c]) =>
        `<button type="button" aria-pressed="${sel.topic === k}" data-rb-topic="${esc(k)}"><span>${esc(name)}</span><small>${c}</small></button>`).join('')}</div>` : ''}
      <label class="rb-search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="search" data-rb-q value="${esc(sel.q)}" placeholder="${esc(tr("Search Ra's blog", 'ابحث في مدوّنة رع'))}" aria-label="${esc(tr("Search Ra's blog", 'ابحث في مدوّنة رع'))}"></label>
    </div></header>
  <div class="rb-grid" data-rb-grid></div>
  <p class="rb-all" data-rb-more-wrap hidden><button type="button" class="btn btn-ghost" data-rb-more>${esc(tr('Show more articles', 'عرض مقالات أخرى'))}</button></p>
  ${gloss.length ? `<section class="rb-dict"><h2 class="h-2">${esc(tr("Ra's dictionary", 'قاموس رع'))} <span class="nw-dim">${esc(tr('The words in the news, in plain language', 'كلمات الأخبار بلغة بسيطة'))}</span></h2>
    <div class="rb-terms">${gloss.map(([, x]) => `<div class="rb-term"><b>${esc(x.name)}</b><p>${esc(L(x))}</p></div>`).join('')}</div></section>` : ''}
  <p class="nw-note muted small">${esc(tr(`Written by Ra and the ${BRAND.name} team from public reporting, in our own words. Cover photos belong to their publishers. Updated ${idx ? new Date(idx.updated).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : ''}.`,
    `كتبها رع وفريق ${BRAND.name} من تقارير منشورة، بكلماتنا الخاصة. صور الغلاف ملك ناشريها. آخر تحديث ${idx ? new Date(idx.updated).toLocaleString('ar-AE', { dateStyle: 'medium', timeStyle: 'short' }) : ''}.`))}</p>`;
paintRa(root);

const grid = $('[data-rb-grid]', root);
function show() {
  let list = posts.filter(match);
  if (!sel.q && list.length > 2) { const lead = recommended(list, 1)[0]; list = [lead, ...list.filter(p => p !== lead)]; }   // the busiest story leads
  grid.innerHTML = list.length ? list.slice(0, shown).map((p, i) => cardHTML(p, views, { lead: i === 0 && !sel.q })).join('')
    : `<p class="rb-empty">${esc(tr('Ra has not written about that yet. Try another topic, or ask him in the chat.', 'لم يكتب رع عن ذلك بعد. جرّب موضوعاً آخر، أو اسأله في المحادثة.'))}</p>`;
  $('[data-rb-more-wrap]', root).hidden = list.length <= shown;
  const u = new URLSearchParams(); if (sel.f) u.set('f', sel.f); if (sel.topic) u.set('topic', sel.topic); if (sel.q) u.set('q', sel.q);
  history.replaceState(null, '', u.toString() ? `blog.html?${u}` : 'blog.html');
}
root.addEventListener('click', e => {
  const f = e.target.closest('[data-rb-f]');
  if (f) { sel.f = f.dataset.rbF; shown = PAGE; $$('[data-rb-f]', root).forEach(b => b.setAttribute('aria-selected', b === f)); return show(); }
  const tp = e.target.closest('[data-rb-topic]');
  if (tp) { sel.topic = sel.topic === tp.dataset.rbTopic ? '' : tp.dataset.rbTopic; shown = PAGE; $$('[data-rb-topic]', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.rbTopic === sel.topic)); return show(); }
  if (e.target.closest('[data-rb-more]')) { shown += PAGE; show(); }
});
let tq;
$('[data-rb-q]', root).addEventListener('input', e => { clearTimeout(tq); tq = setTimeout(() => { sel.q = e.target.value.trim(); shown = PAGE; show(); }, 180); });
show();
loadViews().then(v => { views = v; paintViews(root, v); });
