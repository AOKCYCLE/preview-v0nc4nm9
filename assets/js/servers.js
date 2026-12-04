// GILTRO AK R servers — landing page. Owner, 2026-11-29: "workstations.html this one is good, i want the servers Look Like
// work stations": the workstations layout (workstations.css, ws-*) — a stage of every line, a sticky line bar, one section
// per line with its cards, compare, and how we deliver. The line comes from tools/catalog/ak_servers.py
// (ak-servers-data.js): each AK R model is a server-configurator build with the shop's price; the makers' HGX and Vera
// Rubin systems are ordered by quotation after KYC (kyc.js), 10–12 weeks — the two Vera Rubin systems show the owner's
// price and a 6-month lead time. A maker's own system keeps the maker's name. Every server says "KYC applicable".
import { initPage, $, $$, esc, money, taxNote, refreshPrices, mediaHTML, hydrateMedia, PRODUCTS, byId, ICON, reduceMotion, kycChip } from './ui.js?v=58a73bcc83';
import { tr } from './i18n.js?v=58a73bcc83';
import { inCmp } from './compare.js?v=58a73bcc83';   // ui.js handles every [data-cmp] button (toggle, toast, header count)
import { AKR_MODELS, AKR_FAMILIES, AKR_SYSTEMS, AKR_LEAD, CHASSIS, CPUS, DIMMS, GPUS, DRIVES, find, check } from './server-parts.js?v=58a73bcc83';
import { kycRaHTML, kycGate, kycOnEnter, kycConfirmed } from './kyc.js?v=58a73bcc83';
import { serverFacts, serverMatches, SERVER_FILTERS, formLabel, socketsLabel } from './server-facts.js?v=58a73bcc83';   // shared with the Servers menu

initPage();
const root = $('[data-srvp]');
const L = (en, ar) => esc(tr(en, ar));
const model = id => byId(id) || PRODUCTS.find(p => p.id === id);
const items = f => [
  ...AKR_MODELS.filter(m => m.family === f).map(m => ({ m, p: model(m.id) })),
  ...AKR_SYSTEMS.filter(s => s.family === f).map(s => ({ s, p: model(s.id) })),
].filter(x => x.p);
const FAMS = Object.keys(AKR_FAMILIES).filter(f => items(f).length);
const gb = v => (v >= 1024 ? `${+(v / 1024).toFixed(2)} TB` : `${v} GB`);
const n = (k, v) => (k > 1 ? `${k} × ${v}` : v);
const parts = m => { const c = m.cfg; return { c, ch: find(CHASSIS, c.chassis), cpu: find(CPUS, c.cpu), dimm: find(DIMMS, c.dimm), gpu: find(GPUS, c.gpu), drive: find(DRIVES, c.drive), r: check(c) }; };
const gpuTxt = ({ c, gpu }) => (gpu.id === 'hgx-b300' ? 'HGX B300 NVL8' : n(c.gpus, gpu.name.replace(/^NVIDIA (GeForce )?/, '').replace(/ Blackwell Workstation Edition| Blackwell Server Edition/, '').replace(/ \d+ GB.*$/, '')));
const cpuTxt = ({ c, cpu }) => n(c.sockets, cpu.name.replace(/^(AMD|Intel) /, ''));
const leadOf = p => (Array.isArray(p.lead) ? p.lead : AKR_LEAD);
const leadTxt = p => tr(`Estimated lead time: ${leadOf(p)[0]}.`, `مدة التوريد المتوقعة: ${leadOf(p)[1]}.`);
const quoted = x => !!(x.s || x.m?.lead);   // ordered by quotation after KYC
const href = { cfg: id => `server.html?preset=${encodeURIComponent(id)}`, pdp: id => `product.html?id=${encodeURIComponent(id)}`,
  quote: p => `compliance.html?product=${encodeURIComponent(p.name)}` };
