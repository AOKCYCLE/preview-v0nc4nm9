// Product page router: imported components get the component page (component.js, NZXT-style layout with
// colour editions, 3D gallery and exploded view); PCs, servers, phones and peripherals keep product.js.
import { byId, movedId } from './catalog.js?v=bd357d4c3f';

// an old address (a PC renamed into a series or AK, or a duplicate that left: catalog.js MOVED_ID) opens its new one,
// like a redirect (the server then writes the new page's title and canonical address)
{ const qs = new URLSearchParams(location.search), id = qs.get('id'), x = id && movedId(id) && byId(id);
  if (x && x.id !== id) { qs.set('id', x.id); location.replace(`${location.pathname}?${qs}${location.hash}`); await new Promise(() => {}); } }

// a real product page (p/<number>-<name>.html, written by the publisher for search engines) names its product in a meta tag
const p = byId(new URLSearchParams(location.search || document.querySelector('meta[name="sekhem-page"]')?.content || '').get('id'));
const page = p?.imported ? import('./component.js?v=bd357d4c3f') : import('./product.js?v=bd357d4c3f');
// quantity, Buy now, wishlist, delivery / warranty / returns, reviews and recently viewed (retail audit 2026-11-30)
page.then(() => import('./pdp-extras.js?v=bd357d4c3f')).catch(e => console.warn('pdp extras', e));
