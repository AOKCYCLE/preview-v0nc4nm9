import { initPage, $, $$, t, tr, isAr, L, esc, money, refreshPrices, mediaHTML, hydrateMedia, productCard, reduceMotion, finePointer, glyph, market, ICON } from './ui.js?v=b463840565';
import { mountFaq } from './faq.js?v=b463840565';
import { kaSVG } from './ka.js?v=b463840565';
import { SERIES, CATEGORIES, PRODUCTS, byTag, byId, seriesProducts, fromPrice, catCount, skuCount, lookPhoto, TIERS, variantOf } from './catalog.js?v=b463840565';
import { MARKETS, TRUST, ASSEMBLY_FEE, BRAND, HERO_BANNERS, REELS } from './config.js?v=b463840565';
import { numLocale, getLang } from './i18n.js?v=b463840565';
import { mountFinder } from './finder.js?v=b463840565';
import { mountNews } from './news.js?v=b463840565';
import { PARTS, part, buildTo3D } from './parts.js?v=b463840565';

initPage();
const html = document.documentElement;
const { gsap, ScrollTrigger } = window;
$$('[data-brand]').forEach(el => (el.textContent = BRAND.name));

// ── Hero banner: four hbSlides (config.js → HERO_BANNERS) ────────────────────────────────────────────────────────
// Slide 1 is a live graphics card (gpu3d.js): it leans toward the pointer, turns when dragged, and spins its fans up
// while it is hbHeld. Slides 2–4 are banner slots: a picture from media/banners when one is set, else a product render.
// The hbSlides advance on their own every few seconds, and stop while the pointer is on the banner or it is in use.
const pre = $('#preloader'), count = $('[data-pl-count]');
let shown = 0, target = 24;
const tick = () => { shown += (target - shown) * .07; count.textContent = Math.round(shown); if (!pre.classList.contains('done')) requestAnimationFrame(tick); };
requestAnimationFrame(tick); setTimeout(() => (target = Math.max(target, 68)), 400);

const hb = $('[data-hero]'), SLIDE_MS = 7000;
// a slide edited in the back office may carry its own text per language ([key, English, {ar, fr, es}])
const hbFill = (s, x) => { const n = catCount(s.count).toLocaleString(numLocale()), own = x[2]?.[getLang()];
  return own ? own.replace(/\{n\}/g, n) : t(x[0] ?? x[1], x[1], { n }); };
const SWATCHES = [['ivory', '#EDE5D3'], ['emerald', '#2FA36F'], ['lapis', '#5B7BD0'], ['crimson', '#C43A4A']];
// The set every banner model stands in (owner, 2026-11-28: "super premium banners like HYPERPC, and I can colour them
// in 3D"): a dark textured wall washed in the chosen light colour, a top spotlight and a plinth — all CSS, all original.
const SET = '<i class="hb-wall" aria-hidden="true"></i><i class="hb-beam" aria-hidden="true"></i><i class="hb-plinth" aria-hidden="true"></i>';
const FIN = [['obsidian', '#1b1c20'], ['alabaster', '#ecebe7']];
const swatchRow = (s, sel) => `<span class="hb-sw" role="group" aria-label="${t('hb.light', 'Light colour')}">${SWATCHES.map(([k, hex]) => `<button type="button" data-hb-light="${k}" data-hb-for="${s.key}" style="--c:${hex}" aria-label="${k}" aria-pressed="${k === sel}"></button>`).join('')}</span>`;
function slideVisual(s, i) {
  if (s.stage) return `${SET}<canvas class="hb-3d" data-hb-3d="${s.key}" tabindex="0" aria-label="${esc(byId(s.product)?.name || '')} — ${t('hb.drag3d', 'drag to turn')}"></canvas>
    <div class="hb-hud"><span class="hb-hint">${t('hb.hint3d', 'Drag to turn · pick a light and a finish')}</span>${swatchRow(s, s.stage.accent)}
      <span class="hb-sw hb-fin" role="group" aria-label="${t('hb.finish', 'Finish')}">${FIN.map(([k, hex]) => `<button type="button" data-hb-fin="${k}" data-hb-for="${s.key}" style="--c:${hex}" aria-label="${k === 'obsidian' ? t('pdp.black', 'Black') : t('pdp.white', 'White')}" aria-pressed="${k === s.stage.finish}"></button>`).join('')}</span></div>`;
  if (s.live === 'gpu') return `${SET}<canvas id="gpu-canvas" tabindex="0" aria-label="${t('hb.gpu.aria', 'Graphics card in 3D. Drag to turn it; press and hold to spin the fans up.')}"></canvas>
    <div class="hb-hud"><span class="hb-rpm"><b data-rpm>900</b> RPM</span><span class="hb-hint">${t('hb.hint', 'Hold to spin up · drag to turn')}</span>
      <span class="hb-sw" role="group" aria-label="${t('hb.light', 'Light colour')}">${SWATCHES.map(([k, hex], j) => `<button type="button" data-hb-light="${k}" style="--c:${hex}" aria-label="${k}" aria-pressed="${j === 0}"></button>`).join('')}</span></div>`;
  const pic = (src, mob) => `<picture>${mob ? `<source media="(max-width: 960px)" srcset="${esc(mob)}">` : ''}<img class="hb-img${s.film ? ' hb-poster' : ''}" src="${esc(src)}" alt="" ${i ? (s.hyper ? 'fetchpriority="low"' : 'loading="lazy"') : 'fetchpriority="high"'} decoding="async"></picture>`;   // the HYPERPC cards load all three pictures (low priority after the first) so none slides in empty
  // a film slide: its poster at once, the film behind it (home.js → FILMS)
  if (s.film) return `${pic(s.film.poster, s.film.posterMobile)}<video class="hb-img hb-vid" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`;
  if (s.image) return s.imageMobile ? pic(s.image, s.imageMobile) : `<img class="hb-img" src="${esc(s.image)}" alt="" ${i ? 'loading="lazy"' : ''} decoding="async">`;
  const media = s.media || byId(s.product)?.media;
  return media ? mediaHTML(media, { size: 900, alt: '' }) : '';
}
const hbTag = i => (i ? 'h2' : 'h1'), hbOff = i => (i ? ' tabindex="-1"' : '');
hb.innerHTML = `<div class="hb-track">${HERO_BANNERS.map((s, i) => `<article class="hb-slide hb-${s.key}${i ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${HERO_BANNERS.length}" aria-hidden="${!!i}" data-slide="${i}">
    <div class="hb-copy">${s.eyebrow ? `<p class="eyebrow">${hbFill(s, s.eyebrow)}</p>` : ''}
      <${hbTag(i)} class="h-1 ink hb-title">${hbFill(s, s.title)}</${hbTag(i)}>
      ${s.text ? `<p class="lead">${hbFill(s, s.text)}</p>` : ''}
      <div class="hero-ctas hb-ctas"><a class="btn btn-gold magnetic" href="${esc(s.href)}"${hbOff(i)}><span>${hbFill(s, s.cta)}</span>${ICON.arrow}</a>
        ${s.alt === false ? '' : `<a class="btn btn-ghost" href="configure.html"${hbOff(i)}>${t('cta.configure', 'Configure your PC')}</a>`}</div></div>
    <div class="hb-visual${s.live ? ' hb-live' : ''}">${slideVisual(s, i)}</div></article>`).join('')}</div>
  <button type="button" class="hb-arrow hb-prev" data-hb-step="-1" aria-label="${t('hb.prev', 'Previous slide')}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
  <button type="button" class="hb-arrow hb-next" data-hb-step="1" aria-label="${t('hb.next', 'Next slide')}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
  <div class="hb-tabs hb-dots" role="tablist" aria-label="${t('hb.tabs', 'Featured')}">${HERO_BANNERS.map((s, i) => `<button type="button" role="tab" aria-selected="${!i}" data-hb-tab="${i}" aria-label="${i + 1} / ${HERO_BANNERS.length}: ${esc(hbFill(s, s.tab).replace(/<[^>]+>/g, ''))}"><i><b></b></i></button>`).join('')}</div>`;