const media = (p, size = 640) => mediaHTML(p.photo || p.media || { kind: 'server', u: 4 }, { size, alt: p.name });
const fromOf = f => { const v = items(f).map(x => x.p.price).filter(x => x != null); return v.length ? Math.min(...v) : null; };
const SVG = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  gpu: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/>',
  ram: '<rect x="3" y="8" width="18" height="7" rx="1"/><path d="M6 15v2M10 15v2M14 15v2M18 15v2"/>',
  ssd: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8 7h8M8 11h8M12 17h.01"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  net: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12 5 17M12 12l7 5"/>',
  fan: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7 2 0 2 3 0 5M14 12c4 0 7 1 7 4 0 2-3 2-5 0M12 14c0 4-1 7-4 7-2 0-2-3 0-5M10 12c-4 0-7-1-7-4 0-2 3-2 5 0"/>',
  rack: '<rect x="3" y="4" width="18" height="5" rx="1"/><rect x="3" y="10" width="18" height="5" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/><path d="M6 6.5h.01M6 12.5h.01M6 18h.01"/>',
  fire: '<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/>',
  doc: '<path d="M12 3 4 6v6c0 4.6 3.4 8.4 8 9 4.6-.6 8-4.4 8-9V6l-8-3Z"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
};

// ── facts per server: GPU, count, form ──────────────────────────────────────────────────────────────────────────
const facts = x => serverFacts(x.p) || { gpu: null, count: 0, form: 'Rack' };
const formTxt = v => (v === 'Rack' ? tr('Rack-scale', 'على مستوى الرف') : tr(`${v} rack`, `رف ${v}`));
const gpusTxt = k => (k === 0 ? tr('CPU only', 'معالجات فقط') : k === 1 ? tr('1 GPU', 'معالج رسومي واحد') : tr(`${k} GPUs`, `${k} معالجات رسومية`));

// ── hero: every line on one dark stage, as the workstations page does with its four AK cases ─────────────────────
const rep = f => { const xs = items(f); return (xs.find(x => x.p.photo) || xs[0]).p; };
const hero = () => `
  <section class="ws-hero" aria-labelledby="sv-h1">
    <div class="ws-hero-glow" aria-hidden="true"></div>
    <div class="container ws-hero-in">
      <p class="eyebrow">${L('GILTRO AK R servers', 'خوادم GILTRO AK R')}</p>
      <h1 id="sv-h1" class="ws-h1">${L('Compute for', 'قوة حوسبة')} <em class="gold-ink">${L('the server room.', 'لغرفة الخوادم.')}</em></h1>
      <p class="lead ws-lead">${L('From one GPU in 4U to NVIDIA HGX and Vera Rubin racks: configured, burn-in tested and deployed by our engineers, for end users with a real project.', 'من معالج رسومي واحد في 4U إلى أنظمة NVIDIA HGX ورفوف Vera Rubin: يهيّئها مهندسونا ويختبرونها ويركّبونها، للمستخدمين النهائيين أصحاب المشاريع الفعلية.')}</p>
      <div class="ws-cta">
        <a class="btn btn-gold" href="#sv-line">${L('Choose your server', 'اختر خادمك')}</a>
        <a class="btn btn-ghost" href="server.html">${L('Open the server configurator', 'افتح أداة تخصيص الخوادم')}</a>
      </div>
    </div>
    <div class="container ws-stage sv-stage8" role="list">
      ${FAMS.map(f => { const F = AKR_FAMILIES[f], p = rep(f), v = fromOf(f); return `
        <a class="ws-stage-item" role="listitem" href="#sv-${f}" style="--ac:var(--sv-${f})">
          <span class="ws-stage-img">${media(p, 700)}</span>
          <span class="ws-stage-name"><bdi>${esc(F.name)}</bdi></span>
          <span class="ws-stage-sub">${L(...F.kicker)}</span>
          <span class="ws-stage-from">${v == null ? L('Price on request', 'السعر عند الطلب') : `${L('from', 'ابتداءً من')} <b data-price="${v}">${money(v)}</b>`}</span>
        </a>`; }).join('')}
    </div>
    <div class="container sv-kyc-wrap">${kycRaHTML({ lead: true })}</div>
  </section>`;

const famNav = () => `
  <nav class="ws-famnav" aria-label="${L('Server lines', 'سلاسل الخوادم')}">
    <div class="container ws-famnav-in">
      ${FAMS.map(f => `<a href="#sv-${f}" data-famlink="sv-${f}"><bdi>${esc(AKR_FAMILIES[f].name)}</bdi></a>`).join('')}
      <a href="#sv-compare" data-famlink="sv-compare">${L('Compare', 'قارن')}</a>
    </div>
  </nav>`;

