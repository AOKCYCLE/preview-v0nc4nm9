// GPU server configurator — same three-column layout as the PC builder (configurator.css): section menu, part
// sections with a 3D picture of the selected part and option rows, sticky live summary with the 3D server.
import { initPage, $, $$, t, esc, money, taxNote, mediaHTML, hydrateMedia, refreshPrices, toast, ICON, reduceMotion, animateNumber, complianceHTML } from './ui.js?v=63a0d973d9';
import { CHASSIS, CPUS, DIMMS, GPUS, DRIVES, NICS, SUPPORT, DEFAULT, PRESETS, find, check, price } from './server-parts.js?v=63a0d973d9';
import { BRAND } from './config.js?v=63a0d973d9';
import { sfx, equip, tick } from './sfx.js?v=63a0d973d9';

initPage();
const q = new URLSearchParams(location.search);
const KEYS = Object.keys(DEFAULT);
let c = { ...DEFAULT };
for (const k of KEYS) if (q.has(k)) c[k] = ['sockets', 'dimms', 'gpus', 'drives'].includes(k) ? +q.get(k) : q.get(k);
if (PRESETS[q.get('preset')]) c = { ...PRESETS[q.get('preset')][1] };

const svg = (d, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  chassis: '<rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="14" width="18" height="6" rx="1"/><path d="M6 7h.01M6 17h.01M10 7h8M10 17h8"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  mem: '<rect x="3" y="8" width="18" height="7" rx="1"/><path d="M6 15v2M10 15v2M14 15v2M18 15v2"/>',
  gpu: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/>',
  storage: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8 7h8M8 11h8M12 17h.01"/>',
  nic: '<path d="M4 12h16M12 4v16"/><circle cx="12" cy="12" r="8"/>',
  support: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
};
// 3D picture per section (procedural renders from pc3d.js)
const MEDIA = {
  chassis: () => ({ kind: 'server', u: find(CHASSIS, c.chassis).u >= 4 ? 4 : 2, unbranded: false }),
  cpu: () => ({ kind: 'cpu', unbranded: true }), mem: () => ({ kind: 'ram', sticks: 4, unbranded: true }),
  gpu: () => (c.gpu === 'none' ? null : { kind: 'gpu', length: 2.7, slots: find(GPUS, c.gpu).units === 1 ? 1 : 2, unbranded: true, accent: 'ivory' }),
  storage: () => (c.drive === 'none' ? null : { kind: 'ssd', unbranded: true }), nic: () => null, support: () => null,
};
const SECTIONS = [
  ['chassis', t('srv.s1', 'Chassis'), 'chassis', CHASSIS, x => `${x.form} · ${x.sockets} socket${x.sockets > 1 ? 's' : ''} · ${x.gpuUnits / 2} dual-width GPUs · ${x.bays} NVMe bays · ${x.psu.label}`],
  ['cpu', t('srv.s2', 'Processors'), 'cpu', null, x => `${x.cores} cores · ${x.tdp} W · ${x.channels}-channel DDR5-${x.mem} · ${x.platform}`],
  ['mem', t('srv.s3', 'Memory'), 'dimm', DIMMS, x => `${x.gb} GB per module · ECC registered`],
  ['gpu', t('srv.s4', 'GPUs'), 'gpu', GPUS, x => (x.id === 'none' ? t('srv.cpuOnly', 'CPU-only server') : `${x.vram} GB · ${x.watt} W · ${x.units === 2 ? 'dual-width' : 'single-slot'}`)],
  ['storage', t('srv.s5', 'Storage'), 'drive', DRIVES, x => (x.tb ? `${x.tb} TB each · U.2 NVMe` : t('srv.noData', 'Boot drives only'))],
  ['nic', t('srv.s6', 'Networking'), 'nic', NICS, () => ''],
  ['support', t('srv.s7', 'Support'), 'support', SUPPORT, () => ''],
];
const QTY = { cpu: ['sockets', () => [1, find(CHASSIS, c.chassis).sockets], 1, t('srv.cpus', 'CPUs')], mem: ['dimms', () => [c.sockets, find(CPUS, c.cpu).channels * c.sockets], () => c.sockets, 'DIMMs'],
  gpu: ['gpus', () => [1, 8], 1, 'GPUs'], storage: ['drives', () => [1, find(CHASSIS, c.chassis).bays], 1, t('srv.drives', 'drives')] };

