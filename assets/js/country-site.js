// Country websites, first step (owner, 2026-11-29, after microless.com): on giltro.com this small plain script runs
// in <head>, before anything is drawn, and sends the visitor to their country's site (uae.giltro.com, eg.giltro.com …)
// with their cart, language and currency. ui.js does the rest (and the same move, if this script did not run).
// Keep LABELS the same as config.js → COUNTRY_SITES.
(function () {
  var DOMAIN = 'giltro.com';
  var LABELS = { AE: 'uae', SA: 'ksa', KW: 'kw', QA: 'qa', BH: 'bh', OM: 'om', EG: 'eg', GB: 'uk', US: 'us', CA: 'ca', AU: 'au' };
  var host = (location.hostname || '').toLowerCase();
  if ((host !== DOMAIN && host !== 'www.' + DOMAIN) || location.hash.indexOf('#carry=') === 0) return;
  // search engines and link previews stay on giltro.com: the country sites are linked to it as regional versions (hreflang)
  if (/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|lighthouse|headless/i.test(navigator.userAgent || '')) return;
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var country = get('country');
  if (!country) {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var zones = { 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Kuwait': 'KW', 'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH',
      'Asia/Muscat': 'OM', 'Africa/Cairo': 'EG', 'Europe/London': 'GB' };
    var region = ((navigator.language || '').split('-')[1] || '').toUpperCase();
    country = zones[tz] || (LABELS[region] ? region : '') || (tz.indexOf('Australia/') === 0 ? 'AU' : '')
      || (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal)/.test(tz) ? 'CA' : '')
      || (tz.indexOf('America/') === 0 ? 'US' : '');
    if (!country && !region) country = 'AE';   // the shop's home market, as ui.js (DEFAULT_MARKET)
  }
  if (!LABELS[country]) return;   // no country site: giltro.com shows their currency
  var carry = { country: country };
  ['cart.v1', 'lang', 'cur', 'curPinned'].forEach(function (k) { var v = get(k); if (v != null) carry[k] = v; });
  var enc = btoa(unescape(encodeURIComponent(JSON.stringify(carry)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  location.replace('https://' + LABELS[country] + '.' + DOMAIN + location.pathname + location.search + '#carry=' + enc);
})();
