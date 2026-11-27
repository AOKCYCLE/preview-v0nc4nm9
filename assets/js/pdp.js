// Product page router: imported components get the component page (component.js, NZXT-style layout with
// colour editions, 3D gallery and exploded view); PCs, servers, phones and peripherals keep product.js.
import { byId } from './catalog.js?v=bc3cf25b72';

const p = byId(new URLSearchParams(location.search).get('id'));
if (p?.imported) import('./component.js?v=bc3cf25b72');
else import('./product.js?v=bc3cf25b72');