function listFor(key) { const ch = find(CHASSIS, c.chassis); return key === 'cpu' ? CPUS.filter(x => ch.platforms.includes(x.platform)) : SECTIONS.find(s => s[0] === key)[3]; }
function rowHTML(sec, field, x, spec, cur) {
  const on = c[field] === x.id, d = x.price - (cur?.price || 0);
  return `<div class="cx-opt${on ? ' on' : ''}" role="radio" aria-checked="${on}" tabindex="0" data-k="${field}" data-v="${esc(x.id)}">
    <span class="cx-radio" aria-hidden="true"></span><span class="cx-opt-main"><b>${esc(x.name)}</b><small>${esc(spec(x))}</small></span><span></span>
    <span class="cx-delta">${on ? `<span class="cx-sel">${t('cfg.selected', 'Selected')}</span>` : x.price || cur?.price ? `${d >= 0 ? '+' : '−'} <span data-price="${Math.abs(d)}">${money(Math.abs(d))}</span>` : t('cfg.included', 'Included')}</span></div>`;
}
function qtyHTML(sec) {
  const qd = QTY[sec]; if (!qd) return '';
  const [k, lim, step, unit] = qd, [lo, hi] = lim(), st = typeof step === 'function' ? step() : step;
  if ((k === 'gpus' && c.gpu === 'none') || (k === 'drives' && c.drive === 'none') || (k === 'sockets' && hi === 1)) return '';
  return `<div class="srv-qty"><span>${t('srv.qty', 'Quantity')}</span><button data-q="${k}" data-d="-${st}" data-lo="${lo}" data-hi="${hi}" aria-label="−">−</button><b>${c[k]}</b><button data-q="${k}" data-d="${st}" data-lo="${lo}" data-hi="${hi}" aria-label="+">+</button><small>${unit} · ${lo}–${hi}</small></div>`;
}
function sectionHTML([sec, title, field, , spec], r) {
  const list = listFor(sec), cur = list.find(x => x.id === c[field]), m = MEDIA[sec]();
  const bad = r.errors.some(e => e.k === sec) ? 'bad' : r.warnings.some(w => w.k === sec) ? 'warn' : '';
  return `<section class="cx-sec in ${bad}" id="cx-${sec}" data-sec="${sec}"><header class="cx-sec-h"><span class="cx-sec-ic">${svg(IC[sec], 30)}</span><h2>${title}</h2></header>
    <div class="cx-panel"><div class="cx-body"><div class="cx-hero">${m ? `<div class="cx-hero-media">${mediaHTML(m, { size: 420, alt: cur?.name || title })}</div>` : `<div class="cx-hero-media cx-hero-ic">${svg(IC[sec], 90)}</div>`}
      <p class="cx-hero-name">${esc(cur?.name || '')}</p><p class="cx-hero-spec">${esc(cur ? spec(cur) : '')}</p></div>
      <div><div class="cx-opts list" role="radiogroup" aria-label="${title}">${list.map(x => rowHTML(sec, field, x, spec, cur)).join('')}</div>${qtyHTML(sec)}</div></div></div></section>`;
}

// ── Studio (same stage as the PC builder): section rail · big 3D server · live specs · part cards ──
let sstep = 'chassis';
const CARD_MEDIA = { chassis: x => ({ kind: 'server', u: x.u >= 4 ? 4 : 2 }), cpu: () => ({ kind: 'cpu', unbranded: true }), mem: () => ({ kind: 'ram', sticks: 4, unbranded: true }),
  gpu: x => (x.id === 'none' ? null : { kind: 'gpu', length: 2.7, slots: x.units === 1 ? 1 : 2, unbranded: true, accent: 'ivory' }), storage: x => (x.id === 'none' ? null : { kind: 'ssd', unbranded: true }) };
const INFO = { chassis: 'The chassis sets the form factor, sockets, GPU slots, drive bays and the redundant power budget.',
  cpu: 'AMD EPYC or Intel Xeon 6 — cores for data prep, virtualisation and feeding the GPUs.', mem: 'ECC registered DDR5, filled evenly across every memory channel.',
  gpu: 'Data-centre GPUs for training, inference, rendering and VDI.', storage: 'U.2 NVMe drives for datasets, checkpoints and scratch.',
  nic: 'Networking for clusters and storage — up to 400 Gb/s.', support: 'On-site support, spares and response time.' };