hydrateMedia(hb);
// HYPERPC's layout (config.js → HERO_HYPER): the dots and a pause button sit under the cards
const HYPER = HERO_BANNERS.some(x => x.hyper);
hb.classList.toggle('hb-hyper', HYPER);
if (HYPER) {
  const nav = document.createElement('div'); nav.className = 'hb-nav';
  nav.append($('.hb-dots', hb));
  nav.insertAdjacentHTML('beforeend', `<button type="button" class="hb-pause" data-hb-pause aria-pressed="false" aria-label="${t('hb.pause', 'Pause')}">
    <svg class="pz" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 1.5v7M7.5 1.5v7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    <svg class="pl" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 1.3v7.4L8.6 5z" fill="currentColor"/></svg></button>`);
  hb.append(nav);
}

const hbSlides = $$('.hb-slide', hb), hbTabs = $$('[data-hb-tab]', hb);
let hbCur = 0, hbHeld = false, hbHover = false, hbStart = performance.now(), gpu = null, heroInView = true;
const hbProgress = () => +hbTabs[hbCur].style.getPropertyValue('--p') || 0;
let hbPaused = false;
// Each card's place in the HYPERPC row: 0 in the middle, -1 / +1 peeking at the sides (the one that wraps around jumps
// without sliding across the screen)
function hbPlace(moved) {
  if (!HYPER) return;
  const n = hbSlides.length;
  hbSlides.forEach((el, j) => {
    let o = ((j - hbCur) % n + n) % n; if (o > n / 2) o -= n;
    const was = +el.style.getPropertyValue('--o') || 0;
    el.classList.toggle('hb-jump', !!moved && Math.abs(o - was) > 1);
    el.style.setProperty('--o', o);
  });
}
hbPlace();
// Film slides (HYPERPC: the picture first, the film loading behind it): the film loads a moment after the page, plays
// from the start each time its card comes round, and the next card follows when it ends. Reduced motion or data saver
// keep the poster. Phones get the 4:5 film.
const FILMS = hbSlides.map((el, j) => { const f = HERO_BANNERS[j]?.film, v = $('.hb-vid', el); return f && v ? { f, v, ready: false } : null; });
function filmLoad(j) {
  const x = FILMS[j]; if (!x || x.v.src || reduceMotion || navigator.connection?.saveData) return;
  x.v.src = matchMedia('(max-width: 960px)').matches ? x.f.mobile : x.f.desktop; x.v.preload = 'auto';
  x.v.addEventListener('canplay', () => { x.ready = true; filmSync(); }, { once: true });
  x.v.addEventListener('playing', () => x.v.classList.add('on'));
  x.v.addEventListener('ended', () => { if (hbCur === j) hbGo(j + 1); });
}
function filmSync() {
  FILMS.forEach((x, j) => { if (!x) return; const on = j === hbCur && heroInView && !document.hidden && !hbPaused;
    if (on && x.ready) x.v.play().catch(() => {}); else x.v.pause(); });
}
const slideMs = i => (FILMS[i] ? (FILMS[i].ready && FILMS[i].v.duration > 0 ? FILMS[i].v.duration * 1000 : 13200) : HERO_BANNERS[i]?.ms || SLIDE_MS);
// the films start loading only once the first card's picture is in, so they never slow it down
if (FILMS.some(Boolean)) {
  const first = $('.hb-slide[data-slide="0"] .hb-img', hb);
  let started = false;
  const start = () => { if (started) return; started = true; setTimeout(() => FILMS.forEach((x, j) => x && filmLoad(j)), 600); };
  if (!first || (first.complete && first.naturalWidth)) start();
  else { first.addEventListener('load', start, { once: true }); first.addEventListener('error', start, { once: true }); setTimeout(start, 10000); }
}
const STAGES = new Map();   // slide key → Promise of its live 3D stage (pc3d.js, transparent over the CSS set)
function hbStage(i) {
  const s = HERO_BANNERS[i]; if (!s?.stage) return null;
  if (!STAGES.has(s.key)) {
    const cv = $(`[data-hb-3d="${s.key}"]`, hb), p = byId(s.product), build = p?.build || p?.family?.default?.build;
    STAGES.set(s.key, !cv || !build ? Promise.resolve(null) : import('./pc3d.js?v=b463840565').then(m => m.createStage(cv, {
      mode: 'config', transparent: true, bloom: false, accent: s.stage.accent, glyph: SERIES[p.series]?.glyph || 'ankh',
      config: { ...buildTo3D(build), finish: s.stage.finish, accent: s.stage.accent }, yaw: -.62 }))
      .then(st => { if (s.stage.open) setTimeout(() => st.focus?.('mobo'), 900); return st; })
      .catch(err => { console.warn('banner 3D unavailable', err); const v = cv.closest('.hb-visual'); v.querySelector('.hb-hud')?.remove(); cv.outerHTML = mediaHTML(p.photo || p.media, { size: 900, alt: p.name }); hydrateMedia(v); return null; }));
  }
  return STAGES.get(s.key);
}
function hbRun(i) {   // pause every 3D stage but the shown one (and none while the banner is off screen)
  HERO_BANNERS.forEach((s, j) => STAGES.get(s.key)?.then(st => st && (j === i && heroInView && !document.hidden ? st.resume() : st.pause())));
  if (HERO_BANNERS[i]?.stage) hbStage(i)?.then(st => st && heroInView && hbCur === i && st.resume());
}
function hbGo(i) {
  i = (i + hbSlides.length) % hbSlides.length; if (i === hbCur) return;
  hbSlides.forEach((el, j) => { const on = j === i; el.classList.toggle('on', on); el.setAttribute('aria-hidden', !on); $$('a', el).forEach(a => (a.tabIndex = on ? 0 : -1)); });
  hbTabs.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.style.setProperty('--p', 0); });
  hbCur = i; hbStart = performance.now(); hbRun(i);
  hbPlace(true);
  if (FILMS[i]) { filmLoad(i); FILMS[i].v.currentTime = 0; }
  filmSync();
  if (gpu) i === 0 && heroInView ? gpu.resume() : gpu.pause();
}
hb.addEventListener('click', e => {
  // HYPERPC: a peeking card is a way to it; the pause button stops the cards (and the film)
  const peek = HYPER && e.target.closest('.hb-slide:not(.on)');
  if (peek) { e.preventDefault(); return hbGo(+peek.dataset.slide); }
  const pz = e.target.closest('[data-hb-pause]');
  if (pz) {
    hbPaused = !hbPaused; pz.setAttribute('aria-pressed', hbPaused); pz.setAttribute('aria-label', hbPaused ? t('hb.play', 'Play') : t('hb.pause', 'Pause'));
    if (!hbPaused) hbStart = performance.now() - slideMs(hbCur) * hbProgress();
    return filmSync();
  }
  const tb = e.target.closest('[data-hb-tab]'); if (tb) return hbGo(+tb.dataset.hbTab);
  const step = e.target.closest('[data-hb-step]'); if (step) return hbGo(hbCur + +step.dataset.hbStep);
  const sw = e.target.closest('[data-hb-light]');
  if (sw) {
    const key = sw.dataset.hbFor, row = sw.parentElement;
    if (key) STAGES.get(key)?.then(st => st?.setAccent(sw.dataset.hbLight)); else gpu?.setAccent(sw.dataset.hbLight);
    sw.closest('.hb-visual').style.setProperty('--hc', sw.style.getPropertyValue('--c'));
    $$('[data-hb-light]', row).forEach(b => b.setAttribute('aria-pressed', b === sw));
  }
  const fin = e.target.closest('[data-hb-fin]');
  if (fin) { STAGES.get(fin.dataset.hbFor)?.then(st => st?.setConfig({ finish: fin.dataset.hbFin })); $$('[data-hb-fin]', fin.parentElement).forEach(b => b.setAttribute('aria-pressed', b === fin)); }
});
$('.hb-tabs', hb).addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  hbGo(hbCur + (e.key === 'ArrowRight' ? 1 : -1) * (isAr() ? -1 : 1)); hbTabs[hbCur].focus();
});
hb.addEventListener('pointerenter', () => (hbHover = !HYPER));   // HYPERPC keeps going under the pointer (it has a pause button)
hb.addEventListener('pointerleave', () => { hbHover = false; hbStart = performance.now() - slideMs(hbCur) * hbProgress(); });
// swipe on touch screens (not on the live card, which turns when dragged)
let hbSx = null;
hb.addEventListener('touchstart', e => { hbSx = e.target.closest('#gpu-canvas') ? null : e.touches[0].clientX; }, { passive: true });
hb.addEventListener('touchend', e => {
  if (hbSx == null) return; const dx = e.changedTouches[0].clientX - hbSx;
  if (Math.abs(dx) > 50) hbGo(hbCur + (dx < 0 ? 1 : -1) * (isAr() ? -1 : 1)); hbSx = null;
});
(function auto(now) {
  requestAnimationFrame(auto);
  const ms = slideMs(hbCur), film = FILMS[hbCur];
  if (reduceMotion || hbHover || hbHeld || hbPaused || document.hidden || !heroInView) { hbStart = now - ms * hbProgress(); return; }
  // a playing film fills its dot as it plays and moves on when it ends ('ended' above)
  if (film?.ready && film.v.duration > 0) { hbTabs[hbCur].style.setProperty('--p', Math.min(1, film.v.currentTime / film.v.duration).toFixed(4)); return; }
  const p = Math.min(1, (now - hbStart) / ms); hbTabs[hbCur].style.setProperty('--p', p.toFixed(4));
  if (p >= 1) hbGo(hbCur + 1);
})(performance.now());

