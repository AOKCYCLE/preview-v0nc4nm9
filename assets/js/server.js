// GPU server configurator — the same builder as the PC configurator (configurator.js / configurator.css), the HYPERPC
// way (owner, 2026-11-30: "take the same way to the server … make it like an open chassis"): the parts menu on the left,
// the part sections in the middle, the build card on the right with the live 3D server, lid off (server3d.js), where
// every part you choose drops into its place. Below: the quote form. The Buy is the shop's warm-white primary with the
// lime light on its edge, and it follows the customer down the page.
import { initPage, kycChip, $, $$, t, tr, esc, money, taxNote, market, mediaHTML, hydrateMedia, refreshPrices, toast, ICON, reduceMotion, animateNumber, complianceHTML } from './ui.js?v=568f46d1bb';
import { shelfNet } from './pricing.js?v=568f46d1bb';
import { CHASSIS, CPUS, DIMMS, GPUS, DRIVES, NICS, SUPPORT, OS, licCores, DEFAULT, PRESETS, find, check, price, AKR_MODELS, AKR_FAMILIES, maxGpus } from './server-parts.js?v=568f46d1bb';
import { BRAND } from './config.js?v=568f46d1bb';
import { sfx, equip, tick } from './sfx.js?v=568f46d1bb';

// a server's total is a shelf price like every price in the shop: it ends in 99 in the visitor's currency (pricing.js)
const shelf = v => (v == null ? null : shelfNet(v, market(), 'servers'));
// a part sold by quotation has no price: the server is "Price on request" (owner's rules, 2026-11-29)
const ONREQ = () => t('price.quote', 'Price on request');
const onReq = x => (x.price == null ? `<span class="srv-onreq">${t('srv.onReq', 'On request')}</span>` : null);

initPage();
const q = new URLSearchParams(location.search);
const KEYS = Object.keys(DEFAULT);
let c = { ...DEFAULT };
for (const k of KEYS) if (q.has(k)) c[k] = ['sockets', 'dimms', 'gpus', 'drives'].includes(k) ? +q.get(k) : q.get(k);
let presetId = PRESETS[q.get('preset')] ? q.get('preset') : null;   // the starting build shown as chosen
if (presetId) c = { ...DEFAULT, ...PRESETS[presetId][1] };

const svg = (d, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  chassis: '<rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="14" width="18" height="6" rx="1"/><path d="M6 7h.01M6 17h.01M10 7h8M10 17h8"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  mem: '<rect x="3" y="8" width="18" height="7" rx="1"/><path d="M6 15v2M10 15v2M14 15v2M18 15v2"/>',
  gpu: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/>',
  storage: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8 7h8M8 11h8M12 17h.01"/>',
  nic: '<path d="M4 12h16M12 4v16"/><circle cx="12" cy="12" r="8"/>',
  support: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  os: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 21h8M12 17v4M7 9l2 2-2 2M11 13h4"/>',
};
// the picture beside each part list (procedural renders from pc3d.js)
const MEDIA = {
  chassis: () => ({ kind: 'server', u: find(CHASSIS, c.chassis).u >= 4 ? 4 : 2, unbranded: false }),
  cpu: () => ({ kind: 'cpu', unbranded: true }), mem: () => ({ kind: 'ram', sticks: 4, unbranded: true }),
  gpu: () => (c.gpu === 'none' ? null : { kind: 'gpu', length: 2.7, slots: find(GPUS, c.gpu).units === 1 ? 1 : 2, unbranded: true, accent: 'ivory' }),
  storage: () => (c.drive === 'none' ? null : { kind: 'ssd', unbranded: true }), nic: () => null, support: () => null, os: () => null,
};
const SECTIONS = [
  ['chassis', t('srv.s1', 'Chassis'), 'chassis', CHASSIS, x => `${x.form} · ${x.sockets} socket${x.sockets > 1 ? 's' : ''} · ${x.gpuUnits / 2} dual-width GPUs · ${x.bays} NVMe bays · ${x.psu.label || `${x.psu.count} PSUs`}`],
  ['cpu', t('srv.s2', 'Processors'), 'cpu', null, x => `${x.cores} cores · ${x.tdp} W · ${x.channels}-channel DDR5-${x.mem} · ${x.platform}`],
  ['mem', t('srv.s3', 'Memory'), 'dimm', DIMMS, x => `${x.gb} GB per module · ${x.kind === 'udimm' ? 'DDR5 UDIMM' : 'ECC registered'}`],
  ['gpu', t('srv.s4', 'GPUs'), 'gpu', GPUS, x => (x.id === 'none' ? t('srv.cpuOnly', 'CPU-only server') : `${x.vram} GB · ${x.watt} W · ${x.units >= 16 ? 'baseboard' : x.units === 2 ? 'dual-width' : 'single-slot'}`)],
  ['storage', t('srv.s5', 'Storage'), 'drive', DRIVES, x => (x.tb ? `${x.tb} TB each · U.2 NVMe` : t('srv.noData', 'Boot drives only'))],
  ['nic', t('srv.s6', 'Networking'), 'nic', NICS, () => ''],
  ['support', t('srv.s7', 'Support'), 'support', SUPPORT, () => ''],
  ['os', tr('Operating system', 'نظام التشغيل'), 'os', OS, x => (x.per16 ? `${tr(x.note[0], x.note[1])} · ${licCores(c)} ${tr('cores', 'نواة')}` : tr(x.note[0], x.note[1]))],
];
const INFO = { chassis: 'The chassis sets the form factor, sockets, GPU slots, drive bays and the redundant power budget.',
  cpu: 'AMD EPYC, Threadripper or Intel Xeon — cores for data prep, virtualisation and feeding the GPUs.', mem: 'Memory filled evenly across every channel of every processor.',
  gpu: 'Data-centre GPUs for training, inference, rendering and VDI.', storage: 'NVMe drives in the front bays for datasets, checkpoints and scratch.',
  nic: 'Networking for clusters and storage — up to 400 Gb/s.', support: 'On-site support, spares and response time.',
  os: 'Installed and tested with the GPU drivers before the server ships. Windows Server is licensed for every processor core.' };
