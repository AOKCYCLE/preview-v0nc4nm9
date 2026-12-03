// Compliance forms for GPU and server buyers (owner, 2026-11-28, after viperatech.com's compliance centre: "make these 3
// forms for customers buying GPUs and servers, put them on the board and tell the customer why they may need them").
// Three forms in our own words: company & headquarters, end use & end user, and a GPU & server end-user statement. A
// submitted form becomes a high-priority helpdesk ticket tagged "compliance" (backend/helpdesk.py → the admin board);
// on the static preview, with no back office, the customer downloads it as a PDF and emails it to us instead.
import { initPage, $, $$, t, esc, toast, ICON } from './ui.js?v=a1937222a7';
import { BRAND } from './config.js?v=a1937222a7';
import { API_BASE, REMOTE } from './config.js?v=a1937222a7';

initPage();
document.title = `${t('cf.title', 'Compliance forms')} — ${BRAND.name}`;

// destinations under comprehensive or arms embargoes, where advanced chips need a government licence (public lists; they change)
const RESTRICTED = ['AF', 'BY', 'MM', 'CF', 'CN', 'MO', 'HK', 'CD', 'CU', 'CY', 'ER', 'HT', 'IR', 'IQ', 'LB', 'LY', 'NI', 'KP', 'RU', 'SO', 'SS', 'SD', 'SY', 'VE', 'ZW'];
const CODES = 'AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS YE ZA ZM ZW'.split(' ');
const names = (() => { try { return new Intl.DisplayNames([document.documentElement.lang || 'en'], { type: 'region' }); } catch { return { of: c => c }; } })();
const COUNTRIES = CODES.map(c => [c, names.of(c)]).sort((a, b) => a[1].localeCompare(b[1]));

// field: [id, label, type, options]; types: text email tel country select textarea yesno check products sign
const F = (id, label, type = 'text', more = {}) => ({ id, label, type, ...more });
const CONTACT = { title: t('cf.s.contact', 'Your details'), fields: [F('name', t('cf.name', 'Full name')), F('email', t('cf.email', 'Email'), 'email'), F('phone', t('cf.phone', 'Phone'), 'tel'), F('country', t('cf.country', 'Country'), 'country')] };
const SIGN = { title: t('cf.s.sign', 'Authorised signatory'), note: t('cf.signNote', 'The person signing must be authorised to bind the company. Typing your name below is your electronic signature.'),
  fields: [F('signName', t('cf.signName', 'Full name of signatory')), F('signTitle', t('cf.signTitle', 'Title / position')), F('signature', t('cf.signature', 'Signature (type your full name)'), 'sign')] };
// documents (owner, 2026-11-30: "a place for attaching JPG, PDF and other things in case a trade licence and company documents
// are required"): checked here for type and size, and again on the server by the file's own bytes
const DOCS = { title: t('cf.s.docs', 'Supporting documents'), fields: [F('docs', t('cf.docsAny', 'Trade licence, end-user letter or other documents'), 'files', { optional: true })] };
const FILE_EXT = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'doc', 'docx'], FILE_MAX = 8 * 1024 * 1024, FILES_MAX = 6, FILES_TOTAL = 10 * 1024 * 1024;
const FILE_ACCEPT = FILE_EXT.map(x => '.' + x).join(',') + ',application/pdf,image/jpeg,image/png,image/webp,image/heic';
const kb = n => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const picked = new WeakMap();   // [data-files] box → the File objects chosen there
const LISTS = t('cf.lists', 'the US Entity List, Denied Persons List or Unverified List, the OFAC sanctions (SDN) list, the UN sanctions lists or the UAE local terrorist list');