const canvas = $('#gpu-canvas'), hbRpm = $('[data-rpm]', hb);
const hbOnBoost = on => { hbHeld = on; canvas.closest('.hb-visual').classList.toggle('boost', on); };
const hbOnRpm = v => { if (hbRpm.textContent !== String(v)) hbRpm.textContent = v; };
const gpuReady = canvas ? import('./gpu3d.js?v=b463840565')
  .then(m => m.createGPUStage(canvas, { accent: 'ivory', reduceMotion, onBoost: hbOnBoost, onRpm: hbOnRpm }))
  .then(s => { gpu = s; target = 92; if (hbCur === 0 && heroInView) s.resume(); return s; })
  .catch(err => {   // no WebGL: a real graphics-card photo stands in for the live one
    console.error(err); html.classList.add('no-webgl');
    const p = PRODUCTS.find(x => x.cat === 'graphics-cards' && x.media?.kind === 'img' && !x.media.placeholder && !x.colors);
    canvas.closest('.hb-visual').innerHTML = p ? mediaHTML(p.media, { size: 900, alt: p.name }) : '';
  }) : Promise.resolve();
new IntersectionObserver(([e]) => { heroInView = e.isIntersecting; if (gpu) heroInView && hbCur === 0 && !document.hidden ? gpu.resume() : gpu.pause(); hbRun(hbCur); filmSync(); }).observe(hb);
// warm the next banner's 3D set once the page has settled, so the first switch is instant
setTimeout(() => hbStage(1)?.then(st => st && hbCur !== 1 && st.pause()), 6000);
document.addEventListener('visibilitychange', () => { if (gpu) !document.hidden && heroInView && hbCur === 0 ? gpu.resume() : gpu.pause(); filmSync(); });
// The page opens as soon as it is ready (owner, 2026-11-30: "the page takes too much on the first visit, I want it super
// fast"): the 3D card gets at most 0.7 s to appear first, then it fades in inside the hero when it is built; later
// visits in the same session open at once
const seen = (() => { try { return sessionStorage.getItem('giltro.pl') === '1'; } catch { return false; } })();
try { sessionStorage.setItem('giltro.pl', '1'); } catch { /* private mode */ }
Promise.race([gpuReady, new Promise(r => setTimeout(r, seen ? 0 : 700))]).then(() => { target = 100; setTimeout(reveal, reduceMotion || seen ? 0 : 160); });
function reveal() { count.textContent = '100'; pre.classList.add('done'); html.classList.add('loaded'); setTimeout(() => pre.remove(), 1500); }