const QTY = { cpu: ['sockets', () => [1, find(CHASSIS, c.chassis).sockets], 1, t('srv.cpus', 'CPUs')], mem: ['dimms', () => [c.sockets, find(CHASSIS, c.chassis).slots || find(CPUS, c.cpu).channels * c.sockets], () => c.sockets, 'DIMMs'],
  gpu: ['gpus', () => [1, maxGpus(find(CHASSIS, c.chassis), find(GPUS, c.gpu))], 1, 'GPUs'], storage: ['drives', () => [1, find(CHASSIS, c.chassis).bays], 1, t('srv.drives', 'drives')] };
const FIELD_SEC = Object.fromEntries(SECTIONS.map(s => [s[2], s[0]]));
const QTY_SEC = { sockets: 'cpu', dimms: 'mem', gpus: 'gpu', drives: 'storage' };

// ── Part sections (centre) ──────────────────────────────────────────────────
function listFor(key) { const ch = find(CHASSIS, c.chassis); return key === 'cpu' ? CPUS.filter(x => ch.platforms.includes(x.platform)) : SECTIONS.find(s => s[0] === key)[3]; }
function deltaHTML(x, cur) {
  const d = (x.price ?? 0) - (cur?.price || 0);
  return onReq(x) || (cur?.price == null && x.price ? '' : x.price || cur?.price ? `${d >= 0 ? '+' : '−'} <span data-price="${Math.abs(d)}">${money(Math.abs(d))}</span>` : t('cfg.included', 'Included'));
}
function rowHTML(field, x, spec, cur) {
  const on = c[field] === x.id;
  return `<div class="cx-opt${on ? ' on' : ''}" role="radio" aria-checked="${on}" tabindex="0" data-k="${field}" data-v="${esc(x.id)}">
    <span class="cx-radio" aria-hidden="true"></span><span class="cx-opt-main"><b>${esc(x.name)}</b><small>${esc(spec(x))}</small></span><span></span>
    <span class="cx-delta">${on ? `<span class="cx-sel">${t('cfg.selected', 'Selected')}</span>` : deltaHTML(x, cur)}</span></div>`;
}
function qtyHTML(sec) {
  const qd = QTY[sec]; if (!qd) return '';
  const [k, lim, step, unit] = qd, [lo, hi] = lim(), st = typeof step === 'function' ? step() : step;
  if ((k === 'gpus' && (c.gpu === 'none' || find(GPUS, c.gpu).units >= 16)) || (k === 'drives' && c.drive === 'none') || (k === 'sockets' && hi === 1)) return '';
  return `<div class="srv-qty"><span>${t('srv.qty', 'Quantity')}</span><button data-q="${k}" data-d="-${st}" data-lo="${lo}" data-hi="${hi}" aria-label="−" ${c[k] <= lo ? 'disabled' : ''}>−</button><b>${c[k]}</b><button data-q="${k}" data-d="${st}" data-lo="${lo}" data-hi="${hi}" aria-label="+" ${c[k] >= hi ? 'disabled' : ''}>+</button><small>${unit} · ${lo}–${hi}</small></div>`;
}
function sectionHTML([sec, title, field, , spec], r) {
  const list = listFor(sec), cur = list.find(x => x.id === c[field]), m = MEDIA[sec]();
  const bad = r.errors.some(e => e.k === sec) ? 'bad' : r.warnings.some(w => w.k === sec) ? 'warn' : '';
  return `<section class="cx-sec in ${bad}" id="cx-${sec}" data-sec="${sec}"><header class="cx-sec-h"><span class="cx-sec-ic">${svg(IC[sec], 30)}</span><h2>${title}</h2></header>
    <p class="cx-sec-info">${esc(INFO[sec] || '')}</p>
    <div class="cx-panel"><div class="cx-body"><div class="cx-hero" data-hero="${sec}">${m ? `<div class="cx-hero-media">${mediaHTML(m, { size: 420, alt: cur?.name || title })}</div>` : `<div class="cx-hero-media cx-hero-ic">${svg(IC[sec], 90)}</div>`}
      <p class="cx-hero-name">${esc(cur?.name || '')}</p><p class="cx-hero-spec">${esc(cur ? spec(cur) : '')}</p></div>
      <div><div class="cx-opts list" role="radiogroup" aria-label="${esc(title)}">${list.map(x => rowHTML(field, x, spec, cur)).join('')}</div>${qtyHTML(sec)}</div></div></div></section>`;
}