const FORMS = {
  hq: { title: t('cf.hq.t', 'Company & headquarters certification'), short: t('cf.hq.s', 'Where your company and its owners are based'),
    intro: t('cf.hq.i', 'For companies buying advanced GPUs, AI servers or workstations. It confirms where your company is headquartered and owned, so we can supply controlled chips lawfully.'),
    sections: [CONTACT,
      { title: t('cf.s.company', 'Company'), fields: [F('company', t('cf.company', 'Company legal name')), F('products', t('cf.products', 'What you want to buy'), 'textarea', { ph: t('cf.productsPh', 'e.g. 4 × RTX PRO 6000, 1 × GPU server') }),
        F('hqCountry', t('cf.hqCountry', 'Headquarters country'), 'country'), F('entity', t('cf.entity', 'Type of entity and where it was formed'), 'text', { ph: t('cf.entityPh', 'e.g. LLC, Dubai') }),
        F('licence', t('cf.licence', 'Trade / commercial licence number')), F('address', t('cf.address', 'Registered headquarters address'), 'textarea'),
        F('docs', t('cf.docs', 'Trade licence and company documents'), 'files', { hint: t('cf.docsHint', 'Your trade licence is required. Add any other company documents we may need, such as the certificate of incorporation or memorandum of association.') })] },
      { title: t('cf.s.reps', 'Representations'), fields: [
        F('r1', t('cf.hq.r1', 'Our headquarters and main place of business are not in a restricted destination (listed above).'), 'yesno'),
        F('r2', t('cf.hq.r2', 'No person or company owning 10% or more of us, directly or indirectly, is based in a restricted destination.'), 'yesno'),
        F('r3', t('cf.hq.r3', 'We are not on, and are not 50% or more owned by parties on,') + ' ' + LISTS + '.', 'yesno')] },
      { title: t('cf.s.ack', 'Acknowledgements'), fields: [
        F('a1', t('cf.ack1', 'These statements apply to every order we place for controlled products, and we will tell GILTRO in writing about any change in our ownership, headquarters or restricted-party status.'), 'check'),
        F('a2', t('cf.ack2', 'We will keep records of each purchase for at least five years and share them with GILTRO or the authorities on lawful request.'), 'check'),
        F('a3', t('cf.ack3', 'GILTRO may share this information with its suppliers, the makers and government authorities only as export and trade laws require.'), 'check'),
        F('a4', t('cf.ack4', 'Rules can change the availability of some chips; GILTRO cannot promise identical replacements for items that become unavailable.'), 'check')] },
      SIGN, { title: t('cf.s.notes', 'Notes (optional)'), fields: [F('notes', t('cf.notes', 'Anything we should know, such as a recent change of headquarters or owners'), 'textarea', { optional: true })] }] },

  enduse: { title: t('cf.eu.t', 'End-use & end-user certification'), short: t('cf.eu.s', 'Who will use the hardware, where and for what'),
    intro: t('cf.eu.i', 'For any order of data-centre or professional GPUs, AI servers, or several high-end cards. It tells us who the final user is, what the hardware will do and where it will be installed.'),
    sections: [CONTACT,
      { title: t('cf.s.buyer', 'Buyer and end user'), fields: [F('company', t('cf.buyer', 'Buyer (company or person)')), F('endUser', t('cf.endUser', 'End user, if different from the buyer'), 'text', { optional: true }),
        F('industry', t('cf.industry', 'Industry'), 'select', { options: ['Gaming & esports', 'Content creation & media', 'Engineering & design', 'Research & education', 'Finance', 'Healthcare', 'Cloud / hosting provider', 'Telecoms', 'Government', 'Other'] }),
        F('order', t('cf.order', 'Quote or order number'), 'text', { optional: true })] },
      { title: t('cf.s.use', 'Intended use'), fields: [
        F('use', t('cf.use', 'Main use'), 'select', { options: ['AI model training', 'AI inference / serving', 'Rendering & visualisation', 'Scientific / HPC computing', 'Cloud or hosting for customers', 'Gaming / personal', 'Other'] }),
        F('useText', t('cf.useText', 'Describe the work the hardware will do'), 'textarea'),
        F('site', t('cf.site', 'Where it will be installed (address)'), 'textarea'), F('siteCountry', t('cf.siteCountry', 'Installation country'), 'country')] },
      { title: t('cf.s.reps', 'Representations'), fields: [
        F('r1', t('cf.eu.r1', 'The products will not be used for nuclear, chemical or biological weapons, missiles or drones capable of delivering them.'), 'yesno'),
        F('r2', t('cf.eu.r2', 'The products will not be used for a military or military-intelligence end use, or by a military end user.'), 'yesno'),
        F('r3', t('cf.eu.r3', 'The products will not be sold, lent, moved or re-exported to another party or country without GILTRO’s written consent and any licence the law requires.'), 'yesno'),
        F('r4', t('cf.eu.r4', 'Neither the buyer nor the end user is on') + ' ' + LISTS + '.', 'yesno')] },
      { title: t('cf.s.ack', 'Acknowledgements'), fields: [F('a1', t('cf.ack1', 'These statements apply to every order we place for controlled products, and we will tell GILTRO in writing about any change in our ownership, headquarters or restricted-party status.'), 'check'),
        F('a3', t('cf.ack3', 'GILTRO may share this information with its suppliers, the makers and government authorities only as export and trade laws require.'), 'check')] },
      DOCS, SIGN] },

  gpu: { title: t('cf.gpu.t', 'GPU & server end-user statement'), short: t('cf.gpu.s', 'The exact products, quantities and where they will run'),
    intro: t('cf.gpu.i', 'For orders of graphics cards and servers that makers track by unit: the exact models and quantities, where they will run, and who can reach them remotely.'),
    sections: [CONTACT,
      { title: t('cf.s.endUser', 'End user'), fields: [F('company', t('cf.endUserCo', 'End-user company or person')), F('address', t('cf.address2', 'End-user address'), 'textarea'), F('euCountry', t('cf.euCountry', 'End-user country'), 'country')] },
      { title: t('cf.s.products', 'Products'), fields: [F('items', t('cf.items', 'Models and quantities'), 'products')] },
      { title: t('cf.s.deploy', 'Deployment'), fields: [
        F('site', t('cf.site', 'Where it will be installed (address)'), 'textarea'), F('siteCountry', t('cf.siteCountry', 'Installation country'), 'country'),
        F('hosted', t('cf.hosted', 'Hosted by a data-centre provider? If so, which one'), 'text', { optional: true }),
        F('remote', t('cf.remote', 'Will people outside the installation country use it remotely (for example as a cloud service)?'), 'yesno'),
        F('remoteWho', t('cf.remoteWho', 'If yes: which countries do those users come from'), 'text', { optional: true })] },
      { title: t('cf.s.reps', 'Representations'), fields: [
        F('r1', t('cf.gpu.r1', 'Nobody in a restricted destination will get access to these products, directly or through a cloud or remote service.'), 'yesno'),
        F('r2', t('cf.gpu.r2', 'We will not resell or transfer these products without telling GILTRO first and obtaining any licence required.'), 'yesno'),
        F('r3', t('cf.gpu.r3', 'We agree that GILTRO or the maker may verify where the products are installed if the law requires it.'), 'yesno')] },
      DOCS, SIGN] },
};

