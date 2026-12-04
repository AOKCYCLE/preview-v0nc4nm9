// GILTRO Atelier phone configurator (phone-configurator.html). Caviar's custom-iPhone constructor and its Zodiac
// constructor merged into one (owner, 2026-12-01/02): Model · Body · Back · Panel · Emblem · Nameplate · Engraving ·
// Packaging · Summary, a live 3D phone (phone-3d.js), the price on every choice (USD before VAT in
// phone-builder-data.js; the order server prices the same code: backend/variants.py phone_builder_net), and
// Add to cart, Contact a manager, a shareable link and a printable specification.
// Curated builds (owner, 2026-12-02: "need to have all this" — Caviar's Curated builds strip, Automotive and Other, as
// concepts only): a theme, a row of studio photos, and each opens its build here to be made your own.
import { initPage, $, $$, t, tr, esc, money, taxNote, cart, flyToCart, toast, isAr } from './ui.js?v=e3ae331418';
import { DATA, DESIGNS, by, AED, fresh, encode, decode, designOf, priceNet, to3d, layoutUsd } from './phone-build-code.js?v=e3ae331418';

initPage();
const L = o => (isAr() && o.ar) || o.name;
// the page's fixed words, in Arabic too
{ const set = (sel, en, ar) => $$(sel).forEach(e => (e.textContent = tr(en, ar)));
  set('[data-pb-add]', 'Add to cart', 'أضف إلى السلة'); set('.pb-actions a', 'Contact a manager', 'تواصل مع مدير'); set('.pb-total small', 'Total', 'الإجمالي');
  set('.pb-hint', '360° · drag to rotate, pinch to zoom', '360° · اسحب للتدوير وقرّب بإصبعين'); set('.pb-head small', 'GILTRO Atelier · Configurator', 'GILTRO Atelier · المصمم');
  set('[data-pb-prev]', 'Back', 'السابق'); set('[data-pbc-title]', 'Curated builds', 'تصاميم مختارة');
  set('[data-pbc-lead]', 'Choose a theme, open a build and make it your own.', 'اختر موضوعاً، افتح تصميماً واجعله خاصاً بك.');
  for (const [v, en, ar] of [['back', 'Back', 'الخلف'], ['three', '¾', '¾'], ['side', 'Side', 'الجانب'], ['camera', 'Camera', 'الكاميرا'], ['front', 'Front', 'الأمام']]) set(`[data-view="${v}"]`, en, ar); }

let S = fresh(), curated = null;   // curated: the curated build open now (its name shows until a choice changes it)
const STEPS = [
  ['model', tr('Model', 'الطراز')], ['body', tr('Body', 'الهيكل')], ['back', tr('Back', 'الظهر')], ['panel', tr('Panel', 'اللوحة الخلفية')], ['emblem', tr('Emblem', 'الشعار')],
  ['plate', tr('Nameplate', 'لوحة الاسم')], ['engrave', tr('Engraving', 'النقش')], ['pack', tr('Packaging', 'التغليف')], ['summary', tr('Summary', 'الملخص')],
];
let step = 0;
const code = () => encode(S);

// ── 3D ───────────────────────────────────────────────────────────────────────────────────────────────────────────
let viewer = null, queued = 0;
let swatchOf = null;
import('./phone-3d.js?v=e3ae331418').then(({ createViewer, swatch }) => { viewer = createViewer($('#pb-canvas')); swatchOf = swatch; show3d(); paintSwatches(); }).catch(e => { console.warn('3D', e); $('[data-pb-stage]')?.classList.add('no-3d'); });
const show3d = () => { if (!viewer) return; cancelAnimationFrame(queued); queued = requestAnimationFrame(() => viewer.set(to3d(S))); };

// the option dots become small spheres of the real material, rendered by the 3D studio (owner, 2026-12-04: "same
// quality as Jacob & Co."); the flat colour stays until the sphere is ready, and wherever 3D is not available
const swKey = b => { const d = b.dataset, hex = (list, id) => by(DATA[list], id)?.hex;
  if (d.frame) return `metal|${hex('frames', d.frame)}`;
  if (d.metal) return `metal|${hex('metals', d.metal)}`;
  if (d.emetal) return `metal|${hex('emblemMetals', d.emetal)}`;
  if (d.colour) return `hide|${S.panel.leather}|${hex('leatherColours', d.colour)}`;
  if (d.leather) return `hide|${d.leather}|${hex('leatherColours', S.panel.colour)}`;
  if (d.suede) return `suede|${hex('suedes', d.suede)}`;
  if (d.enamel) return `enamel|${hex('enamels', d.enamel)}`;
  return null; };
