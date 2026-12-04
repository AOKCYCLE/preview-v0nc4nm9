// Site map (owner, 2026-11-29, after hyperpc.ae/sitemap): every way into the shop as plain links. The server writes
// them into the page (backend/seo.py sitemap_page) so search engines and visitors read the same list; the Arabic
// waits in a <template> and replaces the English for Arabic readers.
import { initPage } from './ui.js?v=568f46d1bb';
import { getLang } from './i18n.js?v=568f46d1bb';

initPage();
if (getLang() === 'ar') {
  const tpl = document.querySelector('template[data-sitemap-ar]'), box = document.querySelector('[data-sitemap]');
  if (tpl && box) box.replaceChildren(tpl.content.cloneNode(true));
}