// ── a card: the workstations card, with a server's parts ─────────────────────────────────────────────────────────
const row = (ic, main, small) => `<li>${SVG(IC[ic])}<span><bdi>${esc(main)}</bdi>${small ? `<small><bdi>${esc(small)}</bdi></small>` : ''}</span></li>`;
const split = v => { const m = String(v).match(/^(.*?)\s*\((.*)\)\s*$/); return m ? [m[1], m[2]] : [String(v), '']; };
const SYS_ROWS = [['Graphics', 'gpu'], ['Processor', 'cpu'], ['Memory', 'ram'], ['Networking', 'net'], ['Scale-out', 'net'], ['Cooling', 'fan'], ['Power', 'bolt'], ['Form factor', 'rack']];
const keyParts = x => {
  if (x.s) return `<ul class="ws-parts">${SYS_ROWS.filter(([k]) => x.s.specs[k]).slice(0, 4).map(([k, ic]) => row(ic, ...split(x.s.specs[k]))).join('')}</ul>`;
  const y = parts(x.m);
  return `<ul class="ws-parts">
    ${row('gpu', gpuTxt(y), tr(`${gb(y.r.vram)} graphics memory`, `${gb(y.r.vram)} ذاكرة رسوميات`))}
    ${row('cpu', cpuTxt(y), tr(`${y.r.cores} cores`, `${y.r.cores} نواة`))}
    ${row('ram', `${gb(y.r.memGB)}${y.dimm.kind === 'udimm' ? ' DDR5' : ' DDR5 ECC'}`, n(y.c.dimms, y.dimm.name.replace(/^.*?(\d+\s*GB)/, '$1')))}
    ${row('ssd', `${n(y.c.drives, `${y.drive.tb} TB`)} NVMe`, tr('+ 2 × 960 GB boot, RAID 1', '+ 2 × 960 جيجا للإقلاع، RAID 1'))}
    ${row('bolt', y.ch.psu.label.replace(/ \(.*\)$/, ''), '')}
  </ul>`;
};
const buy = x => {
  const p = x.p, q = quoted(x);
  const price = p.price == null
    ? `<span class="ws-from"><b class="ws-price sv-quote">${L('Price on request', 'السعر عند الطلب')}</b><small>${esc(leadTxt(p))}</small></span>`
    : `<span class="ws-from"><b class="ws-price" data-price="${p.price}">${money(p.price)}</b><small data-tax-note>${esc(taxNote())}</small>${q ? `<small class="sv-lead">${esc(leadTxt(p))}</small>` : ''}</span>`;
  const btns = q
    ? `<a class="btn btn-gold" data-kyc-quote href="${esc(href.quote(p))}">${L('Request a quote', 'اطلب عرض سعر')}</a><a class="btn btn-ghost" href="${href.pdp(p.id)}">${L('Details', 'التفاصيل')}</a>`
    : `<a class="btn btn-gold" href="${href.cfg(p.id)}">${L('Configure', 'خصّص')}</a><a class="btn btn-ghost" href="${href.pdp(p.id)}">${L('Details', 'التفاصيل')}</a>`;
  return `<div class="ws-buy">${price}<span class="ws-btns">${btns}</span></div>`;
};
const card = (x, wide, again) => { const p = x.p, F = facts(x), purpose = x.s ? [x.s.en, x.s.ar] : [x.m.en, x.m.ar]; return `
  <article class="ws-card${wide ? ' is-wide' : ''}"${again ? '' : ` id="m-${esc(p.id)}"`} data-model="${esc(p.id)}">
    <a class="ws-card-img" href="${href.pdp(p.id)}" tabindex="-1" aria-hidden="true">${media(p, wide ? 900 : 640)}
      <span class="ws-card-tags"><b>${esc(gpusTxt(F.count))}</b><b>${esc(formTxt(F.form))}</b></span></a>
    <button class="card-cmp ws-cmp" type="button" data-cmp="${esc(p.id)}" aria-pressed="${inCmp(p.id)}" aria-label="${L('Compare', 'قارن')}: ${esc(p.name)}" title="${L('Add to compare', 'أضف إلى المقارنة')}">${ICON.chart}</button>
    <div class="ws-card-body">
      <p class="sv-tierrow"><span class="ws-tier"><bdi>${esc(x.s ? x.s.kicker.split(' · ')[0] : `${F.form} ${tr('rack', 'رف')}`)}</bdi></span>${kycChip()}</p>
      <h3 class="ws-name"><a href="${href.pdp(p.id)}"><bdi>${esc(p.name)}</bdi></a></h3>
      <p class="ws-purpose">${L(...purpose)}</p>
      ${keyParts(x)}
      ${buy(x)}
    </div>
  </article>`; };

