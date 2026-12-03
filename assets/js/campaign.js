// Sale campaigns on the shop (owner, 2026-11-30: "banners to run offers as Black Friday, White Friday, Xmas, Eid … with
// the discount percentage on the whole products or per category"). The back office (Storefront › Sale campaigns,
// backend/campaigns.py) sends live campaigns in /store/bootstrap; config.js loads this module only when there is one,
// so a normal day costs nothing. It adds:
//  · a slim bar above the header on every page: icon, headline, "25% off …", a countdown, a button and a ×
//    (closed for this visit only); it hides with the top bar when the header tucks on scroll;
//  · on the home page, a large banner under the hero with the discount and a day/hour/minute/second countdown.
// The prices themselves are already discounted by the server (pricing.final_price), so cards, cart and orders agree.
const css = () => {
  if (document.querySelector('link[data-sale-css]')) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/campaign.css', import.meta.url).href; l.dataset.saleCss = '';
  document.head.append(l);
};
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lang = () => ((document.documentElement.lang || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en');
const TXT = {
  en: { except: 'except', ends: 'Ends in', d: 'd', days: 'Days', hours: 'Hours', mins: 'Minutes', secs: 'Seconds', off: 'off', all: 'everything', close: 'Close the sale banner', limited: 'Limited time' },
  ar: { except: 'ما عدا', ends: 'ينتهي خلال', d: 'ي', days: 'أيام', hours: 'ساعات', mins: 'دقائق', secs: 'ثوانٍ', off: 'خصم', all: 'كل المنتجات', close: 'إغلاق شريط العروض', limited: 'لفترة محدودة' },
};
const store = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } } };

let C, CATS = [], tick = 0;

function what(c, L) {
  const T = TXT[L], name = id => { const x = CATS.find(k => k.id === id); return (x && (L === 'ar' ? x.ar || x.en : x.en)) || id; };
  const join = a => (a.length > 3 ? `${a.slice(0, 3).join(L === 'ar' ? '، ' : ', ')} …` : a.join(L === 'ar' ? ' و' : ' & '));
  const list = c.scope === 'all' ? T.all : c.except?.length ? `${T.all} ${T.except} ${join(c.except.map(name))}` : join(c.targets.map(name));
  return { pct: c.percent != null ? `${+c.percent}%` : '', on: list };
}
const href = c => new URL(c.scope === 'all' || !c.targets.length ? '../../shop.html' : `../../shop.html?cat=${encodeURIComponent(c.targets[0])}`, import.meta.url).href;
const left = c => Math.max(0, Date.parse(c.ends_at) - Date.now());
const parts = ms => { const s = Math.floor(ms / 1000); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; };
const pad = n => String(n).padStart(2, '0');
const theme = c => { const t = c.banner.theme || {}; return `--s-bg:${t.bg || '#0B0D0F'};--s-fg:${t.fg || '#F2F0EA'};--s-ac:${t.accent || '#C8A96E'}`; };

function barHTML(c, L) {
  const b = c.banner, T = TXT[L], w = what(c, L);
  const pctTxt = w.pct ? (L === 'ar' ? `${T.off} <b>${w.pct}</b> على ${esc(w.on)}` : `<b>${w.pct}</b> ${T.off} ${esc(w.on)}`) : esc(b[`line_${L}`] || '');
  return `<div class="sale-bar-in">
    <span class="sale-ico" aria-hidden="true">${esc(b.icon || '🏷️')}</span>
    <strong class="sale-h">${esc(b[`headline_${L}`])}</strong>
    ${w.pct ? `<span class="sale-pct-m">-${w.pct}</span>` : ''}
    <span class="sale-pct-s">${pctTxt}</span>
    ${b.countdown ? `<span class="sale-cd" role="timer"><span class="sale-cd-k">${T.ends}</span> <span data-sale-cd></span></span>` : ''}
    <a class="sale-go" href="${esc(href(c))}">${esc(b[`cta_${L}`])} <span aria-hidden="true">${L === 'ar' ? '←' : '→'}</span></a>
    <button type="button" class="sale-x" data-sale-x aria-label="${T.close}">×</button></div>`;
}

