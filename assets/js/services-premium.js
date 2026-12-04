// Services — premium layout (owner, 2026-11-29: "make the Page Look Premium Please with More Anime it Look Like so cheap
// and when i click also same thing"). page.html?id=services and its four pages (upgrade, maintenance, service-center,
// modding) keep their words from pages.js but get their own cinematic layout: a moving light, floating product photos
// that follow the pointer, cards that rise one by one, a timeline that draws itself as you scroll, and a booking panel.
// Every movement stops for visitors who ask for reduced motion.
import { esc, mediaHTML, ICON, reduceMotion } from './ui.js?v=e3ae331418';
import { tr } from './i18n.js?v=e3ae331418';
import { PRODUCTS } from './catalog.js?v=e3ae331418';

export const SERVICE_IDS = ['upgrade', 'maintenance', 'service-center', 'modding'];
export const isService = id => id === 'services' || SERVICE_IDS.includes(id);
const A = tr;
// one accent per service; the hub uses the house lime
const ACCENT = { services: '#B7F34A', upgrade: '#B7F34A', maintenance: '#62C9EC', 'service-center': '#F1B45C', modding: '#B98CFF' };
// licensed maker photos of the parts each service handles (as before); the owner's own workshop photos replace them in
// media/services/<id>.jpg (SERVICE_IMG)
const SERVICE_IMG = {};
const FACE = { upgrade: 'gpu-asus-asus-rog-astral-geforce-rtx-5090', maintenance: 'cooler-asus-asus-rog-strix-lc-iii-360',
  'service-center': 'mobo-asus-asus-rog-maximus-z890-hero', modding: 'osiris-3' };
const face = id => { const want = FACE[id]; const p = PRODUCTS.find(x => x.id === want || x.id.startsWith(want)); return p ? (p.photo || p.media) : null; };
const pic = (id, size = 720) => (SERVICE_IMG[id] ? `<img src="${esc(SERVICE_IMG[id])}" alt="" loading="lazy" decoding="async">` : mediaHTML(face(id), { size, alt: '' }));
const NAME = {
  upgrade: [A('Upgrade Center', 'مركز الترقية'), A('More power, same machine', 'قوة أكبر في الجهاز نفسه')],
  maintenance: [A('Maintenance', 'الصيانة'), A('As cool and quiet as day one', 'بارد وهادئ كاليوم الأول')],
  'service-center': [A('Service Center', 'مركز الخدمة'), A('Diagnosis and repair', 'تشخيص وإصلاح')],
  modding: [A('Modding', 'التعديل والتخصيص'), A('Unmistakably yours', 'لك وحدك')],
};
const BLURB = {
  upgrade: A('Graphics cards, processors, memory and storage, fitted, tuned and tested.', 'كروت شاشة ومعالجات وذاكرة وتخزين، تُركّب وتُضبط وتُختبر.'),
  maintenance: A('Deep clean, fresh thermal paste, updates and a stress test with a report.', 'تنظيف عميق ومعجون حراري جديد وتحديثات واختبار تحمّل مع تقرير.'),
  'service-center': A('Workshop diagnosis, a quote before any repair, tested before it goes back.', 'تشخيص في الورشة وعرض سعر قبل أي إصلاح واختبار قبل التسليم.'),
  modding: A('Wraps, paint, lighting, sleeved cables and hardline liquid cooling.', 'تغليف وطلاء وإضاءة وكابلات مغلّفة وتبريد مائي بأنابيب صلبة.'),
};
const svg = (d, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
  van: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  scan: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M11 8v6M8 11h6"/>',
  ok: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  quote: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h3"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  report: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',
  wa: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.5-4.3A8.5 8.5 0 1 1 20.5 11.6z"/><path d="M9 8.5c.3 2.6 2.4 5 5 5.6l1.3-1.3 2 1"/>',
  phone: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
};
const STEP_IC = [IC.chat, IC.van, IC.scan, IC.ok];

// ── pieces ─────────────────────────────────────────────────────────────────────────────────────────────────────
const timeline = (steps, h) => `
  <section class="sx-sec" id="how" aria-labelledby="sx-how-h">
    <header class="sx-sec-h"><p class="sx-kicker">${esc(A('The process', 'خطوات العمل'))}</p><h2 id="sx-how-h">${esc(h)}</h2></header>
    <ol class="sx-line" data-sx-line style="--n:${steps.length}">
      <span class="sx-line-track" aria-hidden="true"><i></i></span>
      ${steps.map((s, i) => `<li class="sx-step" style="--i:${i}"><span class="sx-step-ic">${svg(STEP_IC[i % 4], 24)}</span><span class="sx-step-n">${String(i + 1).padStart(2, '0')}</span><p>${esc(s)}</p></li>`).join('')}
    </ol>
  </section>`;