$('[data-trust]').innerHTML = TRUST.slice(0, 3).map(x => `<li>${ICON.check}<span>${t(x.key, x.en)}</span></li>`).join('');

// Magnetic primary buttons.
if (finePointer && !reduceMotion) $$('.magnetic').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`; });
  b.addEventListener('pointerleave', () => (b.style.transform = ''));
});

// ── Film cards (owner, 2026-11-28, after porsche.com): the four series and four "Explore" films ──────────────────────
// Large dark cards: a muted, looping film fills each (our own GILTRO films; a YouTube clip plays in YouTube's own player
// and is credited to its channel), the name on top, a tag and one line at the foot, and the whole card is the way in.
// Films load and play only while their card is on screen, and pause when it leaves.
// the still sits over the film (porsche.com): on a computer it fades away while the film plays under the pointer
const filmHTMLx = name => `<video class="xc-film" muted loop playsinline preload="none" poster="media/video/${name}.jpg" data-src="media/video/${name}-1080.mp4" aria-hidden="true"></video>
  <img class="xc-still" src="media/video/${name}.jpg" alt="" loading="lazy" decoding="async">`;
const ctaHTML = () => `<span class="xc-cta" aria-hidden="true"><span class="xc-cta-t">${t('xc.explore', 'Explore')}</span>${ICON.arrow}</span>`;
const ytPoster = r => `https://i.ytimg.com/vi/${r.yt}/${(r.ratio || 16 / 9) < 1 ? 'oar2' : 'maxresdefault'}.jpg`;
const ytHTML = r => `<img class="xc-poster" src="${ytPoster(r)}" alt="" loading="lazy" decoding="async" data-fallback="https://i.ytimg.com/vi/${r.yt}/hqdefault.jpg">
  <span class="xc-yt" data-yt="${esc(r.yt)}" data-start="${r.start || 0}" data-end="${r.end || 0}" data-title="${esc(r.credit || '')}" style="--r:${r.ratio || 16 / 9}"></span>`;
const reelCard = r => {
  const title = t(r.title[0], r.title[1]);
  return `<article class="xc xc-reel xc-${r.key}">
    <a class="xc-link" href="${esc(r.href)}" aria-label="${esc(title)} — ${t('xc.explore', 'Explore')}"></a>
    <div class="xc-media">${r.yt ? ytHTML(r) : filmHTMLx(r.film)}</div>
    <header class="xc-top"><h3 class="xc-name">${esc(title)}</h3></header>
    <footer class="xc-foot"><div class="xc-copy"><span class="xc-tag">${esc(t(r.tag[0], r.tag[1]))}</span><p>${esc(t(r.text[0], r.text[1]))}</p>
      ${r.yt && r.credit ? `<a class="xc-credit" href="https://www.youtube.com/watch?v=${esc(r.yt)}${r.start ? `&t=${r.start}s` : ''}" target="_blank" rel="noopener">${t('xc.video', 'Video')}: ${esc(r.credit)} · YouTube</a>` : ''}</div>
      ${ctaHTML()}</footer></article>`;
};
// The four Explore films take the place of the four series film cards (owner, 2026-11-29: "remove the 4 cards 'Choose
// your deity' fully, put the 'Made by hand, made for you' 4 videos instead"), under their own heading, and the separate
// Explore section further down is gone. The "Choose your deity" series panel that stood under them has its own page now,
// gaming-pcs.html, which the Gaming PCs film opens (owner, 2026-12-03: "when the customer clicks Explore he goes there
// directly and finds these builds").
const deities = $('[data-deities]');
if (deities) {
  const panHead = deities.previousElementSibling?.classList.contains('sec-head') ? deities.previousElementSibling : null;
  deities.insertAdjacentHTML('beforebegin', `<header class="sec-head center" id="explore"><p class="eyebrow">${t('xc.eyebrow', 'Explore')}</p>
    <h2 class="h-1 ink">${t('xc.title', 'Made by hand, made for you')}</h2></header>`);
  deities.innerHTML = REELS.map(reelCard).join('');
  if (panHead) deities.after(panHead);
}
$('[data-reels]')?.remove();
$$('.xc-poster[data-fallback]').forEach(img => img.addEventListener('error', () => { if (img.src !== img.dataset.fallback) img.src = img.dataset.fallback; }, { once: true }));

