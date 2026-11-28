// Product page router: imported components get the component page (component.js, NZXT-style layout with
// colour editions, 3D gallery and exploded view); PCs, servers, phones and peripherals keep product.js.
import { byId } from './catalog.js?v=6c6380d4d2';

const p = byId(new URLSearchParams(location.search).get('id'));
if (p?.imported) import('./component.js?v=6c6380d4d2');
else import('./product.js?v=6c6380d4d2');