const promise = () => `
  <ul class="sx-promise" data-sx-reveal>
    <li style="--i:0">${svg(IC.quote, 26)}<b>${esc(A('A quote before any work', 'عرض سعر قبل أي عمل'))}</b><small>${esc(A('You approve the price first.', 'توافق على السعر أولاً.'))}</small></li>
    <li style="--i:1">${svg(IC.bolt, 26)}<b>${esc(A('Stress-tested', 'اختبار تحت الضغط'))}</b><small>${esc(A('Every job runs under full load before it returns.', 'كل عمل يُختبر تحت الحمل الكامل قبل التسليم.'))}</small></li>
    <li style="--i:2">${svg(IC.report, 26)}<b>${esc(A('A report of what we did', 'تقرير بما قمنا به'))}</b><small>${esc(A('Before-and-after results with your PC.', 'نتائج قبل وبعد مع جهازك.'))}</small></li>
  </ul>`;
const book = c => `
  <section class="sx-book" id="contact" aria-labelledby="sx-book-h">
    <div class="sx-book-in">
      <div class="sx-book-copy"><p class="sx-kicker">${esc(A('Book a service', 'احجز خدمة'))}</p>
        <h2 id="sx-book-h">${esc(A('Tell us what your PC needs.', 'أخبرنا بما يحتاجه جهازك.'))}</h2>
        <p>${esc(A('We answer on WhatsApp, phone and email, seven days a week, and collect the PC if you cannot bring it.', 'نرد عبر واتساب والهاتف والبريد طوال أيام الأسبوع، ونستلم الجهاز إن لم تتمكن من إحضاره.'))}</p></div>
      <div class="sx-book-ways">
        <a class="sx-way sx-way-main" href="${esc(c.wa)}" target="_blank" rel="noopener">${svg(IC.wa, 26)}<span><small>WhatsApp</small><b>${esc(A('Message us', 'راسلنا'))}</b></span>${ICON.arrow}</a>
        <a class="sx-way" href="tel:${esc(c.phone.replace(/\s/g, ''))}">${svg(IC.phone, 22)}<span><small>${esc(A('Phone', 'الهاتف'))}</small><b dir="ltr">${esc(c.phone)}</b></span></a>
        <a class="sx-way" href="${esc(c.mail)}">${svg(IC.mail, 22)}<span><small>${esc(A('Email', 'البريد الإلكتروني'))}</small><b>${esc(c.email)}</b></span></a>
        <div class="sx-way">${svg(IC.pin, 22)}<span><small>${esc(A('Atelier', 'المشغل'))}</small><b>${esc(c.city)}</b></span></div>
      </div>
    </div>
  </section>`;
const ribbon = () => { const w = [A('Upgrades', 'الترقيات'), A('Maintenance', 'الصيانة'), A('Repairs', 'الإصلاح'), A('Modding', 'التعديل'), A('Liquid cooling', 'التبريد المائي'), A('Diagnostics', 'التشخيص'), A('Stress tests', 'اختبارات التحمّل'), A('Cable work', 'ترتيب الكابلات')];
  const row = w.map(x => `<span>${esc(x)}</span><i aria-hidden="true">✦</i>`).join('');
  return `<div class="sx-ribbon" aria-hidden="true"><div class="sx-ribbon-in">${row}${row}</div></div>`; };