const highlights = f => {
  const xs = items(f), F = xs.map(facts);
  const forms = [...new Set(F.map(x => x.form))].map(formTxt).join(' · ');
  const gpus = [...new Set(F.map(x => x.gpu).filter(Boolean))].join(' · ') || tr('NVIDIA Vera CPUs', 'معالجات NVIDIA Vera');
  const max = Math.max(...F.map(x => x.count));
  const leads = [...new Set(xs.filter(quoted).map(x => leadOf(x.p)))];
  const per = max === 1 ? tr('One GPU per server', 'معالج رسومي واحد لكل خادم') : max ? tr(`Up to ${max} GPUs per ${max > 16 ? 'rack' : 'server'}`, `حتى ${max} معالجاً رسومياً لكل ${max > 16 ? 'رف' : 'خادم'}`) : gpusTxt(0);
  return [forms, gpus, per,
    leads.length ? tr(`By quotation after KYC · ${leads.map(l => l[0]).join(' or ')}`, `بعرض سعر بعد التحقق · ${leads.map(l => l[1]).join(' أو ')}`)
      : tr('Configure online · KYC applicable', 'خصّصه عبر الموقع · يخضع للتحقق KYC')];
};
const family = f => { const F = AKR_FAMILIES[f], xs = items(f); return `
  <section class="section ws-family" id="sv-${f}" style="--ac:var(--sv-${f})" aria-labelledby="sv-${f}-h">
    <div class="container">
      <header class="ws-fam-head">
        <div>
          <p class="eyebrow">${L(...F.kicker)}</p>
          <h2 class="ws-fam-name" id="sv-${f}-h"><bdi>${esc(F.name)}</bdi></h2>
          <p class="lead">${L(...F.desc)}</p>
        </div>
        <ul class="ws-highlights">${highlights(f).map(h => `<li>${esc(h)}</li>`).join('')}</ul>
      </header>
      <div class="ws-grid sv-grid-${Math.min(xs.length, 3)}" data-track-list="Servers: ${esc(F.name)}">${xs.map(x => card(x, xs.length === 1)).join('')}</div>
    </div>
  </section>`; };

// ── a choice from the Servers menu (servers.html?gpu=RTX%205090 …): just those servers, first, and the page scrolls
// to them (owner, 2026-11-29: "when i click server it should scroll down show the related") ─────────────────────────
const QS = Object.fromEntries(SERVER_FILTERS.map(k => [k, new URLSearchParams(location.search).get(k)]).filter(([, v]) => v));
const PICKED = Object.keys(QS).length ? FAMS.flatMap(items).filter(x => serverMatches(x.p, QS)) : null;
const pickTitle = () => [QS.gpu, QS.cpu, QS.cpus && socketsLabel(+QS.cpus), QS.u && formLabel(QS.u)].filter(Boolean).join(' · ');
const results = () => (!PICKED ? '' : `
  <section class="section ws-family sv-results" id="sv-results" style="--ac:#C8A96E" aria-labelledby="sv-res-h">
    <div class="container">
      <header class="ws-fam-head">
        <div><p class="eyebrow">${L('Your selection', 'اختيارك')}</p><h2 class="ws-fam-name" id="sv-res-h"><bdi>${esc(pickTitle())}</bdi></h2>
          <p class="lead">${PICKED.length ? esc(tr(`${PICKED.length} ${PICKED.length === 1 ? 'server' : 'servers'} in our line.`, `${PICKED.length} من خوادمنا.`)) : L('No server in our line matches this yet.', 'لا يوجد خادم مطابق في مجموعتنا حالياً.')}</p></div>
        <p class="sv-res-all"><a class="btn btn-ghost" href="servers.html">${L('Show all servers', 'عرض كل الخوادم')}</a></p>
      </header>
      <div class="ws-grid sv-grid-${Math.min(PICKED.length, 3)}" data-track-list="Servers: your selection">${PICKED.map(x => card(x, PICKED.length === 1, true)).join('')}</div>
    </div>
  </section>`);

