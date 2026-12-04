// KYC for data-centre GPUs and AI servers (owner, 2026-11-29: "Make Like a Note that KYC is Applicable for this and END
// USER DETAILS NOT FOR RESELLING PRUPOSE … we are not selling to restrition due to sesitvy of the Product make it Like
// Legal … like POP UP or in empty place Raa Speak"). Two parts:
//   * kycRaHTML(): Ra says it in a quiet spot on the page (the servers page, a server's product page);
//   * kycGate(): a legal notice in a dialog before a quote or a cart — the buyer confirms once per visit that they are
//     the end user, for their own project, not for resale. It is shown on the first visit to a server page too.
// The three compliance forms themselves are on compliance.html (compliance.js), which "Request a quote" leads to.
import { esc, ICON, tr } from './ui.js?v=bd357d4c3f';
import { kaSVG, setMood } from './ka.js?v=bd357d4c3f';

if (!document.querySelector('link[data-kyc-css]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/kyc.css', import.meta.url).href; l.dataset.kycCss = ''; document.head.append(l);
}

const T = ([en, ar]) => tr(en, ar);
const POINTS = [
  [['KYC applies', 'يخضع للتحقق من الهوية (KYC)'],
    ['Data-centre GPUs and AI servers are export-controlled. Before we quote or ship, we verify the buyer, the end user and the end use.',
      'معالجات مراكز البيانات الرسومية وخوادم الذكاء الاصطناعي خاضعة لرقابة التصدير. قبل أن نقدّم عرض السعر أو نشحن، نتحقق من المشتري والمستخدم النهائي والاستخدام النهائي.']],
  [['End-user details are required', 'بيانات المستخدم النهائي مطلوبة'],
    ['The company, its headquarters, who will use the equipment and for what, on our three short compliance forms, signed by an authorised person.',
      'الشركة ومقرها الرئيسي ومن سيستخدم المعدات ولأي غرض، عبر نماذج الامتثال الثلاثة القصيرة، موقّعة من شخص مخوّل.']],
  [['Not for resale', 'ليس لإعادة البيع'],
    ['We supply end users with a real project: companies, research institutions and data centres. We do not sell for resale, brokering or onward export.',
      'نورّد للمستخدمين النهائيين أصحاب المشاريع الفعلية: الشركات والمؤسسات البحثية ومراكز البيانات. لا نبيع بغرض إعادة البيع أو الوساطة أو إعادة التصدير.']],
  [['Restricted parties and destinations', 'الجهات والوجهات المقيّدة'],
    ['Because these products are sensitive, we do not sell to anyone on a sanctions or restricted-party list, to embargoed destinations, or for military, weapons or surveillance use. We may decline any order.',
      'لحساسية هذه المنتجات، لا نبيع لأي جهة مدرجة على قوائم العقوبات أو الجهات المقيّدة، ولا إلى الوجهات الخاضعة للحظر، ولا للاستخدام العسكري أو التسليحي أو لأغراض المراقبة. ويحق لنا رفض أي طلب.']],
];
const LEAD = [['Estimated lead time: 10–12 working weeks', 'مدة التوريد المتوقعة: 10–12 أسبوع عمل'],
  ['By quotation. The lead time counts from the confirmed order and the completed KYC checks.', 'بعرض سعر. تُحتسب مدة التوريد من تأكيد الطلب واستكمال التحقق.']];
const SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3 4 6v6c0 4.6 3.4 8.4 8 9 4.6-.6 8-4.4 8-9V6l-8-3Z"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/></svg>';
const KEY = 'giltro.kyc.ok';
const confirmed = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };
export const kycConfirmed = confirmed;

/** Ra, in a quiet spot of the page, saying that KYC applies (a button opens the full notice). */
export function kycRaHTML({ lead = false } = {}) {
  return `<aside class="kyc-ra" data-ra-here aria-label="${esc(T(['KYC notice', 'إشعار التحقق من الهوية']))}">
    <span class="kyc-ra-av">${kaSVG(64)}</span>
    <div class="kyc-ra-say"><b>Ra</b><p>${esc(T(['A quick word before you choose: KYC applies to these servers. We sell them to end users with a real project, never for resale, and we ask for the end user’s details before we quote.',
      'كلمة سريعة قبل أن تختار: هذه الخوادم تخضع للتحقق من الهوية (KYC). نبيعها للمستخدمين النهائيين أصحاب المشاريع الفعلية، لا لإعادة البيع، ونطلب بيانات المستخدم النهائي قبل تقديم عرض السعر.']))}${lead ? ` ${esc(T(['Estimated lead time: 10–12 working weeks.', 'مدة التوريد المتوقعة: 10–12 أسبوع عمل.']))}` : ''}</p>
      <span class="kyc-ra-btns"><button type="button" class="btn btn-ghost" data-kyc-open>${SHIELD}${esc(T(['Read the KYC terms', 'اقرأ شروط التحقق']))}</button>
        <a class="kyc-ra-link" href="compliance.html">${esc(T(['The compliance forms', 'نماذج الامتثال']))} ${ICON.arrow}</a></span></div></aside>`;
}

