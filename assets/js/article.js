// article.html?p=<id>: one article of Ra's blog (blog.js articleHTML), the reader's view counted once a day, and more
// from Ra underneath. An article that has left the archive (after 60 days) says so and offers the newest ones.
import { initPage, $, esc, tr } from './ui.js?v=6110aa18bb';
import { loadIndex, loadPost, loadViews, countView, articleHTML, wireArticle, cardHTML, paintViews, carousel, recommended, L, ARROW, raMark } from './blog.js?v=6110aa18bb';

initPage();
const root = $('[data-page]');
const id = new URLSearchParams(location.search).get('p') || '';
const [idx, post] = await Promise.all([loadIndex(), loadPost(id)]);
const posts = idx?.posts || [];

const related = p => {
  const near = q => (q.games || []).some(g => (p.games || []).includes(g)) || (q.brands || []).some(b => (p.brands || []).includes(b));
  const others = posts.filter(q => q.id !== p.id);
  return [...others.filter(near), ...others.filter(q => !near(q) && q.field === p.field), ...others.filter(q => !near(q) && q.field !== p.field)].slice(0, 10);
};
const moreHTML = (list, head) => `<section class="rb-related"><div class="rb-headline"><h2 class="h-2">${esc(head)}</h2>
    <div class="rb-arrows"><button type="button" class="rb-arrow rb-prev" aria-label="${esc(tr('Previous', 'السابق'))}">${ARROW}</button><button type="button" class="rb-arrow rb-next" aria-label="${esc(tr('Next', 'التالي'))}">${ARROW}</button></div></div>
    <div class="rb-row" data-rb-row>${list.map(p => cardHTML(p)).join('')}</div><div class="rb-dots" data-rb-dots></div>
    <p class="rb-all"><a class="btn btn-ghost" href="blog.html">${esc(tr("Open Ra's blog", 'افتح مدوّنة رع'))}</a></p></section>`;

if (!post) {
  document.title = tr("Ra's blog", 'مدوّنة رع') + ' — GILTRO';
  root.innerHTML = `<div class="rb-gone"><p class="eyebrow">${raMark()}</p><h1 class="h-1 ink">${esc(tr('This article has moved on', 'هذه المقالة لم تعد هنا'))}</h1>
    <p class="muted">${esc(tr('Ra keeps about two months of articles. Here is what he has written since.', 'يحتفظ رع بمقالات نحو شهرين. إليك ما كتبه بعدها.'))}</p></div>
    ${posts.length ? moreHTML(recommended(posts, 10), tr('The latest from Ra', 'أحدث ما كتبه رع')) : ''}`;
} else {
  document.title = `${L(post.title)} — ${tr("Ra's blog", 'مدوّنة رع')}`;
  root.innerHTML = articleHTML(post, idx, {}) + moreHTML(related(post), tr('More from Ra', 'المزيد من رع'));
  wireArticle(root);
}
const row = $('[data-rb-row]', root);
if (row) carousel(row, $('.rb-prev', root), $('.rb-next', root), $('[data-rb-dots]', root));
// this reader's visit is counted first, so the number shown already includes it
Promise.all([loadViews(), post ? countView(post.id) : null]).then(([v, r]) => paintViews(root, { ...v, ...(r?.views ? { [post.id]: r.views } : {}) }));
