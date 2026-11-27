// Branded 404 (GitHub Pages serves 404.html for any unknown address): site header and footer, the mark, three ways back.
import { initPage, $ } from './ui.js?v=4344a9220c';
import { LOGO } from './art.js?v=4344a9220c';

initPage();
const m = $('[data-nf-mark]'); if (m) m.innerHTML = LOGO;