let dlg = null;
/** The legal notice. With onOk, the buyer must confirm before going on; without, it is to read. */
export function kycDialog({ lead = false, onOk = null, product = '' } = {}) {
  dlg?.remove();
  dlg = document.createElement('dialog'); dlg.className = 'kyc-dlg';
  dlg.setAttribute('aria-labelledby', 'kyc-h');
  // lead: true for the usual 10–12 weeks, or [en, ar] for a product's own lead time (the Vera Rubin systems: 6 months)
  const own = Array.isArray(lead) ? [[`Estimated lead time: ${lead[0]}`, `مدة التوريد المتوقعة: ${lead[1]}`], LEAD[1]] : LEAD;
  const pts = lead ? [...POINTS, own] : POINTS;
  dlg.innerHTML = `<form method="dialog" class="kyc-in">
    <header><span class="kyc-badge">${SHIELD}</span><div><p class="kyc-eyebrow">${esc(T(['Export compliance · KYC', 'الامتثال للتصدير · التحقق من الهوية']))}</p>
      <h2 id="kyc-h">${esc(T(['Before you order this equipment', 'قبل أن تطلب هذه المعدات']))}</h2>${product ? `<p class="kyc-prod">${esc(product)}</p>` : ''}</div>
      <button type="button" class="kyc-x" data-kyc-close aria-label="${esc(T(['Close', 'إغلاق']))}">${ICON.close}</button></header>
    <ol class="kyc-list">${pts.map(([h, p], i) => `<li style="--i:${i}"><span>${String(i + 1).padStart(2, '0')}</span><div><b>${esc(T(h))}</b><p>${esc(T(p))}</p></div></li>`).join('')}</ol>
    ${onOk ? `<label class="kyc-ok"><input type="checkbox" data-kyc-check><span>${esc(T(['I confirm that I am the end user, or act for the organisation that is, that the equipment is for our own project and not for resale, and that the details I give will be true.',
      'أؤكد أنني المستخدم النهائي أو أمثّل الجهة المستخدمة، وأن المعدات لمشروعنا الخاص وليست لإعادة البيع، وأن البيانات التي سأقدّمها صحيحة.']))}</span></label>` : ''}
    <footer><a href="compliance.html" class="kyc-forms">${esc(T(['Read the three compliance forms', 'اطّلع على نماذج الامتثال الثلاثة']))} ${ICON.arrow}</a>
      ${onOk ? `<button type="button" class="btn btn-gold" data-kyc-go disabled>${esc(T(['Confirm and continue', 'تأكيد ومتابعة']))}</button>`
        : `<button type="button" class="btn btn-gold" data-kyc-close>${esc(T(['I understand', 'فهمت']))}</button>`}</footer></form>`;
  document.body.append(dlg);
  const close = () => { dlg.classList.add('out'); setTimeout(() => { dlg?.close(); dlg?.remove(); dlg = null; }, 220); };
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-kyc-close]')) close();
    if (e.target.closest('[data-kyc-go]')) { try { sessionStorage.setItem(KEY, '1'); } catch {} close(); onOk?.(); }
  });
  dlg.addEventListener('change', e => { if (e.target.matches('[data-kyc-check]')) dlg.querySelector('[data-kyc-go]').disabled = !e.target.checked; });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.showModal();
  try { setMood('wave', 1600); } catch {}
  return dlg;
}

/** Before a quote or a cart: the notice, confirmed once per visit; then go(). */
export function kycGate(go, opts = {}) {
  if (confirmed()) return go();
  kycDialog({ ...opts, onOk: go });
}

/** On a server page: the notice once per visit (to read), and Ra's buttons open it again. */
export function kycOnEnter({ lead = false, delay = 1400 } = {}) {
  document.addEventListener('click', e => { if (e.target.closest('[data-kyc-open]')) { e.preventDefault(); kycDialog({ lead }); } });
  let seen = false; try { seen = sessionStorage.getItem('giltro.kyc.seen') === '1'; } catch {}
  if (seen || confirmed()) return;
  setTimeout(() => { if (document.hidden || document.querySelector('dialog[open]')) return; try { sessionStorage.setItem('giltro.kyc.seen', '1'); } catch {} kycDialog({ lead }); }, delay);
}