// ── Parts menu (left) ───────────────────────────────────────────────────────
let current = 'chassis';
function renderNav(r) {
  const bad = new Set(r.errors.map(e => e.k)), warn = new Set(r.warnings.map(w => w.k));
  $('[data-cx-nav]').innerHTML = `<div class="cx-progress"><span class="cx-ring" style="--p:${(SECTIONS.length - bad.size) / SECTIONS.length}"><b>${SECTIONS.length - bad.size}</b><small>/${SECTIONS.length}</small></span>
      <span><b>${r.errors.length ? t('cx.fix', 'Needs attention') : t('srv.ready', 'Ready to quote')}</b><small>${r.cores} ${t('srv.cores', 'CPU cores')} · ${r.memGB} GB</small></span></div>
    <div class="cx-group"><span class="cx-group-h">${svg('<path d="M6 4l12 8-12 8z"/>', 14)}${t('srv.hardware', 'Server')}</span><ul>${SECTIONS.map(([k, ttl]) =>
      `<li><a href="#cx-${k}" data-nav="${k}" class="${k === current ? 'on' : ''} ${bad.has(k) ? 'bad' : warn.has(k) ? 'warn' : ''}">${svg(IC[k], 18)}<span>${ttl}</span><i></i></a></li>`).join('')}</ul></div>`;
}