// ── compare: the configurable AK R models of a line, part by part ──────────────────────────────────────────────
const ROWS = [
  [['Form factor', 'الحجم'], x => x.ch.form], [['GPUs', 'المعالجات الرسومية'], gpuTxt], [['GPU memory', 'ذاكرة الرسوميات'], x => gb(x.r.vram)],
  [['Processors', 'المعالجات'], cpuTxt], [['CPU cores', 'أنوية المعالج'], x => String(x.r.cores)], [['Memory', 'الذاكرة'], x => gb(x.r.memGB)],
  [['Storage', 'التخزين'], x => `${x.r.tb} TB NVMe`], [['Power', 'الطاقة'], x => x.ch.psu.label], [['Estimated load', 'الحمل التقديري'], x => `${x.r.load.toLocaleString('en')} W`],
];
const cmpList = f => items(f).filter(x => x.m);
const CMP_FAMS = FAMS.filter(f => cmpList(f).length > 1);
const compare = () => `
  <section class="section ws-compare" id="sv-compare" aria-labelledby="sv-cmp-h">
    <div class="container">
      <header class="sec-head split"><div><p class="eyebrow">${L('Compare', 'قارن')}</p>
        <h2 class="h-1 ink" id="sv-cmp-h">${L('Every server,', 'كل الخوادم،')} <em class="gold-ink">${L('side by side.', 'جنباً إلى جنب.')}</em></h2></div>
        <div class="seg" role="tablist" data-cmp-tabs>${CMP_FAMS.map((f, i) => `<button role="tab" aria-selected="${i === 0}" data-cmptab="${f}"><bdi>${esc(AKR_FAMILIES[f].name)}</bdi></button>`).join('')}</div>
      </header>
      <div class="ws-table-wrap" data-cmp-out></div>
    </div>
  </section>`;
const table = f => { const list = cmpList(f); return `
  <table class="ws-table">
    <thead><tr><th scope="col"><span class="sr-only">${L('Specification', 'المواصفة')}</span></th>${list.map(({ m, p }) => `<th scope="col"><a href="${href.pdp(m.id)}"><bdi>${esc(p.name)}</bdi></a></th>`).join('')}</tr></thead>
    <tbody>
      ${ROWS.map(([[en, ar], fn]) => `<tr><th scope="row">${L(en, ar)}</th>${list.map(({ m }) => `<td><bdi>${esc(fn(parts(m)))}</bdi></td>`).join('')}</tr>`).join('')}
      <tr class="ws-row-price"><th scope="row">${L('Price', 'السعر')}</th>${list.map(({ p }) => `<td>${p.price == null ? `<b>${L('On request', 'عند الطلب')}</b>` : `<b data-price="${p.price}">${money(p.price)}</b>`}</td>`).join('')}</tr>
      <tr class="ws-row-act"><th scope="row"><span class="sr-only">${L('Actions', 'إجراءات')}</span></th>${list.map(({ m }) => `<td><a class="btn btn-ghost" href="${href.cfg(m.id)}">${L('Configure', 'خصّص')}</a></td>`).join('')}</tr>
    </tbody>
  </table>`; };

