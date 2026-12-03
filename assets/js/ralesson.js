// Ra's lesson (owner, 2026-12-01, the ELIXIR page: "when he clicks Learn more it goes to a tab where Ra explains, like a
// lesson, how this will be built — make Ra speak like it is very premium and rare"). A full-screen chapter book: Ra (the
// real 3D mascot, ka.js) tells the story of THIS build — its edition, coolant, parts and fittings — in seven chapters,
// each with its own picture, and the last one ends on "Order now". Opened by concept.js → openLesson().
import { $, $$, t, esc, money, reduceMotion } from './ui.js?v=b463840565';
import { kaSVG, setMood } from './ka.js?v=b463840565';
import { BUILD_DAYS, madeBadge } from './elixir.js?v=b463840565';

// the words appear one after another, as if Ra were saying them
const say = s => String(s).split(/(\s+)/).map((w, i) => (/^\s+$/.test(w) ? w : `<span style="--w:${i}">${esc(w)}</span>`)).join('');

// b: the build as concept.js shows it; o: { col, cool, coolName, edName, price, photo, parts, blocks, loop, orb, onOrder }
export function openLesson(b, o) {
  const v = { name: b.name, edition: o.edName, coolant: o.coolName, days: BUILD_DAYS, n: o.loopN,
    gpu: o.spec('Graphics'), cpu: o.spec('Processor'), mobo: o.spec('Motherboard'), ram: o.spec('Memory'), ssd: o.spec('Storage') };
  const CH = [
    { mood: 'wave', vis: 'photo', title: t('ra.l0t', 'A private commission'),
      text: t('ra.l0x', 'Welcome. I am Ra, keeper of the GILTRO atelier. What you see here is not a product; it is a commission. Only a few {name} machines ever leave our hands, and each one is made for a single owner. Let me show you how yours comes to life.', v) },
    { mood: 'point', vis: 'parts1', title: t('ra.l1t', 'I · The reservation'),
      text: t('ra.l1x', 'The moment you order, your build is reserved. Every part is set aside in your name: the {gpu}, the {cpu}, the {mobo}. Nothing comes from a shelf of ready-made machines. Nothing is shared.', v) },
    { mood: 'talk', vis: 'parts2', title: t('ra.l2t', 'II · The foundation'),
      text: t('ra.l2x', 'One builder takes your {name} from bare chassis to final test. The processor is seated, the {ram} matched, the {ssd} laid in. Every cable is measured and routed by hand, so the inside is as calm to the eye as it is to the ear.', v) },
    { mood: 'wow', vis: 'blocks', title: t('ra.l3t', 'III · The water blocks'),
      text: b.gpuBlock
        ? t('ra.l3xg', 'Then the heart of the loop. The graphics card is opened and its air cooler set aside; an Alphacool Core water block with its backplate takes its place, beside the processor’s own block. Two hearts, one current.', v)
        : t('ra.l3x', 'Then the heart of the loop: a precision water block is mounted on the processor, so the coolant draws the heat straight from the silicon.', v) },
    { mood: 'think', vis: 'loop', title: t('ra.l4t', 'IV · Bending the light'),
      text: t('ra.l4x', 'This is the part that cannot be rushed. Each hard tube is heated, bent and cut by hand to follow its own path. {n} fittings, from the EK HDC 16 seals to the rotary 90° turns, are set one by one until the loop reads as a single line of light.', v) },
    { mood: 'talk', vis: 'coolant', title: t('ra.l5t', 'V · The trial'),
      text: t('ra.l5x', 'Before a single drop goes in, the loop is pressure-tested and left to prove itself. Only when it holds perfectly does it receive its {coolant} coolant. Then it runs for hours under load while we tune the pump, the fans and every curve.', v) },
    { mood: 'celebrate', vis: 'finale', title: t('ra.l6t', 'VI · Yours'),
      text: t('ra.l6x', 'Within {days} days of your order, your {edition} {name} is ready: signed off by its builder and delivered with white-glove care. Few will ever own one. You will.', v) },
  ];
  const VIS = {
    photo: `<figure class="rl-photo"><img src="${esc(o.photo)}" alt="${esc(b.name)}"><figcaption><b>${esc(b.name)}</b><span>${esc(o.edName)} · ${esc(o.coolName)}</span></figcaption></figure>`,
    parts1: `<dl class="cc-parts rl-parts">${o.parts(['Graphics', 'Processor', 'Motherboard'])}</dl>`,
    parts2: `<dl class="cc-parts rl-parts">${o.parts(['Memory', 'Storage'])}</dl><p class="rl-stat"><b>1</b><span>${t('ra.oneBuilder', 'builder, from bare chassis to final test')}</span></p>`,
    blocks: o.blocks,
    loop: o.loop,
    coolant: `<div class="rl-coolant"><span class="rl-orb"></span><b>${esc(o.coolName)}</b><span class="rl-pass">${t('ra.pass', 'Pressure test · passed')}</span></div>`,
    finale: `<div class="rl-finale">${madeBadge()}<p class="rl-price">${o.price ? money(o.price) : ''}</p><button type="button" class="btn cc-buy rl-order" data-rl-order>${o.orderLabel}</button></div>`,
  };
  const last = document.activeElement;
  const box = document.createElement('div');
  box.className = 'rl'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', t('ra.title', 'How your {name} is built', v));
  box.style.setProperty('--glow', o.glow);
  box.innerHTML = `<div class="rl-scrim" data-rl-close></div>
    <div class="rl-panel">
      <header class="rl-top"><p class="rl-eyebrow">${t('ra.eyebrow', 'The making of')} <b>${esc(b.name)}</b></p>
        <button type="button" class="rl-x" data-rl-close aria-label="${t('ra.close', 'Close')}">×</button></header>
      <div class="rl-body">
        <div class="rl-ra">${kaSVG(150, { full: true })}<div class="rl-say" aria-live="polite"><p class="rl-ch" data-rl-title></p><p class="rl-text" data-rl-text></p></div></div>
        <div class="rl-vis" data-rl-vis></div>
      </div>
      <footer class="rl-nav"><button type="button" class="rl-btn" data-rl-step="-1">${t('ra.prev', 'Back')}</button>
        <span class="rl-dots">${CH.map((c, i) => `<button type="button" data-rl-go="${i}" aria-label="${esc(c.title)}"></button>`).join('')}</span>
        <button type="button" class="rl-btn rl-next" data-rl-step="1">${t('ra.next', 'Next chapter')}</button></footer>
    </div>`;
  document.body.append(box);
  document.documentElement.classList.add('locked'); window.__lenis?.stop();   // the page stays where it is (ui.js openLayer)
  let i = 0;
  const show = n => {
    i = Math.max(0, Math.min(CH.length - 1, n)); const c = CH[i];
    $('[data-rl-title]', box).textContent = c.title;
    const tx = $('[data-rl-text]', box); tx.innerHTML = say(c.text); tx.classList.remove('rl-in'); void tx.offsetWidth; tx.classList.add('rl-in');
    const vis = $('[data-rl-vis]', box); vis.innerHTML = VIS[c.vis] || ''; vis.classList.remove('rl-in'); void vis.offsetWidth; vis.classList.add('rl-in');
    $$('[data-rl-go]', box).forEach((d, k) => d.setAttribute('aria-current', k === i ? 'step' : 'false'));
    $('[data-rl-step="-1"]', box).disabled = i === 0;
    $('.rl-next', box).hidden = i === CH.length - 1;
    setMood(c.mood, 2600);
  };
  const close = () => { document.removeEventListener('keydown', key); box.classList.add('rl-out'); document.documentElement.classList.remove('locked'); window.__lenis?.start();
    setTimeout(() => box.remove(), reduceMotion ? 0 : 280); last?.focus?.({ preventScroll: true }); };
  const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(i + (document.dir === 'rtl' ? -1 : 1)); else if (e.key === 'ArrowLeft') show(i + (document.dir === 'rtl' ? 1 : -1)); };
  document.addEventListener('keydown', key);
  box.addEventListener('click', e => {
    if (e.target.closest('[data-rl-close]')) return close();
    const st = e.target.closest('[data-rl-step]'); if (st) return show(i + +st.dataset.rlStep);
    const go = e.target.closest('[data-rl-go]'); if (go) return show(+go.dataset.rlGo);
    if (e.target.closest('[data-rl-order]')) { close(); o.onOrder(); }
  });
  requestAnimationFrame(() => box.classList.add('rl-on'));
  show(0);
  $('.rl-next', box).focus({ preventScroll: true });
}