// ── the hub: page.html?id=services ─────────────────────────────────────────────────────────────────────────────
function hub(page, c) {
  const steps = page.sections.find(s => s.steps)?.steps || [];
  return `
  <div class="sx" style="--ac:${ACCENT.services};visibility:hidden">
    <section class="sx-hero sx-hero-hub" aria-labelledby="sx-h1">
      <div class="sx-aurora" aria-hidden="true"><i></i><i></i><i></i></div><div class="sx-grid-bg" aria-hidden="true"></div>
      <div class="container sx-hero-in">
        <div class="sx-hero-copy">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${esc(A('Home', 'الرئيسية'))}</a><span aria-hidden="true">/</span><span>${esc(page.eyebrow)}</span></nav>
          <p class="sx-kicker sx-in" style="--d:0">${esc(page.eyebrow)}</p>
          <h1 id="sx-h1" class="sx-h1 sx-in" style="--d:1">${page.title}</h1>
          <p class="sx-lead sx-in" style="--d:2">${esc(page.lead)}</p>
          <div class="sx-cta sx-in" style="--d:3"><a class="btn btn-gold" href="${esc(c.wa)}" target="_blank" rel="noopener">${esc(A('Book a service', 'احجز خدمة'))}</a><a class="btn btn-ghost" href="#services">${esc(A('Explore the services', 'استعرض الخدمات'))}</a></div>
        </div>
        <div class="sx-orbit" data-sx-parallax aria-hidden="true">
          ${SERVICE_IDS.map((id, i) => `<span class="sx-orb sx-orb-${i}" style="--ac:${ACCENT[id]};--d:${i}" data-depth="${[0.6, 1, 0.8, 1.2][i]}"><span class="sx-orb-pic">${pic(id, 480)}</span><span class="sx-orb-tag"><i>${String(i + 1).padStart(2, '0')}</i>${esc(NAME[id][0])}</span></span>`).join('')}
          <span class="sx-ring" aria-hidden="true"></span><span class="sx-ring sx-ring-2" aria-hidden="true"></span>
        </div>
      </div>
    </section>
    ${ribbon()}
    <div class="container">
      <section class="sx-sec" id="services" aria-labelledby="sx-svc-h">
        <header class="sx-sec-h"><p class="sx-kicker">${esc(A('Four services', 'أربع خدمات'))}</p><h2 id="sx-svc-h">${esc(A('Everything your PC needs, under one roof.', 'كل ما يحتاجه جهازك، تحت سقف واحد.'))}</h2></header>
        <div class="sx-tiles" data-sx-reveal>
          ${SERVICE_IDS.map((id, i) => `<a class="sx-tile tilt" href="page.html?id=${id}" style="--ac:${ACCENT[id]};--i:${i}">
            <span class="sx-tile-glow" aria-hidden="true"></span><span class="sx-tile-sheen" aria-hidden="true"></span>
            <span class="sx-tile-img">${pic(id)}</span>
            <span class="sx-tile-body"><span class="sx-tile-n">${String(i + 1).padStart(2, '0')}</span><b>${esc(NAME[id][0])}</b><small>${esc(BLURB[id])}</small>
              <span class="sx-tile-go">${esc(A('Explore', 'اكتشف'))} ${ICON.arrow}</span></span></a>`).join('')}
        </div>
      </section>
      ${steps.length ? timeline(steps, A('How it works', 'كيف تعمل الخدمة')) : ''}
      ${promise()}
      ${book(c)}
    </div>
  </div>`;
}

// ── a service: upgrade | maintenance | service-center | modding ────────────────────────────────────────────────────
function service(id, page, c) {
  const list = page.sections.filter(s => s.list), steps = page.sections.find(s => s.steps), texts = page.sections.filter(s => s.text && !s.list && !s.steps);
  const others = SERVICE_IDS.filter(x => x !== id);
  return `
  <div class="sx sx-one" style="--ac:${ACCENT[id]};visibility:hidden">
    <section class="sx-hero" aria-labelledby="sx-h1">
      <div class="sx-aurora" aria-hidden="true"><i></i><i></i><i></i></div><div class="sx-grid-bg" aria-hidden="true"></div>
      <div class="container sx-hero-in">
        <div class="sx-hero-copy">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${esc(A('Home', 'الرئيسية'))}</a><span aria-hidden="true">/</span><a href="page.html?id=services">${esc(A('Services', 'الخدمات'))}</a><span aria-hidden="true">/</span><span>${esc(page.eyebrow)}</span></nav>
          <p class="sx-kicker sx-in" style="--d:0">${esc(page.eyebrow)}</p>
          <h1 id="sx-h1" class="sx-h1 sx-in" style="--d:1">${page.title}</h1>
          <p class="sx-lead sx-in" style="--d:2">${esc(page.lead)}</p>
          <div class="sx-cta sx-in" style="--d:3"><a class="btn btn-gold" href="${esc(c.wa)}" target="_blank" rel="noopener">${esc(A('Book this service', 'احجز هذه الخدمة'))}</a><a class="btn btn-ghost" href="page.html?id=services">${esc(A('All services', 'كل الخدمات'))}</a></div>
        </div>
        <div class="sx-feature" data-sx-parallax aria-hidden="true">
          <span class="sx-ring"></span><span class="sx-ring sx-ring-2"></span><span class="sx-halo"></span>
          <span class="sx-feature-img" data-depth="1">${pic(id, 900)}</span>
        </div>
      </div>
    </section>
    <div class="container">
      ${list.map(s => `<section class="sx-sec" id="${esc(s.id)}" aria-labelledby="sx-${esc(s.id)}-h">
        <header class="sx-sec-h"><p class="sx-kicker">${esc(NAME[id][0])}</p><h2 id="sx-${esc(s.id)}-h">${esc(s.h)}</h2></header>
        <ul class="sx-feats" data-sx-reveal>${s.list.map((x, i) => `<li style="--i:${i}"><span class="sx-feat-n">${String(i + 1).padStart(2, '0')}</span><span class="sx-feat-ic">${ICON.check}</span><p>${esc(x)}</p></li>`).join('')}</ul>
      </section>`).join('')}
      ${steps ? timeline(steps.steps, steps.h) : ''}
      ${texts.length ? `<div class="sx-notes" data-sx-reveal>${texts.map((s, i) => `<section class="sx-note" id="${esc(s.id)}" style="--i:${i}"><h2>${esc(s.h)}</h2><p>${esc(s.text)}</p>${s.link ? `<a class="sx-link" href="${esc(s.link[0])}">${esc(s.link[1])} ${ICON.arrow}</a>` : ''}</section>`).join('')}</div>` : ''}
      ${promise()}
      <section class="sx-sec" aria-labelledby="sx-more-h">
        <header class="sx-sec-h"><p class="sx-kicker">${esc(A('More services', 'خدمات أخرى'))}</p><h2 id="sx-more-h">${esc(A('Also in our atelier', 'أيضاً في مشغلنا'))}</h2></header>
        <div class="sx-more" data-sx-reveal>${others.map((x, i) => `<a class="sx-mini tilt" href="page.html?id=${x}" style="--ac:${ACCENT[x]};--i:${i}"><span class="sx-mini-img">${pic(x, 360)}</span><span><b>${esc(NAME[x][0])}</b><small>${esc(NAME[x][1])}</small></span>${ICON.arrow}</a>`).join('')}</div>
      </section>
      ${book(c)}
    </div>
  </div>`;
}