function paintSwatches() {
  if (!swatchOf) return;
  $$('[data-pb-body] .pb-opt').forEach(b => { const i = b.querySelector('.pb-sw'), k = i && swKey(b); if (!k || k.includes('undefined')) return;
    swatchOf(k).then(url => { if (i.isConnected) { i.style.background = `center / cover no-repeat url(${url})`; i.classList.add('is-3d'); } }).catch(() => {}); });
}

// ── the steps ────────────────────────────────────────────────────────────────────────────────────────────────────
const opt = (attr, val, on, label, sub = '', sw = '') => `<button type="button" class="pb-opt${on ? ' on' : ''}" ${attr}="${esc(val)}" aria-pressed="${on}">${sw ? `<i class="pb-sw" style="${sw}"></i>` : ''}<b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
const plus = usd => (usd ? `+ ${money(AED(usd))}` : tr('Included', 'مشمول'));
const isDesign = () => S.panel.kind === 'design';
const PATTERNS = () => DATA.textures.filter(x => x.id !== 'plain');
function body() {
  const m = by(DATA.models, S.model), k = STEPS[step][0], des = designOf(S);
  if (k === 'model') return `<p class="pb-lead">${tr('Choose the phone for your design. Its size sets the size and shape of the camera plate, the panel and the emblem.', 'اختر الهاتف لتصميمك. مقاسه يحدد حجم وشكل لوحة الكاميرا واللوحة الخلفية والشعار.')}
      <a class="pb-link" href="#curated" data-pb-curated-link>${tr('Or start from a curated build', 'أو ابدأ من تصميم مختار')} ↓</a></p>
    <div class="pb-grid">${DATA.models.map(x => opt('data-model', x.id, x.id === S.model, x.name, `${x.brand}${x.note ? ' · ' + x.note : ''} · ${tr('from', 'من')} ${money(AED(Math.max(DATA.floor, x.base + 400 + 900)))}`)).join('')}</div>`;
  if (k === 'body') return `<h3>${tr('Frame', 'الإطار')}</h3><div class="pb-grid">${DATA.frames.map(f => opt('data-frame', f.id, f.id === S.frame, L(f), plus(f.usd), `background:${f.hex}`)).join('')}</div>
    <h3>${tr('Storage', 'السعة')}</h3><div class="pb-grid pb-grid-4">${m.storage.map((s, i) => opt('data-storage', i, i === S.storage, s, i ? `+ ${money(AED(i * DATA.storageStep))}` : tr('Included', 'مشمول'))).join('')}</div>`;
  if (k === 'back') {
    if (des) return `<p class="pb-lead">${tr('This design has its own back.', 'لهذا التصميم ظهره الخاص.')}</p>`;
    const Ly = S.layout;
    let h = `<p class="pb-lead">${tr('How the back is laid out: a polished back with a panel, or engraved metal across the top, in a V, in columns either side, or over the whole back.', 'كيف يُقسَّم الظهر: ظهر مصقول مع لوحة، أو معدن منقوش في الأعلى، أو على شكل V، أو أعمدة على الجانبين، أو على الظهر كله.')}</p>
      <div class="pb-grid">${DATA.layouts.map(x => opt('data-layout', x.id, x.id === Ly.id, L(x), `${tr(x.sub, x.subAr)} · ${plus(x.usd)}`)).join('')}</div>`;
    if (Ly.id !== 'inset') h += `<h3>${tr('Engraving pattern', 'نقشة الحفر')}</h3><div class="pb-grid pb-grid-4">${PATTERNS().map(x => opt('data-pattern', x.id, x.id === Ly.pattern, L(x), plus(x.usd))).join('')}</div>`;
    return h;
  }
  if (k === 'panel') {
    const kinds = [['leather', tr('Exotic leather', 'جلد فاخر')], ['forged', tr('Forged carbon', 'كربون مطروق')], ['suede', tr('Suede', 'شامواه')], ['metal', tr('Metal', 'معدن')], ['carbon', tr('Carbon fibre', 'ألياف الكربون')],
      ...(m.designs && DESIGNS.length ? [['design', tr('GILTRO designs', 'تصاميم GILTRO')]] : [])];
    const tabs = `<div class="pb-tabs">${kinds.map(([id, n]) => `<button type="button" data-kind="${id}" class="${S.panel.kind === id ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>`;
    const P = S.panel;
    if (S.layout.id === 'solid' && P.kind !== 'design') return tabs + `<p class="pb-lead">${tr('With Full engraving the whole back is engraved metal, so there is no panel. Choose another back style to add one.', 'مع النقش الكامل يكون الظهر كله معدناً منقوشاً، فلا توجد لوحة. اختر نمط ظهر آخر لإضافتها.')}</p>`;
    if (P.kind === 'design') return tabs + `<p class="pb-lead">${tr('Start from one of our atelier\'s designs — the real piece, in 3D. Its emblem and plate are part of it; you choose the storage, your engraving and the packaging.', 'ابدأ من أحد تصاميم مشغلنا — القطعة الحقيقية بالأبعاد الثلاثية. الشعار واللوحة جزء منها؛ أنت تختار السعة والنقش والتغليف.')}</p>
      <div class="pb-grid pb-designs">${DESIGNS.map(d => `<button type="button" class="pb-des${d.slug === P.design ? ' on' : ''}" data-design="${esc(d.slug)}" aria-pressed="${d.slug === P.design}"><img src="${esc(d.thumb)}" alt="" loading="lazy"><b>${esc(d.name)}</b><small>${esc(d.it.device)} · ${money(d.it.price)}</small></button>`).join('')}</div>`;
    if (P.kind === 'metal') return tabs + `<h3>${tr('Metal', 'المعدن')}</h3><div class="pb-grid">${DATA.metals.map(x => opt('data-metal', x.id, x.id === P.metal, L(x), plus(x.usd), `background:${x.hex}`)).join('')}</div>
      <h3>${tr('Texture', 'النقشة')}</h3><div class="pb-grid pb-grid-4">${DATA.textures.map(x => opt('data-texture', x.id, x.id === P.texture, L(x), plus(x.usd))).join('')}</div>`;
    if (P.kind === 'carbon') return tabs + `<p class="pb-lead">${tr('Real carbon fibre in a twill weave, under a gloss lacquer.', 'ألياف كربون حقيقية بنسج مائل تحت طبقة لامعة.')} ${plus(DATA.carbon.usd)}</p>`;
    if (P.kind === 'forged') return tabs + `<p class="pb-lead">${tr('Chips of carbon pressed in resin, so no two backs are alike, under a gloss lacquer.', 'رقائق كربون مضغوطة في الراتنج، فلا يتشابه ظهران، تحت طبقة لامعة.')}</p>
      <div class="pb-grid">${DATA.forged.map(x => opt('data-forged', x.id, x.id === P.forged, L(x), plus(x.usd), `background:radial-gradient(circle at 35% 35%, ${x.flake}, ${x.base} 70%)`)).join('')}</div>`;
    if (P.kind === 'suede') return tabs + `<p class="pb-lead">${tr('A soft, matt suede with a fine nap.', 'شامواه ناعم مطفي بملمس مخملي.')} ${plus(DATA.suede.usd)}</p>
      <div class="pb-grid pb-grid-4">${DATA.suedes.map(x => opt('data-suede', x.id, x.id === P.suede, L(x), '', `background:${x.hex}`)).join('')}</div>`;
    return tabs + `<h3>${tr('Leather', 'الجلد')}</h3><div class="pb-grid">${DATA.leathers.map(x => opt('data-leather', x.id, x.id === P.leather, L(x), plus(x.usd), `background:${by(DATA.leatherColours, P.colour)?.hex || '#333'}`)).join('')}</div>
      <h3>${tr('Colour', 'اللون')}</h3><div class="pb-grid pb-grid-4">${DATA.leatherColours.map(x => opt('data-colour', x.id, x.id === P.colour, L(x), '', `background:${x.hex}`)).join('')}</div>`;
  }
  if (k === 'emblem') {
    if (des) return `<p class="pb-lead">${tr('This design has its own emblem.', 'لهذا التصميم شعاره الخاص.')}</p>`;
    const E = S.emblem;
    let h = `<div class="pb-grid">${DATA.emblems.map(x => opt('data-emblem', x.id, x.id === E.id, L(x), plus(x.usd))).join('')}</div>`;
    if (E.id !== 'none') {
      h += `<h3>${tr('Finish', 'التشطيب')}</h3><div class="pb-grid pb-grid-4">${DATA.emblemMetals.map(x => opt('data-emetal', x.id, x.id === E.metal, L(x), '', `background:${x.hex}`)).join('')}</div>`;
      h += `<h3>${tr('Setting', 'التركيب')}</h3><div class="pb-grid pb-grid-4">${DATA.mounts.map(x => opt('data-mount', x.id, x.id === E.mount, L(x), plus(x.usd))).join('')}</div>`;
      if (E.mount !== 'relief') h += `<h3>${tr('Enamel', 'المينا')}</h3><div class="pb-grid pb-grid-4">${DATA.enamels.map(x => opt('data-enamel', x.id, x.id === E.enamel, L(x), '', `background:${x.hex}`)).join('')}</div>`;
      if (E.id === 'zodiac') h += `<h3>${tr('Your sign', 'برجك')}</h3><div class="pb-grid pb-grid-4">${DATA.signs.map(x => opt('data-sign', x.id, x.id === E.sign, L(x), x.dates)).join('')}</div>`;
      if (E.id === 'mono') h += `<h3>${tr('Your initials', 'حروفك')}</h3><input class="pb-input" data-mono maxlength="3" value="${esc(E.mono)}" placeholder="ABC" autocomplete="off">`;
      h += `<label class="pb-check"><input type="checkbox" data-diamonds ${E.diamonds ? 'checked' : ''}> ${esc(L(DATA.diamonds))} <small>${plus(DATA.diamonds.usd)}</small></label>`;
    }
    return h;
  }
  if (k === 'plate') {
    if (des) return `<p class="pb-lead">${tr('This design carries the GILTRO nameplate. Your own words go on the frame (Engraving).', 'يحمل هذا التصميم لوحة GILTRO. كلماتك تُنقش على الإطار (النقش).')}</p>`;
    return `<p class="pb-lead">${tr('A plate under the emblem with your name cut into it. Left empty, it carries GILTRO.', 'لوحة تحت الشعار يُنقش عليها اسمك. إن تُركت فارغة تحمل GILTRO.')}</p>
      <div class="pb-grid">${DATA.plates.map(x => opt('data-plate', x.id, x.id === S.plate, L(x), plus(x.usd))).join('')}</div>
      ${S.plate !== 'none' ? `<h3>${tr('Name on the plate', 'الاسم على اللوحة')}</h3><input class="pb-input" data-plate-text maxlength="${DATA.plateText}" value="${esc(S.plateText)}" placeholder="${tr('Your name', 'اسمك')}" autocomplete="off">` : ''}`;
  }
  if (k === 'engrave') return `<p class="pb-lead">${tr('GILTRO is engraved on the camera plate and the frame of every phone. Add your own words on the other side of the frame.', 'تُنقش GILTRO على لوحة الكاميرا والإطار في كل هاتف. أضف كلماتك على الجانب الآخر من الإطار.')}</p>
    <input class="pb-input" data-side maxlength="${DATA.side.text}" value="${esc(S.side)}" placeholder="${tr('Words on the frame', 'كلمات على الإطار')}" autocomplete="off"><p class="pb-note">${plus(DATA.side.usd)} · ${tr('up to', 'حتى')} ${DATA.side.text} ${tr('characters', 'حرفاً')}</p>`;
  if (k === 'pack') return `<div class="pb-grid">${DATA.packs.map(x => opt('data-pack', x.id, x.id === S.pack, L(x), plus(x.usd))).join('')}</div>`;
  return summaryHTML();
}
function panelLine() {
  const P = S.panel;
  if (S.layout.id === 'solid') return tr('None — the whole back is engraved', 'بدون — الظهر كله منقوش');
  return P.kind === 'metal' ? `${L(by(DATA.metals, P.metal))} · ${L(by(DATA.textures, P.texture))}` : P.kind === 'carbon' ? L(DATA.carbon) : P.kind === 'forged' ? L(by(DATA.forged, P.forged))
    : P.kind === 'suede' ? `${L(DATA.suede)} · ${L(by(DATA.suedes, P.suede))}` : `${L(by(DATA.leathers, P.leather))} · ${L(by(DATA.leatherColours, P.colour))}`;
}
function lines() {
  const m = by(DATA.models, S.model), des = designOf(S), E = S.emblem, Ly = S.layout;
  const out = [[tr('Model', 'الطراز'), `${des ? des.it.device : m.name} · ${m.storage[S.storage]}`]];
  if (des) out.push([tr('Design', 'التصميم'), `${des.name} · ${des.it.collection}`]);
  else {
    if (curated) out.push([tr('Curated build', 'تصميم مختار'), L(curated)]);
    out.push([tr('Frame', 'الإطار'), L(by(DATA.frames, S.frame))]);
    out.push([tr('Back', 'الظهر'), `${L(by(DATA.layouts, Ly.id))}${Ly.id !== 'inset' ? ' · ' + L(by(DATA.textures, Ly.pattern)) : ''}`]);
    out.push([tr('Panel', 'اللوحة الخلفية'), panelLine()]);
    out.push([tr('Emblem', 'الشعار'), E.id === 'none' ? L(by(DATA.emblems, 'none')) : `${L(by(DATA.emblems, E.id))}${E.id === 'zodiac' ? ' · ' + L(by(DATA.signs, E.sign)) : ''}${E.id === 'mono' && E.mono ? ' · ' + E.mono : ''} · ${L(by(DATA.emblemMetals, E.metal))}${E.mount !== 'relief' ? ` · ${L(by(DATA.mounts, E.mount))}, ${L(by(DATA.enamels, E.enamel))}` : ''}${E.diamonds ? ' · ' + L(DATA.diamonds) : ''}`]);
    out.push([tr('Nameplate', 'لوحة الاسم'), S.plate === 'none' ? L(by(DATA.plates, 'none')) : `${L(by(DATA.plates, S.plate))} · ${S.plateText.trim() || 'GILTRO'}`]);
  }
  out.push([tr('Engraving', 'النقش'), `GILTRO${S.side.trim() ? ' · “' + S.side.trim() + '”' : ''}`]);
  out.push([tr('Packaging', 'التغليف'), L(by(DATA.packs, S.pack))]);
  return out;
}
function summaryHTML() {
  return `<dl class="pb-sum">${lines().map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <p class="pb-code">${tr('Build code', 'رمز التصميم')}: <code>${esc(code())}</code></p>
    <div class="pb-tools"><button type="button" class="btn btn-ghost" data-pb-link>${tr('Copy link', 'نسخ الرابط')}</button><button type="button" class="btn btn-ghost" data-pb-print>${tr('Save as PDF', 'حفظ PDF')}</button></div>
    <p class="pb-note">${tr('Made to order in 3 to 5 weeks. A manager confirms every detail with you before work starts.', 'يُصنع حسب الطلب خلال 3 إلى 5 أسابيع. يؤكد معك مدير كل التفاصيل قبل بدء العمل.')}</p>`;
}