const fieldHTML = (fid, f) => {
  const id = `${fid}-${f.id}`, req = f.optional ? '' : 'required', lab = `<span class="cf-l">${esc(f.label)}${f.optional ? ` <small>${t('cf.optional', 'optional')}</small>` : ''}</span>`;
  if (f.type === 'yesno') return `<fieldset class="cf-yn" data-f="${f.id}"><legend>${esc(f.label)}</legend><label><input type="radio" name="${id}" value="Yes" ${req}><span>${t('cf.yes', 'Yes')}</span></label><label><input type="radio" name="${id}" value="No"><span>${t('cf.no', 'No')}</span></label></fieldset>`;
  if (f.type === 'check') return `<label class="cf-check" data-f="${f.id}"><input type="checkbox" name="${id}" ${req}><span>${esc(f.label)}</span></label>`;
  if (f.type === 'textarea') return `<label class="cf-field cf-wide" data-f="${f.id}">${lab}<textarea name="${id}" rows="3" maxlength="1500" placeholder="${esc(f.ph || '')}" ${req}></textarea></label>`;
  if (f.type === 'country') return `<label class="cf-field" data-f="${f.id}">${lab}<select name="${id}" data-country ${req}><option value="">${t('cf.choose', 'Choose…')}</option>${COUNTRIES.map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('')}</select></label>`;
  if (f.type === 'select') return `<label class="cf-field" data-f="${f.id}">${lab}<select name="${id}" ${req}><option value="">${t('cf.choose', 'Choose…')}</option>${f.options.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>`;
  if (f.type === 'products') return `<div class="cf-products cf-wide" data-f="${f.id}" data-products><div class="cf-prow"><input name="${id}-model" placeholder="${t('cf.model', 'Model, e.g. RTX PRO 6000 Blackwell')}" required><input name="${id}-qty" type="number" min="1" max="9999" placeholder="${t('cf.qty', 'Qty')}" required></div>
    <button type="button" class="cf-add" data-add-row>+ ${t('cf.addRow', 'Add another product')}</button></div>`;
  if (f.type === 'files') return `<div class="cf-files cf-wide" data-f="${f.id}" data-files ${f.optional ? '' : 'data-required'}>${lab}${f.hint ? `<p class="cf-fhint">${esc(f.hint)}</p>` : ''}
    <label class="cf-drop"><input type="file" name="${id}" multiple accept="${FILE_ACCEPT}"><span class="cf-drop-in"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>
      <b>${t('cf.drop', 'Choose files or drop them here')}</b><small>${t('cf.dropHint', 'PDF, JPG, PNG, HEIC or Word · up to 6 files, 10 MB in total')}</small></span></label>
    <ul class="cf-flist" data-flist></ul></div>`;
  if (f.type === 'sign') return `<label class="cf-field cf-wide cf-sign" data-f="${f.id}">${lab}<input name="${id}" autocomplete="off" required><small>${t('cf.date', 'Date')}: ${new Date().toLocaleDateString('en-GB')}</small></label>`;
  return `<label class="cf-field" data-f="${f.id}">${lab}<input name="${id}" type="${f.type}" maxlength="200" placeholder="${esc(f.ph || '')}" ${req}></label>`;
};
const formHTML = (fid, f) => `<form class="cf-form" data-form="${fid}" novalidate><header class="cf-form-h"><h2>${esc(f.title)}</h2><p>${esc(f.intro)}</p></header>
  ${f.sections.map((s, i) => `<section class="cf-sec"><h3><span>${String(i + 1).padStart(2, '0')}</span>${esc(s.title)}</h3>${s.note ? `<p class="cf-note">${esc(s.note)}</p>` : ''}<div class="cf-grid">${s.fields.map(x => fieldHTML(fid, x)).join('')}</div></section>`).join('')}
  <p class="cf-warn" data-warn hidden></p>
  <label class="cf-check cf-final"><input type="checkbox" name="${fid}-final" required><span>${t('cf.final', 'I confirm the information above is true and complete, and that I am authorised to sign it for the company.')}</span></label>
  <input class="cf-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p class="small muted">${t('cf.privacy', 'We use these details only to check that your order is lawful.')} <a href="page.html?id=privacy">${t('foot.privacy', 'Privacy Policy')}</a></p>
  <div class="cf-actions"><button class="btn btn-gold" type="submit">${t('cf.submit', 'Submit to GILTRO')}</button><button class="btn btn-ghost" type="button" data-print>${t('cf.pdf', 'Download as PDF')}</button></div></form>`;

