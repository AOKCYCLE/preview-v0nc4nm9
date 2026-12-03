// "Our promise" on every product page, presented by Ra, GILTRO's mascot (owner, 2026-11-28: "more premium, with my
// mascot, and use his move animation"). Ra walks along a rail above the four promises, stops at each one, hops and
// explains it in a speech bubble; the customer can point at (or tap, or tab to) any promise and Ra walks over to it.
// Only facts the rest of the site already states (config.js · pages.js). Styles: obsidian.css → "Ra promise".
import { $, $$, t, esc, glyph, reduceMotion } from './ui.js?v=b463840565';
import { kaSVG, setMood, trackEyes } from './ka.js?v=b463840565';
import { WARRANTY_YEARS } from './config.js?v=b463840565';

const items = pc => [
  pc ? { ic: 'ankh', b: String(WARRANTY_YEARS), l: t('pdp.pr1b', 'Year warranty, extendable to 3'), say: t('kp.say1', 'Parts and labour are covered for a year. Add up to two more years at checkout.') }
     : { ic: 'ankh', b: '', l: t('kp.mfr', 'Manufacturer warranty, serviced in Dubai'), say: t('kp.say1m', 'The maker’s warranty covers it, and we handle the service for you in Dubai.') },
  { ic: 'feather', b: '14', l: t('pdp.pr2', 'Day returns, collected from your door'), say: t('kp.say2', 'Changed your mind? We collect it from your door within 14 days.') },
  pc ? { ic: 'djed', b: '24h', l: t('pdp.pr3', 'Burn-in test before every shipment'), say: t('kp.say3', 'Every machine runs a full stress test before it is sealed and shipped.') }
     : { ic: 'djed', b: '5', l: t('kp.pay', 'Ways to pay, including Apple Pay and crypto'), say: t('kp.say3p', 'Card, bank transfer, crypto, Apple Pay or Google Pay: your choice.') },
  { ic: 'eye', b: '11', l: t('pdp.pr4', 'Countries with insured delivery'), say: t('kp.say4', 'Tracked and insured all the way from our workshop to your door.') },
];

export function promiseHTML(pc) {
  const list = items(pc);
  return `<section class="kp-sec" data-kp aria-labelledby="kp-h">
    <div class="kp">
      <header class="kp-head"><p class="eyebrow">${t('pdp.promise', 'Our promise')}</p>
        <h2 class="h-2 ink" id="kp-h">${t('kp.title', 'Ra checks every order against four promises.')}</h2></header>
      <div class="kp-rail" data-kp-rail aria-hidden="true">
        <div class="kp-ka" data-kp-ka>${kaSVG(124)}<p class="kp-say" data-kp-say></p></div>
        <i class="kp-track"></i><i class="kp-glow" data-kp-glow></i>
      </div>
      <ol class="kp-items" role="list">${list.map((x, i) => `<li><button type="button" class="kp-it" data-kp-i="${i}" data-say="${esc(x.say)}">
        <span class="kp-ic">${glyph(x.ic, { size: 18 })}</span>${x.b ? `<b>${esc(x.b)}</b>` : `<b class="kp-b-ic">${glyph('ankh', { size: 34 })}</b>`}<span class="kp-l">${esc(x.l)}</span></button></li>`).join('')}</ol>
    </div></section>`;
}

export function mountPromise(root = document) {
  const box = $('[data-kp]', root); if (!box) return;
  const rail = $('[data-kp-rail]', box), ka = $('[data-kp-ka]', box), say = $('[data-kp-say]', box), glow = $('[data-kp-glow]', box);
  const its = $$('[data-kp-i]', box);
  let at = -1, tour = null, user = false, typing = 0;
  trackEyes();

  const type = text => {           // the bubble writes itself, like Ra speaking
    clearInterval(typing); say.classList.add('on');
    if (reduceMotion) { say.textContent = text; return; }
    let n = 0; say.textContent = ''; setMood('talk');
    typing = setInterval(() => { say.textContent = text.slice(0, n += 2); if (n >= text.length) { clearInterval(typing); setMood('idle'); } }, 22);
  };
  const go = i => {
    if (i === at) return;
    const r = rail.getBoundingClientRect(), b = its[i].getBoundingClientRect(), w = ka.offsetWidth;
    const x = Math.max(0, Math.min(r.width - w, b.left + b.width / 2 - r.left - w / 2));
    const far = at < 0 ? 0 : Math.abs(i - at);
    its.forEach((el, k) => el.classList.toggle('on', k === i));
    ka.classList.toggle('flip', b.left + b.width / 2 - r.left > r.width * .62);   // bubble on the side with room
    ka.style.setProperty('--dir', at < 0 || i > at ? 1 : -1);
    ka.style.setProperty('--x', `${x}px`); glow.style.setProperty('--x', `${x + w / 2}px`);
    ka.style.setProperty('--dur', `${reduceMotion ? 0 : .55 + far * .28}s`);
    at = i;
    if (reduceMotion || !far) { type(its[i].dataset.say); return; }
    say.classList.remove('on'); ka.classList.add('walking');
    clearTimeout(ka._t); ka._t = setTimeout(() => { ka.classList.remove('walking'); setMood('happy', 700); setTimeout(() => at === i && type(its[i].dataset.say), 380); }, (.55 + far * .28) * 1000);
  };
  const stopTour = () => { user = true; clearInterval(tour); };
  box.addEventListener('pointerover', e => { const b = e.target.closest('[data-kp-i]'); if (b) { stopTour(); go(+b.dataset.kpI); } });
  box.addEventListener('focusin', e => { const b = e.target.closest('[data-kp-i]'); if (b) { stopTour(); go(+b.dataset.kpI); } });
  box.addEventListener('click', e => { const b = e.target.closest('[data-kp-i]'); if (b) { stopTour(); go(+b.dataset.kpI); } });
  addEventListener('resize', () => { const i = at; at = -1; if (i >= 0) { ka.style.setProperty('--dur', '0s'); go(i); } }, { passive: true });

  go(0);
  // In view for the first time: Ra waves, then walks the four promises once (unless the customer takes over).
  new IntersectionObserver(([en], io) => {
    if (!en.isIntersecting) return; io.disconnect();
    if (reduceMotion) return;
    setMood('wave', 1600);
    let i = 0;
    setTimeout(() => { if (user) return; tour = setInterval(() => { if (user || ++i >= its.length) return clearInterval(tour); go(i); }, 3600); }, 1700);
  }, { threshold: .45 }).observe(box);
}