// ── "Start from": the AK R range by family, in the build card (the same picker as the PC builder) ──
let startOpen = false;
const presetGpu = v => (v.gpu === 'hgx-b300' ? 'HGX B300 NVL8' : v.gpu === 'none' ? t('srv.cpuOnly', 'CPU-only server') : `${v.gpus} × ${find(GPUS, v.gpu).name.replace(/^NVIDIA\s+(GeForce\s+)?/, '').replace(/\s+\d+\s?GB.*$/, '')}`);
function renderStart() {
  const box = $('[data-start]'); if (!box) return;
  const cur = AKR_MODELS.find(m => m.id === presetId), fam = cur && AKR_FAMILIES[cur.family];
  const rack = svg(IC.chassis, 18);
  box.innerHTML = `<button type="button" class="cx-start-btn" data-start-toggle aria-expanded="${startOpen}" aria-controls="cx-start-pop">
      <span class="cx-start-ic">${rack}</span><span class="cx-start-t"><small>${t('cfg.start', 'Start from')}</small><b>${esc(cur?.name || PRESETS[presetId]?.[0] || t('srv.own', 'Your own configuration'))}</b></span>
      <span class="cx-start-n">${esc(fam?.name || '')}</span>${svg('<path d="M6 9l6 6 6-6"/>', 18)}</button>
    <div class="cx-start-pop" id="cx-start-pop" role="listbox" aria-label="${t('cfg.start', 'Start from')}" ${startOpen ? '' : 'hidden'}>
      ${Object.entries(AKR_FAMILIES).map(([fk, f]) => { const list = AKR_MODELS.filter(m => m.family === fk); return list.length ? `<div class="cx-start-g"><p class="cx-start-gh">${rack}<b>${esc(f.name)}</b></p>
        ${list.map(m => { const tot = price(m.cfg).total; return `<button type="button" role="option" class="cx-start-o" aria-selected="${m.id === presetId}" data-start-pick="${m.id}"><span><b>${esc(m.name)}</b><small>${esc(presetGpu(m.cfg))}</small></span>
          <em>${tot == null ? esc(t('srv.onReq', 'On request')) : `<span data-price="${shelf(tot)}">${money(shelf(tot))}</span>`}</em></button>`; }).join('')}</div>` : ''; }).join('')}
    </div>`;
  refreshPrices(box);
}