function render() {
  const m = by(DATA.models, S.model), des = designOf(S);
  if (curated && curated.code !== code()) curated = null;
  // where you are (owner, 2026-12-03: "orient this, make it 10/10 premium"): step n of 9 on a progress line, the
  // steps in one row with the finished ones ticked, the step's number before its title, the next step on the button
  $('[data-pb-steps]').innerHTML = STEPS.map(([id, n], i) => `<button type="button" class="${i === step ? 'on' : i < step ? 'done' : ''}" data-step="${i}"${i === step ? ' aria-current="step"' : ''}><i>${i < step ? '✓' : i + 1}</i><span>${esc(n)}</span></button>`).join('');
  $('[data-pb-steps] .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  const prog = $('[data-pb-prog]'); if (prog) prog.textContent = tr('Step {a} of {b}', 'الخطوة {a} من {b}').replace('{a}', step + 1).replace('{b}', STEPS.length);
  $('[data-pb-progbar]')?.style.setProperty('--p', (step + 1) / STEPS.length);
  $('[data-pb-body]').innerHTML = `<h2><em>${String(step + 1).padStart(2, '0')}</em>${esc(STEPS[step][1])}</h2>` + body(); paintSwatches();
  const title = des ? `${des.name} · ${des.it.device}` : curated ? `${L(curated)} · ${m.name}` : `GILTRO Atelier · ${m.name}`;
  $$('[data-pb-name]').forEach(e => (e.textContent = title));
  const net = priceNet(S);
  $$('[data-pb-total]').forEach(e => (e.textContent = money(net))); $$('[data-pb-tax]').forEach(e => (e.textContent = taxNote()));
  $('[data-pb-prev]').disabled = step === 0;
  $('[data-pb-next]').innerHTML = step === STEPS.length - 1 ? esc(tr('Add to cart', 'أضف إلى السلة'))
    : `${esc(tr('Next', 'التالي'))}<span class="pb-next-name"> · ${esc(STEPS[step + 1][1])}</span> <span aria-hidden="true">→</span>`;
  history.replaceState(null, '', `?c=${code()}`);
  show3d();
}

// ── Curated builds: themes, a row of studio photos, a progress line; a card opens its build above ─────────────────────
let theme = DATA.themes[0]?.id;
function renderCurated() {
  const tabs = $('[data-pbc-tabs]'), rail = $('[data-pbc-rail]'); if (!tabs || !rail) return;
  tabs.innerHTML = DATA.themes.map(th => `<button type="button" role="tab" aria-selected="${th.id === theme}" data-theme="${th.id}">${esc(L(th))}</button>`).join('');
  rail.innerHTML = DATA.curated.filter(c => c.theme === theme).map(c => `<button type="button" class="pbc-card${curated?.id === c.id ? ' on' : ''}" data-curated="${c.id}" aria-label="${esc(L(c))} · ${esc(money(priceNet(decode(c.code))))}">
    <span class="pbc-img"><img src="${esc(c.img)}" alt="" loading="lazy" decoding="async" width="900" height="1200"></span><span class="pbc-name">${esc(L(c))}</span></button>`).join('');
  rail.scrollLeft = 0; bar();
}
function bar() {
  const rail = $('[data-pbc-rail]'), b = $('[data-pbc-bar]'); if (!rail || !b) return;
  const vis = rail.clientWidth / rail.scrollWidth, max = rail.scrollWidth - rail.clientWidth, at = max > 0 ? Math.abs(rail.scrollLeft) / max : 0;
  b.style.width = `${Math.min(100, vis * 100)}%`; b.style.transform = `translateX(${at * (1 / Math.max(vis, .01) - 1) * 100 * (isAr() ? -1 : 1)}%)`;
  b.parentElement.hidden = vis >= .999;
}
function openCurated(id) {
  const c = DATA.curated.find(x => x.id === id), st = c && decode(c.code); if (!st) return;
  S = st; curated = c; step = 0; render(); renderCurated();
  $('[data-pb]')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  toast(tr(`${c.name} is open — make it your own`, `تم فتح ${c.ar} — اجعله خاصاً بك`));
}
{ const rail = $('[data-pbc-rail]');
  if (rail) {
    rail.addEventListener('scroll', bar, { passive: true }); addEventListener('resize', bar);
    // a mouse can drag the row (touch and trackpads scroll it natively); a drag is not a click
    let down = null, moved = false;
    rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, left: rail.scrollLeft }; moved = false; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 5) { moved = true; rail.classList.add('drag'); } if (moved) rail.scrollLeft = down.left - dx; });
    addEventListener('pointerup', () => { down = null; setTimeout(() => rail.classList.remove('drag'), 0); });
    rail.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  }
}

