// Gaming PCs: the five series, each with its build to change and its price (owner, 2026-12-03: "move this from the main
// page and put it here in this card: when the customer clicks Explore he goes there directly and finds these builds").
// The home page's "Every frame, every game" film card opens this page (config.js REELS); the panel is the one that stood
// on the home page under the Explore films ("Choose your deity": the deity tabs, the dial, the stage photo and the spec
// console from finder.js), moved here unchanged.
import { initPage, filmHTML, $, $$, t, Llist, isAr, L, esc, money, taxNote, mediaHTML, hydrateMedia, reduceMotion, glyph, animateNumber, market, ICON } from './ui.js?v=6110aa18bb';
import { stageHTML, mountStage } from './photostage.js?v=6110aa18bb';
import { SERIES, seriesProducts, fromPrice, OFF_LIST } from './catalog.js?v=6110aa18bb';
import { SERIES_ORDER } from './lineup.js?v=6110aa18bb';
import { SERIES_PHOTO, seriesBuild, buildHTML, buildPhoto, buildMedia, buildLink, snapBuild } from './finder.js?v=6110aa18bb';
import { ACCENT_HEX } from './art.js?v=6110aa18bb';

initPage();

// ── Cover film (owner, 2026-12-03: "add cover banner in this Page, keep playing") ───────────────────────────────────
// It plays from the start and keeps playing, reduced motion included (the owner's wish): again when the tab comes back,
// when the page returns from the back/forward cache, and whenever the browser pauses it on its own (a power saver, an
// autoplay rule: then the first touch anywhere starts it). Only the corner button stops it, and only until pressed again.
{
  const vid = $('[data-gp-cover-vid]'), btn = $('[data-gp-cover-toggle]');
  let held = false;   // paused by the visitor
  const play = () => { if (!vid || held || !vid.paused) return; vid.muted = true; vid.play()?.catch?.(() => {}); };
  const label = () => {
    const txt = held ? t('gp.cover.play', 'Play the video') : t('gp.cover.pause', 'Pause the video');
    btn?.setAttribute('aria-pressed', String(held)); btn?.setAttribute('aria-label', txt); btn?.setAttribute('title', txt);
  };
  if (vid) {
    vid.addEventListener('pause', () => { if (!held && !document.hidden) setTimeout(play, 250); });
    vid.addEventListener('canplay', play);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
    addEventListener('pageshow', play);
    addEventListener('pointerdown', play, { passive: true });
    btn?.addEventListener('click', () => { held = !held; if (held) vid.pause(); else play(); label(); });
    // the browser picks the wide or the tall cut once, at load: a window or tablet that crosses 700 px picks again,
    // carrying on from the same moment
    matchMedia('(max-width: 700px)').addEventListener?.('change', () => {
      const at = vid.currentTime; vid.load();
      vid.addEventListener('loadedmetadata', () => { vid.currentTime = at % (vid.duration || Infinity); play(); }, { once: true });
    });
    label(); play();
  }
}

// ── Series ("Choose your deity") ────────────────────────────────────────────
const PAN = SERIES_ORDER.filter(k => !OFF_LIST.has(k));   // the five series, cheapest first (lineup.js price bands, 2026-12-02; ELIXIR has its own page)
const STEP = 360 / PAN.length;                                                     // the symbols' spacing on the dial
const pan = $('.pantheon'), tabs = $('[data-pan-tabs]'), info = $('[data-pan-info]'), panMedia = $('[data-pan-media]');
// the model each series is shown with: the one whose maker photo shows a complete, lit build (owner, 2026-11-28:
// "premium photos … like real builds"), else the best seller, else the flagship
const SHOWCASE = { anubis: 'anubis-3', osiris: 'osiris-1', horus: 'horus-1', bastet: 'bastet-3', amun: 'amun-classic-2' };   // the five price bands (2026-12-02)
// Anubis and Osiris stand on the stage as the owner's own builds, the same two as the cards under the hero (owner,
// 2026-11-29: "the anubis and osiris is the same card … edit them and add them to choose your deity"): Anubis III Max
// and Osiris Apex, cut at the base so the stage draws its own reflection, lightly graded (assets/img/home/pan-*.webp).
// "Customise" opens that exact build, as its card under the hero does.
const PAN_PHOTO = SERIES_PHOTO;   // finder.js: the same four photos head the compare table
const heroOf = k => { const items = seriesProducts(k); return items.find(p => p.id === SHOWCASE[k] && (p.photo || PAN_PHOTO[k])) || items.find(p => p.tags.includes('best')) || items[items.length - 1]; };
const panHref = (k, hero) => { const o = PAN_PHOTO[k]; return o?.tier && hero.id === SHOWCASE[k] ? `configure.html?preset=${hero.id}&tier=${o.tier}&color=${o.color}&view=photo` : `configure.html?preset=${hero.id}`; };
tabs.innerHTML = PAN.map((k, i) => `<button role="tab" id="tab-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-k="${k}" style="--ca:${ACCENT_HEX[SERIES[k].accent]}">
  <span class="pt-glyph">${glyph(SERIES[k].glyph, { size: 30 })}</span><span class="pt-name">${esc(L(SERIES[k], 'name'))}</span>${(lo => (Number.isFinite(lo) ? `<span class="pt-from">${t('pan.from', 'From')} <b data-price="${lo}">${money(lo)}</b></span>` : ''))(Math.min(seriesBuild(k)?.low.v.price ?? Infinity, fromPrice(k)))}</button>`).join('');   // every PC of the series counts (range PCs joined, 2026-12-02)