export function serviceHTML(id, page, contact) {
  loadStyles();
  return id === 'services' ? hub(page, contact) : service(id, page, contact);
}

// The layout's stylesheet loads only on these five pages. The page stays hidden until it arrives (at most 2.5 s), so it
// never flashes unstyled. Bump CSS_V when services-premium.css changes.
const CSS_V = '2026-11-29';
let cssReady;
function loadStyles() {
  cssReady ||= new Promise(done => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL(`../css/services-premium.css?v=${CSS_V}`, import.meta.url).href;
    l.onload = l.onerror = done; document.head.append(l); setTimeout(done, 2500);
  });
  return cssReady;
}
// start the download as soon as this file runs, before the page's other work
if (/[?&]id=(services|upgrade|maintenance|service-center|modding)(&|$)/.test(location.search)) loadStyles();

// motion: entrance, scroll reveals, the timeline, pointer parallax
export function mountService(root) {
  document.body.classList.add('page-sx');
  const sx = root.querySelector('.sx'); if (!sx) return;
  // two frames so the hidden first state paints before the entrance; the timer covers tabs that run no frames
  const ready = () => sx.classList.add('is-ready');
  loadStyles().then(() => { sx.style.removeProperty('visibility'); requestAnimationFrame(() => requestAnimationFrame(ready)); setTimeout(ready, 700); });
  const show = el => el.classList.add('in');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .12 });
  const revealed = [...root.querySelectorAll('[data-sx-reveal], [data-sx-line], .sx-sec-h, .sx-book')];
  revealed.forEach(el => (reduceMotion ? show(el) : io.observe(el)));
  // a jump to #contact or a print should never find hidden blocks
  addEventListener('beforeprint', () => revealed.forEach(show));
  if (reduceMotion || !matchMedia('(pointer: fine)').matches) return;
  // cards lean toward the pointer and a light follows it
  root.querySelectorAll('.sx-tile, .sx-mini').forEach(card => {
    const max = card.classList.contains('sx-mini') ? 5 : 7;
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', `${((x - .5) * 2 * max).toFixed(2)}deg`); card.style.setProperty('--rx', `${((.5 - y) * 2 * max).toFixed(2)}deg`);
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    }, { passive: true });
    card.addEventListener('pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
  });
  root.querySelectorAll('[data-sx-parallax]').forEach(box => {
    const layers = [...box.querySelectorAll('[data-depth]')];
    let raf = 0, tx = 0, ty = 0;
    const paint = () => { raf = 0; layers.forEach(l => { const d = +l.dataset.depth || 1; l.style.setProperty('--px', `${tx * 18 * d}px`); l.style.setProperty('--py', `${ty * 14 * d}px`); }); };
    const hero = box.closest('.sx-hero') || box;
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(paint); });
  });
}