// ── events ───────────────────────────────────────────────────────────────────────────────────────────────────────
document.addEventListener('click', e => {
  const b = e.target.closest('button, a'); if (!b) return;
  const d = b.dataset, P = S.panel, E = S.emblem;
  if (d.curated) return openCurated(d.curated);
  if (d.theme) { theme = d.theme; return renderCurated(); }
  if (b.matches('[data-pb-curated-link]')) { e.preventDefault(); return $('#curated')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  if (d.step != null) { step = +d.step; return render(); }
  if (b.matches('[data-pb-prev]')) { step = Math.max(0, step - 1); return render(); }
  if (b.matches('[data-pb-next]')) { if (step === STEPS.length - 1) return add(b); step++; return render(); }
  if (b.matches('[data-pb-add]')) return add(b);
  if (b.matches('[data-view]')) return viewer?.view(d.view);
  if (b.matches('[data-pb-link]')) { navigator.clipboard?.writeText(location.href).then(() => toast(tr('Link copied', 'تم نسخ الرابط'))); return; }
  if (b.matches('[data-pb-print]')) return window.print();
  if (d.model) { S.model = d.model; const m = by(DATA.models, S.model); S.storage = Math.min(S.storage, m.storage.length - 1); if (!m.designs && P.kind === 'design') P.kind = 'leather'; }
  else if (d.frame) S.frame = d.frame;
  else if (d.storage != null) S.storage = +d.storage;
  else if (d.layout) S.layout.id = d.layout;
  else if (d.pattern) S.layout.pattern = d.pattern;
  else if (d.kind) { P.kind = d.kind; if (d.kind === 'design' && !P.design) P.design = DESIGNS[0]?.slug || ''; if (S.layout.id === 'solid' && d.kind !== 'design') S.layout.id = 'crown'; }
  else if (d.design) P.design = d.design;
  else if (d.metal) P.metal = d.metal;
  else if (d.texture) P.texture = d.texture;
  else if (d.forged) P.forged = d.forged;
  else if (d.suede) P.suede = d.suede;
  else if (d.leather) P.leather = d.leather;
  else if (d.colour) P.colour = d.colour;
  else if (d.emblem) E.id = d.emblem;
  else if (d.emetal) E.metal = d.emetal;
  else if (d.mount) E.mount = d.mount;
  else if (d.enamel) E.enamel = d.enamel;
  else if (d.sign) E.sign = d.sign;
  else if (d.plate) S.plate = d.plate;
  else if (d.pack) S.pack = d.pack;
  else return;
  render();
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.matches('[data-mono]')) S.emblem.mono = el.value.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 3);
  else if (el.matches('[data-plate-text]')) S.plateText = el.value.slice(0, DATA.plateText);
  else if (el.matches('[data-side]')) S.side = el.value.slice(0, DATA.side.text);
  else if (el.matches('[data-diamonds]')) S.emblem.diamonds = el.checked;
  else return;
  if (curated && curated.code !== code()) { curated = null; $$('[data-pb-name]').forEach(e => (e.textContent = `GILTRO Atelier · ${by(DATA.models, S.model).name}`)); }
  const net = priceNet(S); $$('[data-pb-total]').forEach(x => (x.textContent = money(net)));
  history.replaceState(null, '', `?c=${code()}`); show3d();
});
function add(btn) {
  const m = by(DATA.models, S.model), des = designOf(S), c = code();
  const f = by(DATA.frames, S.frame), name = des ? `${des.it.device} · ${des.name} · GILTRO Atelier` : curated ? `${L(curated)} · ${m.name} · GILTRO Atelier` : `GILTRO Atelier · ${m.name}`;
  cart.add({ key: `phone-builder|${c}`, id: 'phone-builder', name, sub: lines().slice(1, 4).map(x => x[1]).join(' · '), price: priceNet(S), sku: 'GL-ATELIER',
    href: `phone-configurator.html?c=${c}`, media: { kind: 'phone', c1: (des && des.it.c1) || f.hex, c2: (des && des.it.c2) || f.hex } });
  flyToCart(btn); toast(t('toast.added', 'Added to cart: {name}', { name }));
}

// a link to a build (?c=…), to a curated build (?build=toro), or to a design of the shop (?design=rising-tiger)
const q = new URLSearchParams(location.search), fromLink = q.get('c') && decode(q.get('c'));
if (fromLink) { S = fromLink; curated = DATA.curated.find(c => c.code === encode(S)) || null; }
else if (q.get('build') && DATA.curated.some(c => c.id === q.get('build'))) { const c = DATA.curated.find(x => x.id === q.get('build')); S = decode(c.code); curated = c; }
else if (q.get('design')) {
  const slug = q.get('design').replace(/^lux-/, ''); if (DESIGNS.some(d => d.slug === slug)) { S.panel = { ...S.panel, kind: 'design', design: slug }; step = 3; }
}
if (curated) theme = curated.theme;
render(); renderCurated();