// the four deity symbols on the circle; the dial turns the chosen one to the top (owner, 2026-11-29: "the circle this
// symbols"), and a water-crystal floor under each build ("reflect as water crystal"): a soft ripple (an SVG
// displacement filter, still) on the reflection and slow light lines drifting on the water (main.css)
const dial = document.createElement('div'); dial.className = 'pan-dial'; dial.setAttribute('aria-hidden', 'true');
dial.innerHTML = PAN.map((k, i) => `<span class="pan-sym" data-sym="${k}" style="--a:${i * STEP}deg;--ca:${ACCENT_HEX[SERIES[k].accent]}">${glyph(SERIES[k].glyph, { size: 22 })}</span>`).join('');
panMedia.before(dial);
// Safari before 16 has no container units (the dial radius is 47.5cqw in main.css): give it the radius in pixels instead
if (!CSS.supports('width', '1cqw')) {
  const fitDial = () => dial.style.setProperty('--pan-r', `${dial.parentElement.clientWidth * .475}px`);
  fitDial(); addEventListener('resize', fitDial);
}
if (!document.getElementById('pan-water')) document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><filter id="pan-water" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.05" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
let rot = 0;
const turnDial = k => {
  const target = -PAN.indexOf(k) * STEP, d = ((((target - rot) % 360) + 540) % 360) - 180;   // the short way round
  rot += d; dial.style.setProperty('--rot', `${rot}deg`);
  $$('[data-sym]', dial).forEach(x => x.classList.toggle('on', x.dataset.sym === k));
};
let cur = null;
function showSeries(k, instant = false) {
  const s = SERIES[k], items = seriesProducts(k), hero = heroOf(k), from = fromPrice(k), c = seriesBuild(k), price = c ? c.cur.v.price : from;
  pan.style.setProperty('--sa', ACCENT_HEX[s.accent]);
  turnDial(k);
  $$('button', tabs).forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  const body = `<p class="eyebrow">${esc(L(s, 'epithet'))}</p>
    <h3 class="pan-name">${esc(L(s, 'name'))}</h3>
    <p class="lead">${esc(L(s, 'desc'))}</p>
    <ul class="pan-hl">${Llist(s.highlights, s.highlightsAr).map((h, i) => `<li style="--i:${i}">${ICON.check}<span>${esc(h)}</span></li>`).join('')}</ul>
    ${c ? `<div class="pan-build" data-pan-build data-track-list="Home: ${esc(k)} series">${buildHTML(c)}</div>`
      : `<div class="pan-models" data-track-list="Home: ${esc(k)} series">${items.map(p => `<a href="product.html?id=${p.id}" class="pan-model"><span>${esc(p.name)}</span><small>${esc(p.short)}</small><b data-price="${p.price}">${money(p.price)}</b></a>`).join('')}</div>
    <div class="pan-price"><span class="muted">${t('pan.from', 'From')}</span><strong data-price="${from}">${money(from)}</strong><small data-tax-note>${taxNote()}</small></div>`}
    ${market().tabby ? `<p class="tabby">${t('pan.tabby', 'or 4 interest-free payments of {x} with Tabby', { x: `<span data-quarter="${price}">${money(price / 4)}</span>` })}</p>` : ''}
    <div class="pan-ctas"><a class="btn btn-gold" data-pan-cfg href="${c ? buildLink(c) : panHref(k, hero)}">${t('cta.customize', 'Customise')} ${ICON.arrow}</a><a class="btn btn-ghost" href="shop.html?series=${k}">${t('cta.viewSeries', 'View the series')}</a></div>`;
  const swap = () => { info.innerHTML = body; info.classList.remove('out'); void info.offsetWidth; info.classList.add('in'); };
  if (instant || reduceMotion) swap(); else { info.classList.remove('in'); info.classList.add('out'); setTimeout(swap, 260); }
  stageTo(k, c, hero, true);
  cur = k;
}
// the stage: the chosen build's real photo on the 3D stage (drag turns it through the maker's angles) — the series
// photo for its own build — a film or 3D render only without one. A new series grows from its glyph, a new build from
// the middle of the stage.
const photoKey = (c, hero) => { const p = c ? buildPhoto(c) : hero.photo; return p ? (p.src || p.angles?.[0]?.src || '') : `m:${c ? `${c.cur.fam.id}:${c.cur.v.tier}:${c.cur.v.color}` : hero.id}`; };
function stageTo(k, c, hero, fromTab) {
  const fam = c ? c.cur.fam : hero, alt = fam.name;
  const photo = c ? buildPhoto(c) : (PAN_PHOTO[k] && hero.id === SHOWCASE[k] ? { kind: 'img', cut: true, ...PAN_PHOTO[k] } : hero.photo);
  const reflect = photo?.refl !== false;
  const layer = document.createElement('div'); layer.className = 'pan-layer';
  layer.innerHTML = photo ? stageHTML(photo, { alt, reflect }) : fam.video ? filmHTML(fam) : mediaHTML(c ? buildMedia(c) : hero.media, { size: 960, alt });
  const tb = (fromTab ? $(`[data-k="${k}"] .pt-glyph`, tabs) : panMedia).getBoundingClientRect(), mb = panMedia.getBoundingClientRect();
  layer.style.setProperty('--ox', `${tb.left + tb.width / 2 - mb.left}px`); layer.style.setProperty('--oy', `${tb.top + tb.height / 2 - mb.top}px`);
  if (reflect) layer.querySelector('[data-ps3-obj]')?.insertAdjacentHTML('beforeend', '<i class="pan-water" aria-hidden="true"></i>');
  panMedia.append(layer); hydrateMedia(layer); mountStage(layer.querySelector('[data-ps3]'));
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('in')));
  // the build before it fades back and away while the new one rises in (main.css .pan-layer)
  $$('.pan-layer', panMedia).slice(0, -1).forEach(old => { old.classList.add('leaving'); setTimeout(() => old.remove(), 1000); });
  panMedia.dataset.shown = photoKey(c, hero);
}
// a choice in the panel: the nearest real build, its parts and price follow, the stage changes when the picture does
info.addEventListener('click', e => {
  const ch = e.target.closest('[data-cb-k]'); if (!ch) return;
  const c = seriesBuild(cur); if (!c) return;
  const before = snapBuild(c, ch.dataset.cbK, ch.dataset.cbV); if (!before) return;
  const box = $('[data-pan-build]', info); box.innerHTML = buildHTML(c, before);
  // keep the keyboard where it was: on the same arrow, or on the chosen segment
  const d = ch.dataset.cbK, dir = ch.dataset.dir;
  $(dir ? `[data-gbt="${d}"] .gbt-arr[data-dir="${dir}"]` : `[data-gbt="${d}"] .gbt-seg.on`, box)?.focus({ preventScroll: true });
  animateNumber($('[data-pan-total]', box), c.cur.v.price, n => money(n));
  $('[data-pan-cfg]', info)?.setAttribute('href', buildLink(c));
  const q = $('[data-quarter]', info); if (q) { q.dataset.quarter = c.cur.v.price; q.textContent = money(c.cur.v.price / 4); }
  if (photoKey(c) !== panMedia.dataset.shown) stageTo(cur, c, null, false);
});
tabs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); b && b.dataset.k !== cur && showSeries(b.dataset.k); });
// a symbol on the dial opens its series, as its tab does (owner, 2026-12-02); the tabs stay the keyboard way in
dial.addEventListener('click', e => { const s = e.target.closest('[data-sym]'); s && s.dataset.sym !== cur && showSeries(s.dataset.sym); });
tabs.addEventListener('keydown', e => {
  const i = PAN.indexOf(cur), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  const n = PAN[(i + (isAr() ? -d : d) + PAN.length) % PAN.length]; showSeries(n); $(`[data-k="${n}"]`, tabs).focus();
});
showSeries('anubis', true);
document.addEventListener('market:change', () => showSeries(cur, true));
// Warm the render cache for the other series so switching is instant.
setTimeout(() => PAN.forEach(k => { const h = heroOf(k); if (PAN_PHOTO[k] && h.id === SHOWCASE[k]) new Image().src = PAN_PHOTO[k].src;
  else if (h.photo) new Image().src = h.photo.angles?.[0]?.src || h.photo.src;
  else if (!h.video) import('./studio.js?v=6110aa18bb').then(s => s.shot(h.media, 960)); }), 2500);