const promise = () => `
  <section class="section ws-promise" aria-label="${L('How we deliver servers', 'كيف نسلّم الخوادم')}">
    <div class="container ws-promise-grid">
      <div>${SVG(IC.rack)}<h3>${L('Racked and deployed', 'تركيب في الرف وتشغيل')}</h3><p class="muted">${L('Our engineers install the server in your rack, set up the operating system and drivers, and hand it over running.', 'يركّب مهندسونا الخادم في الرف ويثبّتون نظام التشغيل والتعريفات ويسلّمونه وهو يعمل.')}</p></div>
      <div>${SVG(IC.fire)}<h3>${L('Burn-in tested', 'اختبار تحت الحمل')}</h3><p class="muted">${L('Every server runs under full GPU and processor load before it leaves us.', 'يعمل كل خادم تحت الحمل الكامل للمعالجات الرسومية والمعالج قبل أن يغادرنا.')}</p></div>
      <div>${SVG(IC.doc)}<h3>${L('KYC and export compliance', 'التحقق من الهوية والامتثال للتصدير')}</h3><p class="muted">${L('End users only, never for resale. We verify the buyer, the end user and the end use before we quote.', 'للمستخدمين النهائيين فقط، لا لإعادة البيع. نتحقق من المشتري والمستخدم النهائي والاستخدام النهائي قبل تقديم عرض السعر.')} <a href="compliance.html">${L('Compliance forms', 'نماذج الامتثال')}</a></p></div>
      <div>${SVG(IC.tool)}<h3>${L('On-site support', 'دعم في الموقع')}</h3><p class="muted">${L('Three years of next-business-day support on site, extendable to five years with four-hour response.', 'ثلاث سنوات من الدعم في الموقع في يوم العمل التالي، قابلة للتمديد إلى خمس سنوات باستجابة خلال أربع ساعات.')}</p></div>
    </div>
    <div class="container ws-final">
      <h2 class="h-2">${L('Need a different configuration?', 'تحتاج تهيئة مختلفة؟')}</h2>
      <p class="muted">${L('Start from any AK R server in the configurator, change the GPUs, processors and memory, and send it to our engineers for a quote.', 'ابدأ من أي خادم AK R في أداة التخصيص، وغيّر المعالجات الرسومية والمعالجات والذاكرة، وأرسله إلى مهندسينا للحصول على عرض سعر.')}</p>
      <span class="ws-cta"><a class="btn btn-gold" href="server.html">${L('Open the server configurator', 'افتح أداة تخصيص الخوادم')}</a><a class="btn btn-ghost" href="page.html?id=business">${L('Talk to our business desk', 'تحدث إلى قسم الأعمال')}</a></span>
    </div>
  </section>`;

root.innerHTML = hero() + results() + famNav() + `<div id="sv-line">${FAMS.map(family).join('')}</div>` + (CMP_FAMS.length ? compare() : '') + promise();
hydrateMedia(root);
// each photo fits its frame by its shape (owner, 2026-11-29: "check all the images … not all in card fit with the right
// way"): a tall rack stands the full height, a 1U node spans the width, a 4U–10U server sits in the middle (servers.css)
const shapeOf = img => { const r = img.naturalWidth / img.naturalHeight, box = img.closest('.ws-card-img, .ws-stage-img'); if (box && r) box.dataset.shape = r < .8 ? 'tall' : r > 3 ? 'flat' : 'wide'; };
$$('.ws-card-img img, .ws-stage-img img', root).forEach(img => { if (img.complete && img.naturalWidth) shapeOf(img); else img.addEventListener('load', () => shapeOf(img), { once: true }); });

// ── behaviour ────────────────────────────────────────────────────────────────────────────────────────────────────
const showCmp = f => { $$('[data-cmptab]', root).forEach(b => b.setAttribute('aria-selected', String(b.dataset.cmptab === f))); $('[data-cmp-out]', root).innerHTML = table(f); refreshPrices($('[data-cmp-out]', root)); };
if (CMP_FAMS.length) showCmp(CMP_FAMS[0]);
root.addEventListener('click', e => { const c = e.target.closest('[data-cmptab]'); if (c) showCmp(c.dataset.cmptab); });
// the line in view is marked in the sticky bar
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) $$('[data-famlink]', root).forEach(x => x.classList.toggle('on', x.dataset.famlink === en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
$$('[data-famlink]', root).forEach(x => { const sec = document.getElementById(x.dataset.famlink); if (sec) io.observe(sec); });
// an old link to a line (#sv-vera) lands on its section once the page is drawn
if (PICKED && location.hash !== '#sv-results') history.replaceState(null, '', `${location.pathname}${location.search}#sv-results`);
if (location.hash && /^#sv-[\w-]+$/.test(location.hash)) requestAnimationFrame(() => $(location.hash, root)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }));

// KYC (owner, 2026-11-29): the notice once per visit, and a quote only after the end-user confirmation
kycOnEnter({ lead: true });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-kyc-quote]');
  if (!a || kycConfirmed()) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const id = a.closest('[data-model]')?.dataset.model, p = id && model(id);
  kycGate(() => { location.href = a.href; }, { lead: p?.lead || true, product: p?.name || '' });
}, true);

document.addEventListener('market:change', () => refreshPrices(root));
refreshPrices(root);
