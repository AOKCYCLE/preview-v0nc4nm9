// Product page router: imported components get the component page (component.js, NZXT-style layout with
// colour editions, 3D gallery and exploded view); PCs, servers, phones and peripherals keep product.js.
import { byId } from './catalog.js?v=63a0d973d9';

// a real product page (p/<number>-<name>.html, written by the publisher for search engines) names its product in a meta tag
const p = byId(new URLSearchParams(location.search || document.querySelector('meta[name="sekhem-page"]')?.content || '').get('id'));
if (p?.imported) import('./component.js?v=63a0d973d9');
else import('./product.js?v=63a0d973d9');