// ── The build card (right) ──────────────────────────────────────────────────
let last = null;
const BURNIN = () => `<div class="burnin"><span class="burnin-ic">${svg('<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/>', 20)}</span><div><b>${t('bi.srvTitle', 'Assembly, burn-in & deployment')}</b><p>${t('bi.srvText', 'Built and burn-in tested in our atelier, then installed in your rack by our engineers.')}</p><ol><li>${t('bi.s1', 'Rack assembly & cable management')}</li><li>${t('bi.s2', 'Firmware, BMC & driver stack')}</li><li>${t('bi.s3', '48-hour GPU & memory burn-in')}</li><li>${t('bi.s4', 'On-site installation & handover')}</li></ol></div></div>`;
function renderSummary(r, p, ch) {
  $$('[data-srv-name]').forEach(el => (el.textContent = ch.name));
  $('[data-srv-eyebrow]').innerHTML = `${esc(t('srv.eyebrow', 'AK R · GPU servers'))} ${kycChip()}`;
  $$('[data-srv-yours]').forEach(el => (el.textContent = t('srv.yours', 'Your server')));
  $$('[data-srv-est]').forEach(el => (el.textContent = t('srv.est', 'Estimated total')));
  $('[data-srv-conf]').textContent = t('cfg.configuration', 'Configuration');
  $('[data-srv-360]').textContent = `${ch.form} · ${t('srv.open', 'open chassis')} · ${t('srv.drag', 'drag to rotate')}`;
  $('[data-kpis]').innerHTML = [[r.cores, t('srv.cores', 'CPU cores')], [`${r.memGB} GB`, t('srv.mem', 'memory')], [c.gpu === 'none' ? '—' : find(GPUS, c.gpu).units >= 16 ? '8×' : `${c.gpus}×`, t('srv.gpus', 'GPUs')],
    [`${r.vram} GB`, t('srv.vram', 'GPU memory')], [`${r.tb} TB`, 'NVMe'], [`${r.load} W`, t('srv.load', 'est. load')]].map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
  $('[data-power]').innerHTML = `<div class="power"><div style="display:flex;justify-content:space-between;gap:12px;font-size:13px"><span>${t('srv.power', 'Power')}: <b>${r.load} W</b></span><span>${t('srv.budget', 'Redundant budget')}: <b>${r.redundant} W</b></span></div>
    <div class="power-bar" style="--p:${Math.min(1, r.load / r.redundant)};--r:.85"><i></i><b></b></div></div>`;
  $('[data-issues]').innerHTML = r.errors.length || r.warnings.length ? `<div class="issues">${[...r.errors.map(e => ['err', e]), ...r.warnings.map(w => ['warn', w])].map(([k, e]) => `<div class="issue ${k === 'warn' ? 'warn' : ''}"><strong>${k === 'warn' ? '◆' : '✕'} ${esc(SECTIONS.find(s => s[0] === e.k)?.[1] || '')}</strong><span>${esc(e.msg)}</span></div>`).join('')}</div>`
    : `<div class="compat-ok">${ICON.check}<span>${t('srv.ok', 'Compatible and within the power budget.')}</span></div>`;
  $('[data-lines]').innerHTML = p.lines.map(([n, qn, pr, incl]) => `<dt>${qn > 1 ? `${qn} × ` : ''}${esc(n)}</dt>${pr == null ? `<dd>${t('srv.onReq', 'On request')}</dd>` : incl ? `<dd>${esc(tr('Included', 'مشمول'))}</dd>` : `<dd data-price="${qn * pr}">${money(qn * pr)}</dd>`}`).join('');
  $('[data-srv-note]').textContent = `${taxNote()} · ${t('srv.estNote', 'confirmed in your quote')}`;
  const bi = $('[data-burnin]'); if (!bi.firstChild) bi.innerHTML = BURNIN();
  $('[data-srv-tools]').innerHTML = `<button type="button" data-copy>${svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', 20)}<span>${t('srv.copyShort', 'Copy')}</span></button>
    <button type="button" data-link>${svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 20)}<span>${t('srv.link', 'Link')}</span></button>
    <button type="button" data-reset>${svg('<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/>', 20)}<span>${t('cfg.resetShort', 'Reset')}</span></button>
    <a href="mailto:${esc(BRAND.email)}?subject=${encodeURIComponent('GPU server quote')}&body=${encodeURIComponent(summary())}">${svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', 20)}<span>${t('srv.mailShort', 'E-mail')}</span></a>`;
  // the quote button: only its label changes, so the light on its edge stays (motion.js starBorder)
  const blocked = r.errors.length > 0;
  $$('.cx-buy').forEach(b => (blocked ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled')));
  $$('.cx-buy .cx-buy-t').forEach(s => { s.innerHTML = blocked ? esc(t('srv.fix', 'Resolve the issues first')) : `${svg('<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>', 18)}<span>${esc(t('srv.getQuote', 'Get my quote'))}</span>`; });
  const snd = $('[data-sound]'); snd.innerHTML = svg(sfx.muted ? '<path d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6"/>' : '<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', 20); snd.setAttribute('aria-pressed', String(!sfx.muted));
  for (const tot of [$('[data-srv-total]'), $('[data-bar-total]')]) {
    if (p.total == null) { tot.textContent = ONREQ(); continue; }
    const v = shelf(p.total); tot.textContent = money(last ?? v); if (last != null) tot.dataset.val = last; animateNumber(tot, v, x => money(x));
  }
  last = p.total == null ? null : shelf(p.total);
  document.title = `${ch.name} — ${t('srv.cfgTitle', 'GPU server configurator')} — ${BRAND.name}`;
}

// ── The quote form (below the builder) ─────────────────────────────────────
function renderQuote(r) {
  $('[data-quote-sec]').innerHTML = `<div><p class="eyebrow">${t('srv.q', 'Configure & quote')}</p><h2 class="h-2 ink">${t('srv.qTitle', 'Get a quote within one business day.')}</h2>
      <p class="muted">${t('srv.qText', 'Send this configuration to our engineers. They confirm availability, lead time and the final price.')}</p>${complianceHTML(t('cf.n.srv', 'Before we ship.'))}</div>
    <form class="srv-form" data-quote novalidate>
      <label>${t('srv.fName', 'Name')}<input id="q-name" name="name" required autocomplete="name"></label>
      <label>${t('srv.fCompany', 'Company')}<input id="q-company" name="company" autocomplete="organization"></label>
      <label>${t('srv.fEmail', 'Work e-mail')}<input id="q-email" name="email" type="email" required autocomplete="email"></label>
      <label>${t('srv.fQty', 'Number of servers')}<input id="q-qty" name="qty" type="number" min="1" value="1"></label>
      <label class="wide">${t('srv.fNotes', 'Workload and notes')}<textarea id="q-notes" name="notes" rows="3" placeholder="${t('srv.fNotesPh', 'e.g. fine-tuning 70B models, 24/7 inference, rack power limits')}"></textarea></label>
      <div class="wide srv-form-actions"><button class="btn btn-gold" data-quote-go ${r.errors.length ? 'disabled' : ''}>${r.errors.length ? t('srv.fix', 'Resolve the issues first') : t('srv.send', 'Prepare my quote request')}</button>
        <button type="button" class="btn btn-ghost" data-copy>${t('srv.copy', 'Copy configuration')}</button></div>
      <div class="wide" data-quote-out></div></form>`;
}

// ── The live 3D server in the build card (server3d.js) ──────────────────────
const gpuLabel = g => (g.units >= 16 ? g.name.replace(/^NVIDIA\s+/, '').replace(/\s*\(.*$/, '').replace(/\s+NVL\d*$/, '') : g.name.replace(/^NVIDIA\s+/, '').replace(/^GeForce\s+/, '').replace(/\s+Blackwell.*$/, '').replace(/\s+\d+\s?GB.*$/, '').trim());
const cpuLabel = x => x.name.replace(/^(AMD|Intel)\s+/, '').replace(/\s*\(.*$/, '');
function spec3D() {
  const ch = find(CHASSIS, c.chassis), cpu = find(CPUS, c.cpu), g = find(GPUS, c.gpu), nic = find(NICS, c.nic);
  return {
    u: /tower/i.test(ch.form) ? 5 : ch.u || 4, bays: ch.bays, drives: c.drive === 'none' ? 0 : c.drives,
    sockets: c.sockets, boardSockets: ch.sockets, slotsPer: ch.slots ? ch.slots / ch.sockets : cpu.channels, dimms: c.dimms,
    gpu: { kind: g.id === 'hgx-b300' || g.units >= 16 ? 'hgx' : /GeForce|Workstation/i.test(g.name) ? 'consumer' : 'pcie', units: g.units, label: gpuLabel(g) },
    gpus: g.id === 'none' ? 0 : c.gpus, psus: ch.psu.count, nic: c.nic === 'onboard' ? 'onboard' : /400/.test(nic?.name || '') ? '400' : '100',
    liquid: /liquid/i.test(`${ch.form} ${ch.id}`), cpuLabel: cpuLabel(cpu),
  };
}
let stage = null;
import('./server3d.js?v=568f46d1bb')
  .then(m => m.createServerStage($('#srv-canvas'), { spec: spec3D(), accent: 'ivory' }))
  .then(s => { stage = s; stage.setSpec(spec3D()); stage.focus(current === 'chassis' ? null : current); stage.install('chassis'); })
  .catch(err => console.warn('3D server unavailable', err));
document.addEventListener('visibilitychange', () => stage && (document.hidden ? stage.pause() : stage.resume()));

// ── Render ──────────────────────────────────────────────────────────────────
function render() {
  const r = check(c), p = price(c), ch = find(CHASSIS, c.chassis);
  $('[data-cx-main]').innerHTML = SECTIONS.map(s => sectionHTML(s, r)).join('');
  renderNav(r); renderSummary(r, p, ch); renderStart();
  const f = $('[data-quote]'), keep = f && Object.fromEntries(new FormData(f));
  renderQuote(r);
  if (keep) for (const [k, v] of Object.entries(keep)) { const el = $(`[data-quote] [name="${k}"]`); if (el) el.value = v; }
  hydrateMedia($('[data-cx-main]')); refreshPrices();
  history.replaceState(null, '', '?' + new URLSearchParams({ ...Object.fromEntries(KEYS.map(k => [k, c[k]])), ...(presetId ? { preset: presetId } : {}) }).toString());
  observeSections();
  stage?.setSpec(spec3D());
}
function fixCounts() {
  const ch = find(CHASSIS, c.chassis);
  if (!ch.platforms.includes(find(CPUS, c.cpu).platform)) c.cpu = CPUS.find(x => ch.platforms.includes(x.platform)).id;
  c.sockets = Math.min(c.sockets, ch.sockets);
  const max = ch.slots || find(CPUS, c.cpu).channels * c.sockets;
  c.dimms = Math.max(c.sockets, Math.min(c.dimms, max)); c.dimms -= c.dimms % c.sockets;
  if (c.gpu !== 'none') c.gpus = Math.max(1, Math.min(c.gpus, maxGpus(ch, find(GPUS, c.gpu))));
  if (c.drive !== 'none') c.drives = Math.max(1, Math.min(c.drives, ch.bays));
}
// a change keeps the page where it is; the part drops into its place on the 3D server and the hero picture swaps
function rerender(sec) {
  fixCounts(); const y = scrollY; render(); scrollTo(0, y);
  if (sec) { $(`#cx-${sec} .cx-hero`)?.classList.add('swap'); stage?.install(sec); stage?.focus(['chassis', 'support', 'os'].includes(sec) ? null : sec); }
}

// Scroll spy: the section crossing the middle of the screen is the one being configured — the menu marks it and the 3D
// server shows that part (a thin band in the middle works for sections of any height).
let spy;
function observeSections() {
  spy?.disconnect();
  spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    current = e.target.dataset.sec;
    $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === current));
    stage?.focus(['chassis', 'support', 'os'].includes(current) ? null : current);
  }), { threshold: 0, rootMargin: '-46% 0px -52% 0px' });
  $$('.cx-sec').forEach(s => spy.observe(s));
}