function studioHTML(r, p, ch) {
  const S = SECTIONS.find(x => x[0] === sstep), [sec, title, field, , spec] = S, list = listFor(sec), cur = list.find(x => x.id === c[field]);
  const bad = new Set(r.errors.map(e => e.k));
  return `<section class="studio srv-studio">
    <div class="st-top"><div class="st-title"><small>${t('srv.eyebrow', 'Ptah · GPU servers')}</small><h1>${esc(ch.name)}</h1></div><div></div>
      <div class="st-buy"><span><small>${t('srv.est', 'Estimated total')}</small><strong data-price="${p.total}">${money(p.total)}</strong></span><a class="btn btn-gold" href="#srv-quote">${t('srv.getQuote', 'Get my quote')}</a></div></div>
    <div class="st-body">
      <nav class="st-rail">${SECTIONS.map(([k, ttl]) => `<button class="st-r${k === sstep ? ' on' : ''}${bad.has(k) ? ' bad' : ''}" data-srail="${k}"><span class="st-r-ic">${svg(IC[k], 20)}</span><span>${ttl}</span></button>`).join('')}</nav>
      <div class="st-stage srv-st-stage"><div class="srv-st-media">${mediaHTML({ kind: 'server', u: ch.u >= 4 ? 4 : 2 }, { size: 1100, alt: ch.name })}</div><span class="st-360">${esc(ch.form)}</span>
        <button class="st-sound" data-sound aria-pressed="${!sfx.muted}" aria-label="Sound">${svg(sfx.muted ? '<path d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6"/>' : '<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', 20)}</button></div>
      <aside class="st-side"><p class="st-side-h">${t('srv.yours', 'Your server')}</p>
        <div class="srv-kpis">${[[r.cores, t('srv.cores', 'CPU cores')], [`${r.memGB} GB`, t('srv.mem', 'memory')], [c.gpu === 'none' ? '—' : `${c.gpus}×`, t('srv.gpus', 'GPUs')], [`${r.vram} GB`, t('srv.vram', 'GPU memory')], [`${r.tb} TB`, 'NVMe'], [`${r.load} W`, t('srv.load', 'est. load')]].map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>
        <div class="power"><div style="display:flex;justify-content:space-between;gap:12px;font-size:12.5px"><span>${t('srv.power', 'Power')}: <b>${r.load} W</b></span><span>${t('srv.budget', 'Redundant')}: <b>${r.redundant} W</b></span></div><div class="power-bar" style="--p:${Math.min(1, r.load / r.redundant)};--r:.85"><i></i><b></b></div></div>
        ${r.errors.length || r.warnings.length ? `<div class="issues">${[...r.errors.map(e => ['err', e]), ...r.warnings.map(w => ['warn', w])].map(([k, e]) => `<div class="issue ${k === 'warn' ? 'warn' : ''}"><strong>${k === 'warn' ? '◆' : '✕'}</strong><span>${esc(e.msg)}</span></div>`).join('')}</div>`
          : `<div class="compat-ok">${ICON.check}<span>${t('srv.ok', 'Compatible and within the power budget.')}</span></div>`}
        <div class="burnin"><span class="burnin-ic">${svg('<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/>', 20)}</span><div><b>${t('bi.srvTitle', 'Assembly, burn-in & deployment')}</b><p>${t('bi.srvText', 'Built and burn-in tested in our atelier, then installed in your rack by our engineers.')}</p><ol><li>${t('bi.s1', 'Rack assembly & cable management')}</li><li>${t('bi.s2', 'Firmware, BMC & driver stack')}</li><li>${t('bi.s3', '48-hour GPU & memory burn-in')}</li><li>${t('bi.s4', 'On-site installation & handover')}</li></ol></div></div></aside>
    </div>
    <div class="st-pick"><div class="st-pick-h"><h2>${title}</h2><p>${INFO[sec] || ''}</p>${qtyHTML(sec)}</div>
      <div class="st-cards">${list.map(x => { const on = c[field] === x.id, d = x.price - (cur?.price || 0), m = CARD_MEDIA[sec]?.(x);
        return `<button class="st-card${on ? ' on' : ''}" data-k="${field}" data-v="${esc(x.id)}" aria-pressed="${on}">${x.id === DEFAULT[field] ? '<span class="st-rec">Recommended</span>' : ''}
          <span class="st-card-m">${m ? mediaHTML(m, { size: 260, alt: '' }) : svg(IC[sec], 34)}</span><b>${esc(x.name)}</b><small>${esc(spec(x))}</small>
          <em>${on ? 'Selected' : x.price || cur?.price ? `${d >= 0 ? '+' : '−'}<span data-price="${Math.abs(d)}">${money(Math.abs(d))}</span>` : 'Included'}</em></button>`; }).join('')}</div></div>
  </section>`;
}