const WHY = [
  [t('cf.w1.t', 'Why we ask'), t('cf.w1', 'Advanced graphics chips and AI servers are export-controlled: US rules (the Export Administration Regulations) and UAE law limit where they may go and what they may be used for. The makers we buy from require us to know who will use them and how before we supply them.')],
  [t('cf.w2.t', 'Who needs to fill them in'), t('cf.w2', 'Businesses buying data-centre or professional GPUs (RTX PRO and similar), AI servers or AI workstations, several high-end cards at once, or hardware for resale or for customers abroad. Buying one gaming PC or one graphics card for yourself? You usually need nothing; we will tell you if we do.')],
  [t('cf.w3.t', 'What happens next'), t('cf.w3', 'We review your form within one working day and confirm your order. Your answers stay confidential: we share them only with our suppliers, the makers or the authorities when the law requires it.')],
];

const main = $('[data-page]');
main.innerHTML = `<section class="cf-hero"><p class="eyebrow">${t('cf.eyebrow', 'For GPU & server buyers')}</p><h1 class="h-1 ink">${t('cf.h1', 'Compliance forms')}</h1>
  <p class="lead">${t('cf.lead', 'Three short forms we may ask for when you buy advanced GPUs or AI servers. Complete them online in a few minutes, or download a PDF copy.')}</p></section>
  <section class="cf-why">${WHY.map(([h, p], i) => `<article><span class="cf-why-n">${i + 1}</span><h2>${esc(h)}</h2><p>${esc(p)}</p></article>`).join('')}</section>
  <section class="cf-restricted"><h2>${t('cf.rest.t', 'Restricted destinations')}</h2><p>${t('cf.rest', 'We cannot supply controlled chips to, or for use in, these countries without a government licence. The official lists change, so every order is checked against the current lists.')}</p>
    <p class="cf-rlist">${RESTRICTED.map(c => esc(names.of(c))).sort().join(' · ')}</p></section>
  <nav class="cf-tabs" role="tablist">${Object.entries(FORMS).map(([id, f], i) => `<button type="button" role="tab" aria-selected="${!i}" data-tab-form="${id}"><span>${String(i + 1).padStart(2, '0')}</span><b>${esc(f.title)}</b><small>${esc(f.short)}</small></button>`).join('')}</nav>
  <div class="cf-forms">${Object.entries(FORMS).map(([id, f], i) => `<div data-panel="${id}" ${i ? 'hidden' : ''}>${formHTML(id, f)}</div>`).join('')}</div>
  <div class="cf-print" data-print-view aria-hidden="true"></div>`;

