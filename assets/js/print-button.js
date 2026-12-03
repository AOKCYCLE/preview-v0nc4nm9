// The "Print" buttons on the printable invoice, quotation, packing slip and company report (retail audit 2026-11-30,
// found by the delivery session): the site's Content-Security-Policy blocks inline onclick="print()", so the pages load
// this file instead and every [data-print] button opens the browser's print dialog (Ctrl+P keeps working too).
document.addEventListener('click', e => { if (e.target.closest('[data-print]')) { e.preventDefault(); window.print(); } });
