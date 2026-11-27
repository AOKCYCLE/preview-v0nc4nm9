// Branded 404 (GitHub Pages serves 404.html for any unknown address): site header and footer, the mark, three ways back.
import { initPage, $ } from './ui.js?v=eb93d91f5e';
import { LOGO } from './art.js?v=eb93d91f5e';

initPage();
const m = $('[data-nf-mark]'); if (m) m.innerHTML = LOGO;