function heroHTML(c, L) {
  const b = c.banner, T = TXT[L], w = what(c, L);
  const clock = b.countdown ? `<div class="sale-clock" role="timer" aria-label="${T.ends}">${[T.days, T.hours, T.mins, T.secs].map((k, i) => `<div><b data-sale-u="${i}">00</b><span>${k}</span></div>`).join('')}</div>` : '';
  return `<div class="container sale-hero-in">
    <div class="sale-copy"><p class="sale-eyebrow"><span aria-hidden="true">${esc(b.icon || '🏷️')}</span> ${T.limited}</p>
      <h2>${esc(b[`headline_${L}`])}</h2>
      ${w.pct ? `<p class="sale-big">${L === 'ar' ? `${T.off} <b>${w.pct}</b>` : `<b>${w.pct}</b> ${T.off.toUpperCase()}`}<span>${L === 'ar' ? 'على ' : 'on '}${esc(w.on)}</span></p>` : ''}
      ${b[`line_${L}`] ? `<p class="sale-line">${esc(b[`line_${L}`])}</p>` : ''}
      <a class="sale-cta" href="${esc(href(c))}">${esc(b[`cta_${L}`])} <span aria-hidden="true">${L === 'ar' ? '←' : '→'}</span></a></div>
    ${clock}</div>`;
}

function update() {
  const ms = left(C);
  if (!ms) { stop(); return; }
  const [d, h, m, s] = parts(ms), T = TXT[lang()];
  document.querySelectorAll('[data-sale-cd]').forEach(el => { el.textContent = d ? `${d}${T.d} ${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}:${pad(s)}`; });
  document.querySelectorAll('[data-sale-u]').forEach(el => { el.textContent = pad([d, h, m, s][+el.dataset.saleU]); });
}
function stop() {
  clearInterval(tick);
  document.querySelector('.sale-bar')?.remove(); document.querySelector('.sale-hero')?.remove();
  document.documentElement.classList.remove('has-sale');
}

function render() {
  const L = lang(), b = C.banner;
  document.documentElement.classList.toggle('sale-rtl', L === 'ar');
  let bar = document.querySelector('.sale-bar');
  const closed = store.get(`sale.x.${C.id}`);
  if (b.bar && !closed && document.getElementById('site-header')) {
    if (!bar) { bar = document.createElement('aside'); bar.className = 'sale-bar'; document.body.prepend(bar); }
    bar.setAttribute('style', theme(C)); bar.setAttribute('aria-label', b[`headline_${L}`]); bar.dir = L === 'ar' ? 'rtl' : 'ltr';
    bar.innerHTML = barHTML(C, L);
    document.documentElement.classList.add('has-sale');
  }
  const hero = document.getElementById('hero');
  if (b.hero && hero && document.body.classList.contains('page-home')) {
    let box = document.querySelector('.sale-hero');
    if (!box) {
      box = document.createElement('section'); box.className = 'sale-hero'; hero.after(box);
      // the home page moves its sections in after the hero as it builds: keep the sale banner right under the hero
      new MutationObserver(() => { if (box.isConnected && box.previousElementSibling !== hero) hero.after(box); }).observe(hero.parentElement, { childList: true });
    }
    box.setAttribute('style', theme(C)); box.setAttribute('aria-label', b[`headline_${L}`]); box.dir = L === 'ar' ? 'rtl' : 'ltr';
    box.innerHTML = heroHTML(C, L);
  }
  update();
}

export function start(remote) {
  const live = (remote?.campaigns || []).filter(c => c?.banner && Date.parse(c.ends_at) > Date.now() && !(Date.parse(c.starts_at) > Date.now()));
  if (!live.length) return;
  C = live[0]; CATS = remote.categories || [];
  css();
  const go = () => {
    render();
    clearInterval(tick); tick = setInterval(update, 1000);
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go, { once: true }) : requestAnimationFrame(go);
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-sale-x]')) return;
    store.set(`sale.x.${C.id}`, '1');
    document.querySelector('.sale-bar')?.remove(); document.documentElement.classList.remove('has-sale');
  });
}