const want = new URLSearchParams(location.search).get('form');
const show = id => { $$('[data-tab-form]').forEach(b => b.setAttribute('aria-selected', b.dataset.tabForm === id)); $$('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== id; }); };
if (FORMS[want]) show(want);
// arriving from a product's "Request a quote" (kyc.js): that product is already written in "What you want to buy"
const asked = (new URLSearchParams(location.search).get('product') || '').slice(0, 160);
if (asked) $$('textarea[name$="-products"]').forEach(x => { if (!x.value) x.value = asked; });

// the answers as [label, value] rows, in the order they appear
function answers(form) {
  const fid = form.dataset.form, rows = [];
  for (const s of FORMS[fid].sections) {
    rows.push(['', `— ${s.title} —`]);
    for (const f of s.fields) {
      const n = `${fid}-${f.id}`;
      if (f.type === 'yesno') rows.push([f.label, form.querySelector(`[name="${n}"]:checked`)?.value || '']);
      else if (f.type === 'check') rows.push([f.label, form.querySelector(`[name="${n}"]`).checked ? 'Acknowledged' : 'Not acknowledged']);
      else if (f.type === 'products') rows.push([f.label, [...form.querySelectorAll('.cf-prow')].map(r => `${r.children[1].value || '?'} × ${r.children[0].value}`).filter(x => !/^\? × $/.test(x)).join('; ')]);
      else if (f.type === 'files') rows.push([f.label, (picked.get(form.querySelector(`[data-f="${f.id}"][data-files]`)) || []).map(x => x.name).join(', ') || '—']);
      else if (f.type === 'country') { const v = form.querySelector(`[name="${n}"]`).value; rows.push([f.label, v ? `${names.of(v)} (${v})` : '']); }
      else rows.push([f.label, form.querySelector(`[name="${n}"]`)?.value.trim() || '']);
    }
  }
  rows.push(['Date', new Date().toISOString().slice(0, 10)]);
  return rows;
}
function printView(form) {
  const fid = form.dataset.form;
  $('[data-print-view]').innerHTML = `<h1>${esc(BRAND.name)} · ${esc(FORMS[fid].title)}</h1>${answers(form).map(([k, v]) => (k ? `<p><b>${esc(k)}</b><br>${esc(v) || '—'}</p>` : `<h2>${esc(v.replace(/—/g, '').trim())}</h2>`)).join('')}`;
  window.print();
}
function check(form) {
  const missing = $$('[data-files][data-required]', form).filter(b => !(picked.get(b) || []).length);
  $$('[data-files]', form).forEach(b => b.classList.toggle('cf-bad', missing.includes(b)));
  const ok = form.checkValidity() && !missing.length; form.classList.add('tried');
  if (!ok) { (form.querySelector(':invalid') || missing[0]?.querySelector('input'))?.focus(); toast(missing.length && form.checkValidity() ? t('cf.needDocs', 'Please attach your trade licence.') : t('cf.missing', 'Please complete the highlighted fields.')); }
  const fid = form.dataset.form, bad = $$('[data-country]', form).map(s => s.value).filter(c => RESTRICTED.includes(c));
  const warn = $('[data-warn]', form); warn.hidden = !bad.length;
  warn.textContent = bad.length ? t('cf.restWarn', 'One of the countries you chose is a restricted destination. You can still submit: our compliance team will contact you about the licence this order would need.') : '';
  const noAnswer = FORMS[fid].sections.flatMap(s => s.fields).filter(f => f.type === 'yesno' && form.querySelector(`[name="${fid}-${f.id}"]:checked`)?.value === 'No');
  if (ok && noAnswer.length) { warn.hidden = false; warn.textContent = t('cf.noWarn', 'You answered “No” to a statement. You can still submit, and we will contact you to understand the situation before confirming any order.'); }
  return ok;
}

document.addEventListener('click', e => {
  const tab = e.target.closest('[data-tab-form]'); if (tab) { show(tab.dataset.tabForm); history.replaceState(null, '', `?form=${tab.dataset.tabForm}`); return; }
  const add = e.target.closest('[data-add-row]');
  if (add) { const box = add.closest('[data-products]'), row = box.querySelector('.cf-prow').cloneNode(true); row.querySelectorAll('input').forEach(i => { i.value = ''; i.required = false; }); add.before(row); row.querySelector('input').focus(); return; }
  const pr = e.target.closest('[data-print]'); if (pr) printView(pr.closest('form'));
});
document.addEventListener('submit', async e => {
  const form = e.target.closest('.cf-form'); if (!form) return;
  e.preventDefault();
  if (!check(form)) return;
  const fid = form.dataset.form, get = n => form.querySelector(`[name="${fid}-${n}"]`)?.value.trim() || '';
  const payload = { form: fid, name: get('name'), email: get('email'), company: get('company'), answers: answers(form), website: form.querySelector('[name="website"]').value };
  const btn = form.querySelector('[type="submit"]'); btn.disabled = true;
  const docs = $$('[data-files]', form).flatMap(b => picked.get(b) || []);
  let sent = null;
  if (REMOTE) {
    btn.dataset.label ||= btn.textContent; if (docs.length) btn.textContent = t('cf.sending', 'Sending your documents…');
    try { payload.files = await Promise.all(docs.map(async f => ({ name: f.name, data: await b64(f) }))); } catch { payload.files = []; }
    const r = await fetch(API_BASE + 'store/compliance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).catch(() => null);
    btn.textContent = btn.dataset.label;
    if (r && (r.status === 422 || r.status === 413 || r.status === 429)) {
      const j = await r.json().catch(() => ({}));
      btn.disabled = false; toast(j.error || t('cf.refused', 'We could not accept the form. Please check it and try again.')); return;
    }
    sent = r && r.ok ? await r.json().catch(() => null) : null;
  }
  btn.disabled = false;
  const done = document.createElement('div'); done.className = 'cf-done';
  done.innerHTML = sent?.ok
    ? `<h3>${t('cf.thanks', 'Thank you — we have your form.')}</h3><p>${t('cf.thanks2', 'Reference #{n}. Our compliance team reviews it within one working day and will email you at {e}.', { n: sent.ticket ?? '—', e: esc(payload.email) })}</p><button class="btn btn-ghost" type="button" data-print>${t('cf.pdfCopy', 'Download your copy (PDF)')}</button>`
    : `<h3>${t('cf.offline', 'Almost done: send it to us')}</h3><p>${t('cf.offline2', 'Download your completed form as a PDF and email it to {e}. We review it within one working day.', { e: esc(BRAND.email) })}${docs.length ? ` ${t('cf.offlineDocs', 'Attach your documents to the same email.')}` : ''}</p><div class="cf-actions"><button class="btn btn-gold" type="button" data-print>${t('cf.pdf', 'Download as PDF')}</button><a class="btn btn-ghost" href="mailto:${esc(BRAND.email)}?subject=${encodeURIComponent(`Compliance form: ${FORMS[fid].title} — ${payload.company || payload.name}`)}">${t('cf.emailUs', 'Email it to us')}</a></div>`;
  form.querySelector('.cf-done')?.remove(); form.querySelector('.cf-actions').after(done);
  done.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// ── Documents: choose or drop files, see them listed, remove one ──
const b64 = file => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(file); });
function addFiles(box, list) {
  const have = picked.get(box) || [], msgs = [];
  for (const f of list) {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (!FILE_EXT.includes(ext)) { msgs.push(t('cf.fType', '{n}: please attach a PDF, JPG, PNG, HEIC or Word file.', { n: f.name })); continue; }
    if (f.size > FILE_MAX) { msgs.push(t('cf.fBig', '{n} is larger than 8 MB.', { n: f.name })); continue; }
    if (have.some(x => x.name === f.name && x.size === f.size)) continue;
    if (have.length >= FILES_MAX) { msgs.push(t('cf.fMany', 'Up to 6 files.')); break; }
    if (have.reduce((n, x) => n + x.size, 0) + f.size > FILES_TOTAL) { msgs.push(t('cf.fTotal', 'Up to 10 MB in total.')); break; }
    have.push(f);
  }
  picked.set(box, have); drawFiles(box);
  if (msgs.length) toast(msgs[0]);
}
function drawFiles(box) {
  const have = picked.get(box) || [];
  box.classList.toggle('has-files', !!have.length); if (have.length) box.classList.remove('cf-bad');
  $('[data-flist]', box).innerHTML = have.map((f, i) => `<li><span class="cf-ext">${esc((f.name.split('.').pop() || '').slice(0, 4).toUpperCase())}</span><b>${esc(f.name)}</b><small>${kb(f.size)}</small>
    <button type="button" data-frm="${i}" aria-label="${t('cf.fRemove', 'Remove')} ${esc(f.name)}">${ICON.close}</button></li>`).join('');
}
document.addEventListener('change', e => {
  const inp = e.target.closest('[data-files] input[type="file"]'); if (!inp) return;
  addFiles(inp.closest('[data-files]'), [...inp.files]); inp.value = '';
});
document.addEventListener('click', e => {
  const rm = e.target.closest('[data-frm]'); if (!rm) return;
  const box = rm.closest('[data-files]'), have = picked.get(box) || [];
  have.splice(+rm.dataset.frm, 1); picked.set(box, have); drawFiles(box);
});
for (const ev of ['dragenter', 'dragover']) document.addEventListener(ev, e => { const d = e.target.closest?.('.cf-drop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => e.target.closest?.('.cf-drop')?.classList.remove('over'));
document.addEventListener('drop', e => {
  const d = e.target.closest?.('.cf-drop'); if (!d) return;
  e.preventDefault(); d.classList.remove('over'); addFiles(d.closest('[data-files]'), [...(e.dataTransfer?.files || [])]);
});
if (!document.querySelector('link[data-cf-files]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/compliance-files.css', import.meta.url).href; l.dataset.cfFiles = ''; document.head.append(l);
}
