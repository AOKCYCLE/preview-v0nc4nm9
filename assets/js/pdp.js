// Product page router: imported components get the component page (component.js, NZXT-style layout with
// colour editions, 3D gallery and exploded view); PCs, servers, phones and peripherals keep product.js.
import { byId } from './catalog.js?v=b78e433ea0';

// a real product page (p/<number>-<name>.html, written by the publisher for search engines) names its product in a meta tag
const p = byId(new URLSearchParams(location.search || document.querySelector('meta[name="sekhem-page"]')?.content || '').get('id'));
if (p?.imported) import('./component.js?v=b78e433ea0');
else import('./product.js?v=b78e433ea0');