// ── Gaming PCs: two builds and "Build your own" (owner, 2026-11-29, after hyperpc.ae's three cards) ─────────────────
// Right under the hero, three cards alike — Porsche's card size and corners, HYPERPC's violet with a crystal floor —
// each showing one of the owner's own builds (media/home/s3-*.webp: the owner's photos, the PC cut out along its outline,
// sharpened, with its reflection on the floor). Under each card, as on hyperpc.ae: the build's name, the series'
// graphics range, what it is, and the series' price range. The button opens that exact build in the configurator, on the
// real photo of its case: Anubis III Max (about AED 18,000) and Osiris Apex (over AED 50,000, built in the same ASUS ROG
// Hyperion case as the photo). The third card opens the configurator. "Compare models" jumps to the comparison table.
const S3 = [
  { series: 'anubis', fam: 'anubis-3', tier: 'max', color: 'black', img: 'media/home/s3-build-1.webp', what: ['s3.whatAnubis', 'Liquid-cooled gaming PC'] },
  { series: 'osiris', fam: 'osiris-3', tier: 'max', color: 'black', img: 'media/home/s3-build-2.webp', what: ['s3.whatOsiris', 'Premium 4K gaming PC'] },
];
// Owner, 2026-12-04 ("change this image"): the owner's exploded GILTRO ONE build on purple, full-bleed (its own badge and frame
// trimmed off; the card draws Made to order itself). The earlier cut-out stays on disk.
const S3_OWN = 'media/home/s3-build-own-giltro-43.webp';   // 4:3, the card's own shape: the whole picture as the owner made it ("exactly")
const shortGpu = s => (String(s || '').match(/(?:GeForce |Radeon )?(?:RTX PRO \d{4}|RTX \d{4}(?: Ti| SUPER)?|RX \d{4}(?: XTX| XT| GRE)?)/i) || [''])[0].replace(/^(RTX|RX)/, m => (m === 'RX' ? 'Radeon RX' : 'GeForce RTX'));
// by speed class, not by the model number (2026-12-03: a Radeon RX 9070 is not faster than an RTX 5090 because 9070 > 5090);
// within a class GeForce first
const gpuRank = g => (/PRO/i.test(g) ? 1e5 : 0) + [/5090/, /5080|7900 XTX/, /5070 Ti|9070 XT|7900 XT/, /5070|9070/, /5060 Ti|9060 XT/]
  .reduce((r, rx, i) => r || (rx.test(g) ? (5 - i) * 10 : 0), 0) + (/RTX/.test(g) ? 1 : 0);
// the series' graphics range, e.g. "GeForce RTX 5060 to RTX 5080 graphics"
const seriesGpus = k => {
  const gs = [...new Set(seriesProducts(k).flatMap(p => (p.family ? p.family.variants : [p]).map(v => shortGpu(v.specs?.Graphics))).filter(Boolean))].sort((a, b) => gpuRank(a) - gpuRank(b));
  if (!gs.length) return '';
  const lo = gs[0], hi = gs.at(-1).replace(/^GeForce |^Radeon /, '');
  return lo === gs.at(-1) ? t('s3.gpu1', '{a} graphics', { a: lo }) : t('s3.gpus', '{a} to {b} graphics', { a: lo, b: hi });
};
const seriesRange = k => {
  const ps = seriesProducts(k).flatMap(p => (p.family ? p.family.variants.map(v => v.price) : [p.price])).filter(x => x != null);
  return ps.length ? [Math.min(...ps), Math.max(...ps)] : [null, null];
};
const s3Price = (a, b) => (b != null && b !== a
  ? t('s3.range', 'from {a} to {b}', { a: `<span data-price="${a}">${money(a)}</span>`, b: `<span data-price="${b}">${money(b)}</span>` })
  : t('s3.from', 'from {a}', { a: `<span data-price="${a}">${money(a)}</span>` }));
const s3Card = ({ href, badge, made, img, alt, name, l1, l2, price, cta }) => `<article class="s3-card">
    <a class="s3-media${made ? ' is-photo' : ''}" href="${href}" tabindex="-1" aria-hidden="true"><img class="s3-img" src="${img}" alt="${esc(alt)}" loading="lazy" decoding="async"><span class="s3-badge${made ? ' is-made' : ''}">${badge}</span></a>
    <h3 class="s3-name"><a href="${href}">${esc(name)}</a></h3><p class="s3-l1">${esc(l1)}</p><p class="s3-l2">${esc(l2)}</p>
    <p class="s3-price">${price}</p><a class="s3-btn" href="${href}">${cta}</a></article>`;
{
  const hero = $('#hero');
  if (hero) {
    const cards = S3.flatMap(c => {
      const p = byId(c.fam), v = p?.family && variantOf(p.family, c.tier, c.color);
      if (!v) return [];
      const name = `${p.name}${v.tier && v.tier !== 'std' ? ` ${TIERS[v.tier] || v.tier}` : ''}`, [lo, hi] = seriesRange(c.series);
      // view=photo: the configurator opens on the real photo of that build's case
      return [s3Card({ href: `configure.html?preset=${c.fam}&tier=${v.tier}&color=${v.color}&view=photo`, badge: t('s3.stock', 'In stock'),
        img: c.img, alt: name, name, l1: seriesGpus(c.series), l2: t(c.what[0], c.what[1]), price: s3Price(lo, hi), cta: t('s3.models', 'Configurations and prices') })];
    });
    const low = Math.min(...S3.map(c => seriesRange(c.series)[0]).filter(x => x != null));
    cards.push(s3Card({ href: 'configure.html', badge: t('s3.made', 'Made to order'), made: true, img: S3_OWN, alt: t('s3.own', 'Build your own'),
      name: t('s3.own', 'Build your own'), l1: t('s3.ownL1', 'Any configuration, to your specs'), l2: t('s3.ownL2', 'Custom gaming PC'),
      price: s3Price(low), cta: t('s3.configurator', 'Configurator') }));
    const sec = document.createElement('section');
    sec.className = 'section s3'; sec.id = 'gaming-pcs'; sec.setAttribute('aria-labelledby', 's3-title');
    sec.innerHTML = `<div class="s3-wrap"><header class="s3-head"><h2 class="s3-title" id="s3-title">${t('s3.title', 'Gaming PCs.')} <span>${t('s3.sub', '{a} and {b} series', { a: esc(L(SERIES.anubis, 'name')), b: esc(L(SERIES.osiris, 'name')) })}</span></h2>
      <a class="s3-compare" href="#compare">${t('s3.compare', 'Compare models')}</a></header><div class="s3-grid">${cards.join('')}</div></div>`;
    hero.after(sec);
    refreshPrices(sec);
    const fin = $('[data-finder]'); if (fin && !fin.id) fin.id = 'compare';
  }
}