function summary() {
  const p = price(c), r = check(c);
  return [`${BRAND.name} — GPU server quote request`, '', ...p.lines.map(([n, qn, pr, incl]) => `${qn} × ${n} — ${pr == null ? 'price on request' : incl ? 'included' : `AED ${(qn * pr).toLocaleString('en')}`}`), '',
    `Totals: ${r.cores} cores · ${r.memGB} GB RAM · ${r.vram} GB VRAM · ${r.tb} TB NVMe · ~${r.load} W`, p.total == null ? 'Estimate: price on request' : `Estimate: AED ${p.total.toLocaleString('en')} excl. VAT (to be confirmed)`, '', `Link: ${location.href}`].join('\n');
}
function showOut(text, mail) {
  $('[data-quote-out]').innerHTML = `<div class="srv-out"><p>${mail ? t('srv.ready2', 'Your request is ready. Send it to {e} or copy it:', { e: esc(BRAND.email) }) : ''}</p><textarea readonly rows="10">${esc(text)}</textarea>
    ${mail ? `<p class="muted small">${t('srv.mailNote', 'E-mail address:')} <b>${esc(BRAND.email)}</b></p><a class="btn btn-ghost btn-sm" href="mailto:${esc(BRAND.email)}?subject=${encodeURIComponent('GPU server quote')}&body=${encodeURIComponent(text)}">${t('srv.mail', 'Open in my e-mail app')}</a>` : ''}</div>`;
}
const copy = (text, ok) => (navigator.clipboard?.writeText(text) || Promise.reject()).then(() => toast(ok), () => { showOut(text); $('#srv-quote')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); });

