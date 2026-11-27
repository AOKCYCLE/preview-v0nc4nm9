// Branded 404 (GitHub Pages serves 404.html for any unknown address): site header and footer, the mark, three ways back.
import { initPage, $ } from './ui.js?v=b23a7f7b30';
import { LOGO } from './art.js?v=b23a7f7b30';

initPage();
const m = $('[data-nf-mark]'); if (m) m.innerHTML = LOGO;