// YouTube clips: the player is created when its card comes into view; a cut clip (start/end) loops on its own part
const YT = new Map();
const ytPost = (f, func, args = []) => f?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
function ytMount(slot) {
  const id = slot.dataset.yt, start = +slot.dataset.start || 0, end = +slot.dataset.end || 0;
  const q = new URLSearchParams({ autoplay: 1, mute: 1, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3, disablekb: 1, enablejsapi: 1, origin: location.origin });
  if (start) q.set('start', start);
  if (end) q.set('end', end); else { q.set('loop', 1); q.set('playlist', id); }
  const f = document.createElement('iframe');
  f.className = 'xc-ytf'; f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${q}`;
  f.title = `${t('xc.video', 'Video')}: ${slot.dataset.title || 'YouTube'}`; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.tabIndex = -1;
  f.addEventListener('load', () => f.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id }), '*'));
  slot.append(f); YT.set(f.contentWindow, { f, slot, start, end });
  return f;
}
// The player is shown only while it plays; paused or between loops, the card shows the clip's poster underneath
addEventListener('message', e => {
  if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
  const y = YT.get(e.source); if (!y) return;
  let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
  const info = d?.info || {}, state = info.playerState;
  if (state === 1) y.slot.classList.add('on');
  else if (state === 2 || state === 0 || state === -1) y.slot.classList.remove('on');
  if (y.end && typeof info.currentTime === 'number' && info.currentTime >= y.end - .35) ytPost(y.f, 'seekTo', [y.start, true]);
  if (state === 0) { ytPost(y.f, 'seekTo', [y.start || 0, true]); ytPost(y.f, 'playVideo'); }
  if (state === 2 && y.slot.closest('.xc') === ytActive) ytPost(y.f, 'playVideo');   // paused by YouTube, still our turn
});
// Our own films, the porsche.com way (owner, 2026-11-29: "the size, the movement"). With a mouse, each card shows its
// still; the card under the pointer (or keyboard focus) widens to 55 % while the card beside it narrows to 45 %, and its
// film fades in and plays; leaving fades the still back and rewinds. Touch screens have no hover: every card in view plays.
const HOVER = matchMedia('(hover: hover) and (pointer: fine)');
const filmOn = card => {
  const v = $('video.xc-film', card); if (!v || reduceMotion) return;
  if (!v.src) v.src = v.dataset.src;
  card.dataset.want = '1';
  const show = () => { if (card.dataset.want) card.classList.add('is-playing'); };
  if (!v.paused && v.readyState > 2) show(); else v.addEventListener('playing', show, { once: true });
  v.play().catch(() => {});
};
const filmOff = card => {
  const v = $('video.xc-film', card); delete card.dataset.want; card.classList.remove('is-playing');
  if (v) setTimeout(() => { if (!card.dataset.want) { v.pause(); if (HOVER.matches) try { v.currentTime = 0; } catch { /* not loaded */ } } }, 650);
};
const filmIO = new IntersectionObserver(entries => entries.forEach(en => {
  if (HOVER.matches) return;
  if (en.isIntersecting) filmOn(en.target); else filmOff(en.target);
}), { rootMargin: '160px 0px', threshold: .12 });
const partnerOf = card => { const list = [...card.parentElement.children], i = list.indexOf(card); return list[i ^ 1] || null; };
const widen = (card, on) => {
  const p = partnerOf(card);
  card.classList.toggle('is-wide', on && innerWidth > 760 && !!p);
  p?.classList.toggle('is-narrow', on && innerWidth > 760);
};
// Any real mouse or touchpad widens the card, even on a laptop with a touchscreen, whose browser reports "touch" as the
// main pointer (owner, 2026-11-29: "when I stand on the 4 cards the size doesn't enlarge"); a finger tap does not.
const byMouse = e => e.pointerType === 'mouse' || e.pointerType === 'pen';
$$('.xc').forEach(c => {
  filmIO.observe(c);
  const enter = e => { if (e.type === 'pointerenter' && !byMouse(e)) return; widen(c, true); filmOn(c); };
  const leave = e => { if (e.type === 'pointerleave' && !byMouse(e)) return; widen(c, false); if (HOVER.matches) filmOff(c); };
  c.addEventListener('pointerenter', enter); c.addEventListener('pointerleave', leave);
  c.addEventListener('focusin', enter); c.addEventListener('focusout', leave);
});
// YouTube plays one embedded video at a time (a clip that starts pauses the others), so one card plays: the one under
// the pointer, else the one most in view. The others show their poster until it is their turn.
const ytCards = $$('.xc').filter(c => $('[data-yt]', c)), ytSeen = new Map();
let ytActive = null, ytHover = null;
function ytConduct() {
  if (reduceMotion) return;
  let best = ytHover, top = .2;
  if (!best) ytSeen.forEach((r, c) => { if (r > top) { top = r; best = c; } });
  if (best === ytActive) return;
  ytActive = best;
  for (const c of ytCards) {
    const slot = $('[data-yt]', c), f = $('iframe', slot);
    if (c === best) ytPost(f || ytMount(slot), 'playVideo');
    else if (f) ytPost(f, 'pauseVideo');
  }
}
const ytIO = new IntersectionObserver(entries => { entries.forEach(en => ytSeen.set(en.target, en.intersectionRatio)); ytConduct(); },
  { threshold: [0, .2, .4, .6, .8, 1] });
ytCards.forEach(c => {
  ytIO.observe(c);
  c.addEventListener('pointerenter', () => { ytHover = c; ytConduct(); });
  c.addEventListener('pointerleave', () => { if (ytHover === c) { ytHover = null; ytConduct(); } });
});

// The page fades between black and white as you scroll (owner, 2026-11-28, after porsche.com): a [data-tone] section
// turns white while it fills the screen and back to black as it leaves; its cards stay dark. The text flips colour
// once the background is past halfway, so it never sits grey on grey.
const toned = $$('[data-tone]');
if (toned.length) {
  let raf = 0;
  const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const tone = () => {
    raf = 0; const vh = innerHeight;
    for (const el of toned) {
      const r = el.getBoundingClientRect(), cover = (Math.min(r.bottom, vh) - Math.max(r.top, 0)) / vh, v = ease((cover - .28) / .5);
      el.style.setProperty('--t', v.toFixed(3)); el.classList.toggle('is-light', v > .5);
    }
  };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(tone); }, { passive: true });
  addEventListener('resize', () => { raf ||= requestAnimationFrame(tone); });
  tone();
}

// (the "Fresh from the atelier" featured tabs were here; removed 2026-12-02, owner: "delete this")

mountFinder();
mountNews();

// ── GPU servers banner (original 3D render of our 4U server) ──
{ const m = $('[data-srv-media]'); if (m) { m.innerHTML = mediaHTML({ kind: 'server', u: 4 }, { size: 900, alt: 'GPU server' }); hydrateMedia(m); } }

// (the "Flagship phones" and "Atelier phones" sections are gone: the "Make it yours" card's Explore opens the phones,
// owner 2026-12-02; a phone shelf inside the card was tried and dropped the same day)

// (the "Change a part. Watch it reprice." teaser is part of "Which GILTRO is right for you?" now: finder.js, owner 2026-12-02)

// (the "Custom atelier · Finishes with a story" looks were here; removed 2026-12-01, owner: "remove this fully")

if (gsap && ScrollTrigger && !reduceMotion) {
  const mm = gsap.matchMedia();
  gsap.fromTo('[data-steps-line]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#process', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  setTimeout(() => ScrollTrigger.refresh(), 1200); // after async sections (featured grid) settle
}

// ── Services ────────────────────────────────────────────────────────────────
// Two tabs of large cards (owner, 2026-12-01: "replace this ugly … this very good … remove PC rental"): a title, one line
// and a big line icon each (our own drawings), sliding sideways with arrows and dots; the Business tab has no PC rental.
const SVX_ICON = {
  upgrade: '<rect x="58" y="22" width="36" height="76" rx="5"/><path d="M67 35h18M67 45h12"/><circle cx="76" cy="84" r="3"/><path d="M32 98V46M18 60l14-14 14 14"/>',
  maintain: '<rect x="14" y="22" width="70" height="70" rx="12"/><circle cx="49" cy="57" r="6"/><path d="M49 51c0-12 8-19 17-15M55 57c12 0 19 8 15 17M49 63c0 12-8 19-17 15M43 57c-12 0-19-8-15-17"/><path d="M100 62c-6 8-9 13-9 18a9 9 0 0 0 18 0c0-5-3-10-9-18z"/>',
  custom: '<rect x="18" y="22" width="40" height="76" rx="5"/><path d="M27 35h22M27 45h14"/><path d="M102 20L78 60"/><path d="M78 60c-7-2-13 2-13 9 0 5-3 8-7 9 9 5 22 2 24-9 1-4-1-7-4-9z"/>',
  repair: '<path d="M60 14l36 13v27c0 25-16 42-36 52-20-10-36-27-36-52V27z"/><path d="M43 60l12 12 23-25"/>',
  events: '<path d="M40 18h40v28a20 20 0 0 1-40 0z"/><path d="M40 26H25c0 15 7 23 17 25M80 26h15c0 15-7 23-17 25"/><path d="M60 66v16M48 82h24v16H48zM40 98h40"/>',
  clubs: '<rect x="12" y="26" width="28" height="20" rx="2"/><rect x="46" y="26" width="28" height="20" rx="2"/><rect x="80" y="26" width="28" height="20" rx="2"/><path d="M26 46v8M60 46v8M94 46v8M6 58h108M16 58v38M104 58v38"/><path d="M42 98c0-9 6-15 15-15h6c9 0 15 6 15 15"/>',
};
const SVX = {
  center: [['upgrade', t('sv.1t', 'Upgrades'), t('sv.1p', 'Next-generation GPUs and CPUs fitted, tuned and benchmarked.'), 'page.html?id=upgrade'],
    ['maintain', t('sv.2t', 'Maintenance'), t('sv.2p', 'Deep clean, fresh thermal paste and a full diagnostic.'), 'page.html?id=maintenance'],
    ['custom', t('sv.3t', 'Customisation'), t('sv.3p', 'Vinyl wraps, custom paint and engraved glyph plates.'), 'page.html?id=modding'],
    ['repair', t('sv.5t', 'Repairs'), t('sv.5p', 'Diagnosis and repair by the technicians who build our machines, in or out of warranty.'), 'page.html?id=service-center']],
  business: [['events', t('sv.evT', 'Cyber events'), t('sv.evP', 'Tournament-ready machines, networking and technicians on site for LAN events and tournaments.'), 'page.html?id=business#esports'],
    ['clubs', t('sv.clT', 'Gaming clubs'), t('sv.clP', 'Turnkey fit-outs for esports arenas and gaming clubs: matched machines, peripherals and upkeep.'), 'page.html?id=business#esports']],
};
const svxTrack = $('[data-svx-track]'), svxDots = $('[data-svx-dots]'), svxNav = $('[data-svx-nav]');
const svxStep = () => { const c = svxTrack.querySelector('.svx-card'); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(svxTrack).columnGap || 18) : 1; };
const svxMarks = () => {    // one dot per position the row can stop at; no arrows or dots when everything fits
  const n = svxTrack.children.length, fit = Math.max(1, Math.round(svxTrack.clientWidth / svxStep())), stops = Math.max(1, n - fit + 1);
  svxNav.hidden = stops < 2;
  svxDots.innerHTML = Array.from({ length: stops }, (_, i) => `<button type="button" data-svx-go="${i}" aria-label="${i + 1}"></button>`).join('');
  svxOn();
};
const svxOn = () => { const i = Math.round(Math.abs(svxTrack.scrollLeft) / svxStep()); $$('[data-svx-go]', svxDots).forEach((d, k) => d.setAttribute('aria-current', k === i)); };
const svxDraw = tab => {
  svxTrack.innerHTML = SVX[tab].map(([ic, h, p, href]) => `<a class="svx-card" href="${href}"><h3>${h}</h3><p>${p}</p>
    <span class="svx-ico" aria-hidden="true"><svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${SVX_ICON[ic]}</svg></span></a>`).join('');
  $$('[data-svx-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.svxTab === tab));
  svxTrack.scrollLeft = 0; svxMarks();
};
svxDraw('center');
$$('[data-svx-step]').forEach(b => b.setAttribute('aria-label', +b.dataset.svxStep < 0 ? t('hb.prev', 'Previous') : t('hb.next', 'Next')));
$('[data-svx-tabs]').addEventListener('click', e => { const b = e.target.closest('[data-svx-tab]'); if (b) svxDraw(b.dataset.svxTab); });
svxNav.addEventListener('click', e => {
  const st = e.target.closest('[data-svx-step]'), go = e.target.closest('[data-svx-go]'), dir = isAr() ? -1 : 1;
  if (st) svxTrack.scrollBy({ left: dir * +st.dataset.svxStep * svxStep(), behavior: reduceMotion ? 'auto' : 'smooth' });
  if (go) svxTrack.scrollTo({ left: dir * +go.dataset.svxGo * svxStep(), behavior: reduceMotion ? 'auto' : 'smooth' });
});
svxTrack.addEventListener('scroll', () => requestAnimationFrame(svxOn), { passive: true });
addEventListener('resize', svxMarks);

// ── Markets ─────────────────────────────────────────────────────────────────
$('[data-mk-row]') && ($('[data-mk-row]').innerHTML = Object.entries(MARKETS).filter(([, m]) => !m.restricted).map(([code, m]) => `<button class="mk-card" data-market="${code}">
  <b>${code}</b><span>${esc(L(m, 'name'))}</span><em>${m.cur}${m.incl && m.vat ? ` · ${Math.round(m.vat * 100)}% ${m.tax}` : ''}</em><small>${m.eta} ${t('mk.days', 'working days')}</small></button>`).join(''));

// ── FAQ ─────────────────────────────────────────────────────────────────────
// questions grouped by topic, in detail (owner, 2026-11-29: "more detailed Like Hyper PC … Premium and Minamilist"): faq.js
mountFaq($('[data-faq]'));

hydrateMedia(); refreshPrices();

// ── How it works: Ra flies the four steps (owner, 2026-11-28: "one character, the more we scroll the more he flies and
//    interacts"). Scrolling through the section carries him along the line; he banks into the turn, lands on each
//    step with a hop and a line of his own, and the step he is on lights up. Reduced motion: he simply sits on step one.
{
  const pf = $('[data-pf]'), steps = $$('[data-steps] li'), sec = $('.process');
  if (pf && steps.length) {
    const SAY = [t('pf.1', 'Tell me what you play — I’ll help you pick.'), t('pf.2', 'One technician, every cable by hand.'),
      t('pf.3', 'Now we push it to the limit. Hot!'), t('pf.4', 'Wrapped, insured and on its way to you!')];
    const MOOD = ['talk', 'happy', 'wow', 'wave'];
    pf.innerHTML = `<div class="pf-ka" data-pf-ka><i class="pf-trail"></i>${kaSVG(88)}<span class="pf-say" data-pf-say></span></div>`;
    const ka = $('[data-pf-ka]', pf), say = $('[data-pf-say]', pf), svg = $('.ka', ka);
    let at = -1, x = 0, vx = 0, raf = 0;
    const land = i => {
      if (i === at) return; at = i;
      steps.forEach((li, k) => li.classList.toggle('pf-on', k <= i));
      say.textContent = SAY[i] || ''; say.classList.remove('on'); void say.offsetWidth; say.classList.add('on');
      svg.dataset.mood = MOOD[i] || 'happy'; ka.classList.remove('hop'); void ka.offsetWidth; ka.classList.add('hop');
      clearTimeout(land.t); land.t = setTimeout(() => { svg.dataset.mood = 'idle'; }, 1800);
    };
    const frame = () => {
      raf = 0;
      const r = sec.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * .78 - r.top) / (r.height + vh * .2)));
      const W = pf.clientWidth, w = ka.offsetWidth, rtl = document.documentElement.dir === 'rtl';
      const tx = (W - w) * p, nx = x + (tx - x) * .14; vx = nx - x; x = nx;
      const lift = Math.sin(p * Math.PI * 4) * -16 - Math.abs(vx) * .9;          // swoops between the steps
      ka.style.transform = `translate3d(${rtl ? -x : x}px, ${lift.toFixed(1)}px, 0)`;
      svg.style.rotate = `${Math.max(-14, Math.min(14, vx * (rtl ? -1.4 : 1.4))).toFixed(1)}deg`;   // he banks; his speech bubble stays level
      ka.classList.toggle('flying', Math.abs(vx) > .4);
      ka.classList.toggle('flip', p > .62);
      land(Math.min(steps.length - 1, Math.floor(p * steps.length * .999)));
      if (Math.abs(tx - x) > .5) raf = requestAnimationFrame(frame);
    };
    if (reduceMotion) land(0);
    else { addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true }); addEventListener('resize', frame, { passive: true }); frame(); }
  }
}

// the GPU Servers card (index.html .pro-card): NVIDIA Vera Rubin NVL72 (no "Flagship", owner 2026-12-02) and its lead time (owner, 2026-11-29: "on my
// servers card you can add verarubin"; later the same day: the card stays, without its price — "i dont want the 195
// million Price here in card"; 2026-12-02: no "KYC applicable" chip here — it stays on the servers page and product page)
// 2026-12-03 (owner, with a picture of it: "REMOVE THIS FROM THE GPU SERVER CARD"): the card no longer shows the Vera Rubin
// NVL72 line or its lead time; SHOW_VERA = true brings it back
const SHOW_VERA = false;
{
  const box = $('[data-pro-vera]'), p = byId('smc-vera-rubin-nvl72');
  if (SHOW_VERA && box && p) {
    const lead = Array.isArray(p.lead) ? p.lead : null;
    box.innerHTML = `<small>${esc('NVIDIA Vera Rubin NVL72')}</small>
      ${lead ? `<span>${esc(tr(`Estimated lead time: ${lead[0]}`, `مدة التوريد المتوقعة: ${lead[1]}`))}</span>` : ''}`;
  } else box?.remove();
}