// ── Events ──────────────────────────────────────────────────────────────────
const PITCH = { chassis: 0, cpu: .55, mem: .85, gpu: .1, storage: .7, nic: .4, support: .3, os: .3 };
function pickPreset(id) {
  startOpen = false; if (!PRESETS[id]) return;
  presetId = id; c = { ...DEFAULT, ...PRESETS[id][1] }; fixCounts(); render();
  const order = ['chassis', 'cpu', 'mem', 'gpu', 'storage', 'nic'];   // the new server comes together on the model
  stage?.install(order, { gap: .22 }); order.forEach((k, i) => equip(PITCH[k], i * .22));
  toast(t('srv.loaded', 'Loaded: {n}', { n: PRESETS[id][0] }));
}
document.addEventListener('click', e => {
  const sp = e.target.closest('[data-start-toggle],[data-start-pick]');
  if (sp?.matches('[data-start-toggle]')) { startOpen = !startOpen; tick(); renderStart(); if (startOpen) $('.cx-start-o[aria-selected="true"]')?.focus({ preventScroll: true }); return; }
  if (sp) return pickPreset(sp.dataset.startPick);
  if (startOpen && !e.target.closest('[data-start]')) { startOpen = false; renderStart(); }
  const el = e.target.closest('[data-k],[data-q],[data-copy],[data-link],[data-reset],[data-nav],[data-sound],.cx-buy'); if (!el) return;
  if (el.matches('.cx-buy')) { if (el.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; } e.preventDefault(); $('#srv-quote')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); setTimeout(() => $('#q-name')?.focus({ preventScroll: true }), reduceMotion ? 0 : 600); return; }
  if (el.matches('[data-sound]')) { sfx.muted = !sfx.muted; if (!sfx.muted) tick(); return renderSummary(check(c), price(c), find(CHASSIS, c.chassis)); }
  if (el.matches('[data-nav]')) { e.preventDefault(); $(`#cx-${el.dataset.nav}`)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); return; }
  if (el.matches('[data-k]')) {
    const k = el.dataset.k, sec = FIELD_SEC[k], changed = c[k] !== el.dataset.v;
    c[k] = el.dataset.v; presetId = changed ? null : presetId;
    if (k === 'gpu' && c.gpu !== 'none' && !c.gpus) c.gpus = 1; if (k === 'drive' && c.drive !== 'none' && !c.drives) c.drives = 1;
    if (changed) equip(PITCH[sec] ?? .5);
    return rerender(changed ? sec : null);
  }
  if (el.matches('[data-q]')) { tick(); const k = el.dataset.q; const was = c[k]; c[k] = Math.max(+el.dataset.lo, Math.min(+el.dataset.hi, c[k] + +el.dataset.d)); if (c[k] !== was) presetId = null; return rerender(c[k] !== was ? QTY_SEC[k] : null); }
  if (el.matches('[data-reset]')) { c = { ...DEFAULT }; presetId = null; fixCounts(); render(); stage?.install(['chassis', 'cpu', 'mem', 'gpu', 'storage'], { gap: .2 }); return toast(t('srv.resetDone', 'Back to the recommended server.')); }
  if (el.matches('[data-link]')) return copy(location.href, t('cfg.copied', 'Share link copied.'));
  if (el.matches('[data-copy]')) return copy(summary(), t('cfg.copied', 'Copied.'));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && startOpen) { startOpen = false; renderStart(); $('[data-start-toggle]')?.focus(); return; }
  const el = e.target.closest?.('.cx-opt'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); }
});
document.addEventListener('submit', e => {
  if (!e.target.matches('[data-quote]')) return; e.preventDefault();
  const f = new FormData(e.target), name = (f.get('name') || '').trim(), email = (f.get('email') || '').trim();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast(t('srv.need', 'Add your name and a valid e-mail address.')); return; }
  showOut(`${summary()}\n\nFrom: ${name}${f.get('company') ? ` (${f.get('company')})` : ''} <${email}>\nServers: ${f.get('qty') || 1}\nNotes: ${f.get('notes') || '—'}`, true);
});
document.addEventListener('market:change', render);