let last = null;
function render() {
  const r = check(c), p = price(c), ch = find(CHASSIS, c.chassis);
  $('[data-srv]').innerHTML = `${studioHTML(r, p, ch)}
  <section class="srv-hero" hidden>
    <div class="srv-hero-copy"><p class="eyebrow">${t('srv.eyebrow', 'Ptah · GPU servers')}</p><h1 class="srv-title">${t('srv.title', 'GPU Servers')}</h1>
      <p class="srv-lead">${t('srv.lead', 'High-tech solutions for business.')}</p>
      <p class="muted">${t('srv.text', 'AI training and inference, rendering, simulation and VDI. Hand-built, burn-in tested, deployed by our engineers wherever you are.')}</p>
      <div class="srv-cta"><a class="btn btn-gold" href="#cx-chassis">${t('srv.configure', 'Configure your server')}</a><a class="btn btn-ghost" href="#srv-quote">${t('srv.quote', 'Configure & quote')}</a></div></div>
    <div class="srv-hero-media">${mediaHTML({ kind: 'server', u: 4 }, { size: 900, alt: 'GPU server' })}</div></section>
  <section class="srv-presets"><p class="eyebrow">${t('srv.start', 'Start from a proven build')}</p><div class="srv-preset-row">${Object.entries(PRESETS).map(([k, [n, v]]) =>
    `<button class="srv-preset" data-preset="${k}"><b>${esc(n)}</b><small>${v.gpu === 'none' ? 'CPU only' : `${v.gpus} × ${find(GPUS, v.gpu).name.replace('NVIDIA ', '')}`}</small><em data-price="${price(v).total}">${money(price(v).total)}</em></button>`).join('')}</div></section>
  <div class="cx srv-cx">
    <aside class="cx-nav"><div class="cx-progress"><span class="cx-ring" style="--p:${r.errors.length ? .5 : 1}"><b>${SECTIONS.length - new Set(r.errors.map(e => e.k)).size}</b><small>/${SECTIONS.length}</small></span>
      <span><b>${r.errors.length ? t('cx.fix', 'Needs attention') : t('srv.ready', 'Ready to quote')}</b><small>${r.cores} ${t('srv.cores', 'CPU cores')} · ${r.memGB} GB</small></span></div>
      <div class="cx-group"><span class="cx-group-h">${svg('<path d="M6 4l12 8-12 8z"/>', 14)}${t('srv.hardware', 'Server')}</span><ul>${SECTIONS.map(([k, ttl]) => `<li><a href="#cx-${k}" data-nav="${k}" class="${r.errors.some(e => e.k === k) ? 'bad' : r.warnings.some(w => w.k === k) ? 'warn' : ''}">${svg(IC[k], 18)}<span>${ttl}</span><i></i></a></li>`).join('')}</ul></div></aside>
    <section class="cx-main">${SECTIONS.map(s => sectionHTML(s, r)).join('')}</section>
    <aside class="cx-sum"><div class="cx-sum-in">
      <p class="cx-sum-eyebrow">${t('srv.yours', 'Your server')}</p><h2 class="cx-sum-title">${esc(ch.name)}</h2>
      <div class="cx-stage srv-stage">${mediaHTML({ kind: 'server', u: ch.u >= 4 ? 4 : 2 }, { size: 640, alt: ch.name })}</div>
      <div class="srv-kpis">${[[r.cores, t('srv.cores', 'CPU cores')], [`${r.memGB} GB`, t('srv.mem', 'memory')], [c.gpu === 'none' ? '—' : `${c.gpus}×`, t('srv.gpus', 'GPUs')], [`${r.vram} GB`, t('srv.vram', 'GPU memory')], [`${r.tb} TB`, 'NVMe'], [`${r.load} W`, t('srv.load', 'est. load')]].map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>
      <div class="power"><div style="display:flex;justify-content:space-between;gap:12px;font-size:13px"><span>${t('srv.power', 'Power')}: <b>${r.load} W</b></span><span>${t('srv.budget', 'Redundant budget')}: <b>${r.redundant} W</b></span></div>
        <div class="power-bar" style="--p:${Math.min(1, r.load / r.redundant)};--r:.85"><i></i><b></b></div></div>
      ${r.errors.length || r.warnings.length ? `<div class="issues">${[...r.errors.map(e => ['err', e]), ...r.warnings.map(w => ['warn', w])].map(([k, e]) => `<div class="issue ${k === 'warn' ? 'warn' : ''}"><strong>${k === 'warn' ? '◆' : '✕'}</strong><span>${esc(e.msg)}</span></div>`).join('')}</div>`
        : `<div class="compat-ok">${ICON.check}<span>${t('srv.ok', 'Compatible and within the power budget.')}</span></div>`}
      <div class="cx-price"><small>${t('srv.est', 'Estimated total')}</small><strong data-srv-total></strong><span class="muted small">${taxNote()} · ${t('srv.estNote', 'confirmed in your quote')}</span></div>
      <a class="cx-buy" href="#srv-quote" ${r.errors.length ? 'aria-disabled="true"' : ''}>${r.errors.length ? t('srv.fix', 'Resolve the issues first') : t('srv.getQuote', 'Get my quote')}</a>
      <div class="cx-conf"><h2>${t('cfg.configuration', 'Configuration')}</h2><dl class="srv-lines">${p.lines.map(([n, qn, pr]) => `<dt>${qn > 1 ? `${qn} × ` : ''}${esc(n)}</dt><dd data-price="${qn * pr}">${money(qn * pr)}</dd>`).join('')}</dl></div>
    </div></aside>
  </div>
  <section class="srv-quote" id="srv-quote">
    <div><p class="eyebrow">${t('srv.q', 'Configure & quote')}</p><h2 class="h-2 ink">${t('srv.qTitle', 'Get a quote within one business day.')}</h2>
      <p class="muted">${t('srv.qText', 'Send this configuration to our engineers. They confirm availability, lead time and the final price.')}</p>${complianceHTML(t('cf.n.srv', 'Before we ship.'))}</div>
    <form class="srv-form" data-quote novalidate>
      <label>${t('srv.fName', 'Name')}<input id="q-name" name="name" required autocomplete="name"></label>
      <label>${t('srv.fCompany', 'Company')}<input id="q-company" name="company" autocomplete="organization"></label>
      <label>${t('srv.fEmail', 'Work e-mail')}<input id="q-email" name="email" type="email" required autocomplete="email"></label>
      <label>${t('srv.fQty', 'Number of servers')}<input id="q-qty" name="qty" type="number" min="1" value="1"></label>
      <label class="wide">${t('srv.fNotes', 'Workload and notes')}<textarea id="q-notes" name="notes" rows="3" placeholder="${t('srv.fNotesPh', 'e.g. fine-tuning 70B models, 24/7 inference, rack power limits')}"></textarea></label>
      <div class="wide srv-form-actions"><button class="btn btn-gold" ${r.errors.length ? 'disabled' : ''}>${r.errors.length ? t('srv.fix', 'Resolve the issues first') : t('srv.send', 'Prepare my quote request')}</button>
        <button type="button" class="btn btn-ghost" data-copy>${t('srv.copy', 'Copy configuration')}</button></div>
      <div class="wide" data-quote-out></div></form></section>`;
  hydrateMedia($('[data-srv]')); refreshPrices($('[data-srv]'));
  const tot = $('[data-srv-total]'); tot.textContent = money(last ?? p.total, { tax: false }); if (last != null) tot.dataset.val = last; animateNumber(tot, p.total, v => money(v, { tax: false })); last = p.total;
  history.replaceState(null, '', '?' + new URLSearchParams(Object.fromEntries(KEYS.map(k => [k, c[k]]))).toString());
}
function summary() {
  const p = price(c), r = check(c);
  return [`${BRAND.name} — GPU server quote request`, '', ...p.lines.map(([n, qn, pr]) => `${qn} × ${n} — AED ${(qn * pr).toLocaleString('en')}`), '',
    `Totals: ${r.cores} cores · ${r.memGB} GB RAM · ${r.vram} GB VRAM · ${r.tb} TB NVMe · ~${r.load} W`, `Estimate: AED ${p.total.toLocaleString('en')} excl. VAT (to be confirmed)`, '', `Link: ${location.href}`].join('\n');
}
function fixCounts() {
  const ch = find(CHASSIS, c.chassis);
  if (!ch.platforms.includes(find(CPUS, c.cpu).platform)) c.cpu = CPUS.find(x => ch.platforms.includes(x.platform)).id;
  c.sockets = Math.min(c.sockets, ch.sockets);
  const max = find(CPUS, c.cpu).channels * c.sockets;
  c.dimms = Math.max(c.sockets, Math.min(c.dimms, max)); c.dimms -= c.dimms % c.sockets;
  c.drives = Math.min(c.drives, ch.bays);
}
function rerender(focusSec) { fixCounts(); const y = scrollY; render(); scrollTo(0, y); if (focusSec) $(`#cx-${focusSec} .cx-hero`)?.classList.add('swap'); }
document.addEventListener('click', e => {
  const sr = e.target.closest('[data-srail],[data-sound]');
  if (sr?.matches('[data-srail]')) { sstep = sr.dataset.srail; tick(); return rerender(); }
  if (sr?.matches('[data-sound]')) { sfx.muted = !sfx.muted; if (!sfx.muted) tick(); return rerender(); }
  const el = e.target.closest('[data-k],[data-q],[data-preset],[data-copy],[data-nav]'); if (!el) return;
  if (el.matches('[data-nav]')) { e.preventDefault(); $(`#cx-${el.dataset.nav}`)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); return; }
  if (el.matches('[data-k]')) { const k = el.dataset.k; if (c[k] !== el.dataset.v) equip(k === 'chassis' ? 0 : k === 'gpu' ? .1 : k === 'dimm' ? .85 : .5); c[k] = el.dataset.v; if (k === 'gpu' && c.gpu !== 'none' && !c.gpus) c.gpus = 1; if (k === 'drive' && c.drive !== 'none' && !c.drives) c.drives = 1; return rerender(el.closest('[data-sec]')?.dataset.sec); }
  if (el.matches('[data-q]')) { tick(); const k = el.dataset.q; c[k] = Math.max(+el.dataset.lo, Math.min(+el.dataset.hi, c[k] + +el.dataset.d)); return rerender(); }
  if (el.matches('[data-preset]')) { c = { ...PRESETS[el.dataset.preset][1] }; toast(t('srv.loaded', 'Loaded: {n}', { n: PRESETS[el.dataset.preset][0] })); return rerender(); }
  if (el.matches('[data-copy]')) { const s = summary(); (navigator.clipboard?.writeText(s) || Promise.reject()).then(() => toast(t('cfg.copied', 'Copied.')), () => showOut(s)); }
});
document.addEventListener('keydown', e => { const el = e.target.closest?.('.cx-opt'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); } });
function showOut(text, mail) {
  $('[data-quote-out]').innerHTML = `<div class="srv-out"><p>${mail ? t('srv.ready2', 'Your request is ready. Send it to {e} or copy it:', { e: esc(BRAND.email) }) : ''}</p><textarea readonly rows="10">${esc(text)}</textarea>
    ${mail ? `<p class="muted small">${t('srv.mailNote', 'E-mail address:')} <b>${esc(BRAND.email)}</b></p><a class="btn btn-ghost btn-sm" href="mailto:${esc(BRAND.email)}?subject=${encodeURIComponent('GPU server quote')}&body=${encodeURIComponent(text)}">${t('srv.mail', 'Open in my e-mail app')}</a>` : ''}</div>`;
}
document.addEventListener('submit', e => {
  if (!e.target.matches('[data-quote]')) return; e.preventDefault();
  const f = new FormData(e.target), name = (f.get('name') || '').trim(), email = (f.get('email') || '').trim();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast(t('srv.need', 'Add your name and a valid e-mail address.')); return; }
  showOut(`${summary()}\n\nFrom: ${name}${f.get('company') ? ` (${f.get('company')})` : ''} <${email}>\nServers: ${f.get('qty') || 1}\nNotes: ${f.get('notes') || '—'}`, true);
});
document.addEventListener('market:change', render);
fixCounts(); render();