// The quote button follows the customer: once the build card's own button is out of view, a slim bar with the server's
// name, its estimate and the same button slides up at the bottom of the screen (every screen size).
function followBuy() {
  const main = $('[data-buy-main]'), bar = $('[data-cfg-bar]'); if (!main || !bar) return;
  const buy = $('.cfg-bar-buy', bar), quote = $('#srv-quote');
  let mainOut = false, atQuote = false;
  const sync = () => { const on = mainOut && !atQuote; bar.classList.toggle('show', on); bar.setAttribute('aria-hidden', String(!on)); buy.tabIndex = on ? 0 : -1; document.body.classList.toggle('cfg-bar-on', on); };
  new IntersectionObserver(([e]) => { mainOut = !e.isIntersecting && e.boundingClientRect.width > 0; sync(); }, { threshold: 0 }).observe(main);
  if (quote) new IntersectionObserver(([e]) => { atQuote = e.isIntersecting; sync(); }, { threshold: .15 }).observe(quote);   // the form is on screen: no need
}
// the button in the website's colours, with the lime light that travels the home page's "Configure your PC" button
import('./motion.js?v=568f46d1bb').then(m => $$('.cx-buy').forEach(b => m.starBorder(b, { color: '#B7F34A', trailColor: '#F2F0EA', duration: 5.5, thickness: 1.4, trailLength: .34, glow: .7, outset: 3 }))).catch(() => {});

fixCounts(); render(); followBuy();
