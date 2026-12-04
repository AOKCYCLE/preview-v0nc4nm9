// Bank instalment plans (owner, 2026-11-30: "add this … as installment through all these banks … and mention it in the
// website in a nice clean way, as how we work"; then "make it more logos for banks and oriented more"; then "I need the
// same rates and numbers for each bank in a table to make it easier for customers", with each bank's own rates).
// GILTRO is not part of the plan: the customer pays by credit card and splits the payment with the bank that issued the
// card (its app, an SMS or a call); the bank sets the months, rate, fees and minimum.
// The table shows each bank's plan for converting ANY card purchase (a GILTRO order is not at a partner shop, so the
// banks' 0%-at-partners offers do not apply). Every figure is as published on the bank's own website (page, key facts
// statement or schedule of charges), checked on CHECKED below; a figure a bank does not publish is null and reads
// "Ask your bank". Re-check before changing CHECKED. Logos: media/brand/banks (the banks' Wikipedia pages or own sites).
// Shown where we know the banks: the UAE and Saudi Arabia.
import { tr } from './i18n.js?v=9e986638a5';

export const INSTALMENT_PAGE = 'page.html?id=instalments';
export const INSTALMENT_MIN_AED = 500;   // the usual minimum; each bank sets its own
const CHECKED = ['30 November 2026', '30 نوفمبر 2026'];

const LOGO = f => `media/brand/banks/${f}`;
const ASK = ['Ask your bank', 'اسأل بنكك'];
const AED = n => [`AED ${n}`, `${n} درهم`], SAR = n => [`SAR ${n}`, `${n} ريال`];
const MONTHS = (a, b) => [`${a} to ${b}`, `من ${a} إلى ${b}`];
// each bank: [short name, full name, Arabic name, logo, plan]
// plan: { name, min, months, rate, fee, url } — a value is [English, Arabic], or null when the bank does not publish it
export const INSTALMENT_BANKS = {
  AE: [
    ['ADCB', 'Abu Dhabi Commercial Bank', 'بنك أبوظبي التجاري', 'adcb.svg', { name: 'FlexiPay', min: AED(500), months: MONTHS(6, 48),
      rate: ['Up to 3.69% a month', 'حتى 3.69% شهرياً'], fee: AED(0), url: 'https://www.adcb.com/en/personal/cards/card-features/flexipay' }],
    ['FAB', 'First Abu Dhabi Bank', 'بنك أبوظبي الأول', 'fab.svg', { name: 'Easy Payment Plan', min: null, months: ['Up to 36', 'حتى 36'],
      rate: null, fee: null, url: 'https://www.bankfab.com/en-ae/personal/credit-cards/services/easy-payment-plan' }],
    ['Emirates NBD', 'Emirates NBD', 'بنك الإمارات دبي الوطني', 'enbd.webp', { name: 'Instalment Payment Plan', min: AED(750), months: MONTHS(12, 48),
      rate: ['From 0.53% a month', 'من 0.53% شهرياً'], fee: AED(0), url: 'https://www.emiratesnbd.com/en/cards/credit-cards/installment-payment-plan' }],
    ['Emirates Islamic', 'Emirates Islamic', 'الإمارات الإسلامي', 'ei.webp', { name: 'Easy Payment Plan', min: AED(500), months: MONTHS(3, 48),
      rate: ['1% to 3.49% a month', 'من 1% إلى 3.49% شهرياً'], fee: AED(0), url: 'https://www.emiratesislamic.ae/en/help-and-support/apply-for-an-easy-payment-plan' }],
    ['Mashreq', 'Mashreq', 'بنك المشرق', 'mashreq.svg', { name: 'Easy Payment Plan', min: null, months: null, rate: null, fee: null,
      url: 'https://www.mashreq.com/en/uae/neo/cards/cards-services/mashreq-instant-easy/' }],
    ['DIB', 'Dubai Islamic Bank', 'بنك دبي الإسلامي', 'dib.webp', { name: 'Easy Payment Plan', min: null, months: null, rate: null, fee: null,
      url: 'https://www.dib.ae/personal/cards' }],
    ['RAKBANK', 'RAKBANK', 'بنك رأس الخيمة الوطني', 'rakbank.webp', { name: 'Easy Payment Plan', min: null, months: null, rate: null, fee: null,
      url: 'https://www.rakbank.ae/en/cards/epp-offers' }],
    ['HSBC', 'HSBC UAE', 'HSBC الإمارات', 'hsbc.svg', { name: 'Flexi Instalment Plan', min: null, months: MONTHS(3, 36), rate: null, fee: AED(0),
      url: 'https://www.hsbc.ae/credit-cards/flexi-instalment-plan/' }],
    ['Standard Chartered', 'Standard Chartered', 'ستاندرد تشارترد', 'sc.svg', { name: 'Easy Payment Plan', min: AED(500), months: ['Up to 48', 'حتى 48'],
      rate: ['Up to 3% a month', 'حتى 3% شهرياً'], fee: ['Up to 4.2%', 'حتى 4.2%'], url: 'https://www.sc.com/ae/credit-cards/easy-payment-plan/' }],
    ['CBD', 'Commercial Bank of Dubai', 'بنك دبي التجاري', 'cbd.svg', { name: 'Easy Payment Plan', min: null, months: null,
      rate: ['Up to 2.10% a month', 'حتى 2.10% شهرياً'], fee: ['Up to 9.45%', 'حتى 9.45%'],
      url: 'https://www.cbd.ae/docs/default-source/document/cards/credit-card-schedule-of-charges.pdf' }],
    ['CBI', 'Commercial Bank International', 'البنك التجاري الدولي', 'cbi.webp', { name: 'Easy Payment Plan', min: null, months: null, rate: null, fee: null,
      url: 'https://www.cbiuae.com/en/personal/products-and-services/cards/0-equal-instalment-plans/' }],
    ['Al Hilal', 'Al Hilal Bank', 'مصرف الهلال', 'alhilal.webp', { name: 'Instalment Plan', min: null, months: null, rate: null, fee: null,
      url: 'https://www.alhilalbank.ae/en/' }],
    ['Ajman Bank', 'Ajman Bank', 'مصرف عجمان', 'ajman.webp', { name: 'Easy Payment Plan', min: null, months: null, rate: null,
      fee: ['5% of the amount', '5% من المبلغ'], url: 'https://www.ajmanbank.ae/site/tariff-of-charges-retail.html' }],
    ['Arab Bank', 'Arab Bank', 'البنك العربي', 'arab.svg', { name: 'Easy Payment Plan', min: AED(500), months: ['12', '12'], rate: ['1%', '1%'], fee: null,
      url: 'https://www.arabbank.ae/mainmenu/home/Consumer-Banking/cards/easy-payment-plan' }],
    ['Mawarid', 'Mawarid Finance', 'موارد للتمويل', 'mawarid.webp', { name: 'Easy Payment Plan', min: AED('1,000'), months: null, rate: null, fee: null,
      url: 'https://www.mawarid.ae/en/credit-cards/payment-plans' }],
    ['Deem', 'Deem Finance', 'ديم للتمويل', 'deem.svg', { name: 'Easy Payment Plan', min: AED(250), months: null, rate: null, fee: null,
      url: 'https://www.deem.io/easy-payment-plans' }],
  ],
  SA: [
    ['SAIB', 'Saudi Investment Bank', 'البنك السعودي للاستثمار', 'saib.svg', { name: 'Easy Payment Plan', min: SAR(500), months: MONTHS(3, 18),
      rate: ['0.79% to 0.99% a month', 'من 0.79% إلى 0.99% شهرياً'], fee: ['From 1%', 'من 1%'], url: 'https://saib.com.sa/en/easy-payment-plan-0-perc' }],
    ['SAB', 'Saudi Awwal Bank', 'البنك السعودي الأول', 'sab.svg', { name: 'AQSAT', min: ['SAR 500 (2,000 for 12 months, 5,000 for 24)', '500 ريال (2,000 لـ12 شهراً، و5,000 لـ24)'],
      months: MONTHS(3, 24), rate: ['0% up to 12 months; 12% a year for 24', '0% حتى 12 شهراً، و12% سنوياً لـ24 شهراً'],
      fee: ['SAR 56.35 to 228.85 per SAR 5,000 (3 to 12 months); none for 24', 'من 56.35 إلى 228.85 ريال لكل 5,000 ريال (3–12 شهراً)، ولا شيء لـ24'],
      url: 'https://www.sab.com/en/personal/compare-credit-cards/sab-aqsat-installment-plans/' }],
    ['Bank AlJazira', 'Bank AlJazira', 'بنك الجزيرة', 'aljazira.svg', { name: 'La Tajil', min: ['Over SAR 1,500', 'أكثر من 1,500 ريال'], months: MONTHS(3, 12),
      rate: ['0% for 3 months; 1% to 1.5% a month for 6 to 12', '0% لـ3 أشهر، ومن 1% إلى 1.5% شهرياً لـ6–12 شهراً'], fee: null,
      url: 'https://www.aljazirabank.com.sa/en-us/personal/credit-cards/latajil-program' }],
    ['Emirates NBD KSA', 'Emirates NBD Saudi Arabia', 'بنك الإمارات دبي الوطني – السعودية', 'enbd.webp', { name: 'Instalment Payment Plan', min: SAR('1,000'),
      months: MONTHS(3, 36), rate: null, fee: SAR(0), url: 'https://www.emiratesnbd.com.sa/-/media/enbd/KSA/files/pdf/header/installment_payment-plan_general_tcs.pdf' }],
    ['Riyad Bank', 'Riyad Bank', 'بنك الرياض', 'riyad.svg', { name: 'Qasset', min: SAR('1,000'), months: MONTHS(3, 24),
      rate: ['0.50% to 2.00% a month', 'من 0.50% إلى 2.00% شهرياً'], fee: ['SAR 50 + VAT', '50 ريال + الضريبة'],
      url: 'https://www.riyadbank.com/qasset-your-individual-transactions' }],
  ],
};
const PLACE = { AE: ['United Arab Emirates', 'الإمارات العربية المتحدة'], SA: ['Saudi Arabia', 'المملكة العربية السعودية'] };
const SHORT = { AE: ['UAE', 'الإمارات'], SA: ['Saudi Arabia', 'السعودية'] };   // the tab on a phone
export const instalmentBanks = country => INSTALMENT_BANKS[country] || [];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const logo = b => `<img src="${LOGO(b[3])}" alt="${esc(tr(b[1], b[2]))}" loading="lazy" decoding="async">`;

// The instalments page: four facts, then one table per country in tabs (the visitor's country open first).
// Radio tabs: they work without script and from the keyboard. On a phone each row becomes a card with labels.
export function instalmentBanksHTML(country) {
  const order = country === 'SA' ? ['SA', 'AE'] : ['AE', 'SA'];
  const fact = (b, s) => `<li><b>${b}</b><span>${s}</span></li>`;
  const COLS = [['min', ['Minimum spend', 'الحد الأدنى']], ['months', ['Months', 'الأشهر']], ['rate', ['Interest / profit rate', 'الفائدة / الربح']], ['fee', ['Processing fee', 'رسوم المعالجة']]];
  const cell = ([k, label], p) => { const v = p[k];
    return `<td data-l="${esc(tr(...label))}"${v ? '' : ' class="ib-ask"'}>${esc(tr(...(v || ASK)))}</td>`; };
  const row = b => { const p = b[4];
    return `<tr><th scope="row"><span class="ib-bank"><span class="ib-logo">${logo(b)}</span><span class="ib-name"><b>${esc(tr(b[1], b[2]))}</b><small>${esc(p.name)}</small></span></span></th>
      ${COLS.map(c => cell(c, p)).join('')}
      <td class="ib-go"><a href="${esc(p.url)}" target="_blank" rel="noopener nofollow">${tr('Bank’s page', 'صفحة البنك')}<span class="sr-only"> ${esc(tr(b[1], b[2]))}</span> <span aria-hidden="true">↗</span></a></td></tr>`; };
  const table = c => `<div class="ib-panel" data-c="${c}"><div class="ib-scroll"><table class="ib-table">
      <caption class="sr-only">${tr('Instalment plans by bank', 'خطط التقسيط حسب البنك')}: ${tr(...PLACE[c])}</caption>
      <thead><tr><th scope="col">${tr('Bank', 'البنك')}</th>${COLS.map(([, l]) => `<th scope="col">${tr(...l)}</th>`).join('')}<th scope="col"><span class="sr-only">${tr('Bank’s page', 'صفحة البنك')}</span></th></tr></thead>
      <tbody>${INSTALMENT_BANKS[c].map(row).join('')}</tbody></table></div></div>`;
  return `<ul class="ib-facts">
      ${fact(tr('Credit card', 'بطاقة ائتمانية'), tr('from any bank below', 'من أي بنك أدناه'))}
      ${fact(tr('AED 250 to 1,000', 'من 250 إلى 1,000 درهم'), tr('the usual minimum; each bank sets its own', 'الحد الأدنى المعتاد؛ لكل بنك حدّه'))}
      ${fact(tr('3 to 48 months', 'من 3 إلى 48 شهراً'), tr('depending on your bank', 'حسب بنكك'))}
      ${fact(tr('AED 0 from GILTRO', '0 درهم من GILTRO'), tr('we add no fee; any fee is your bank’s', 'لا نضيف أي رسوم؛ أي رسوم تخص بنكك'))}
    </ul>
    <div class="ib">${order.map((c, i) => `<input class="ib-radio" type="radio" name="ib-country" id="ib-${c}"${i ? '' : ' checked'}>`).join('')}
      <div class="ib-tabs" role="presentation">${order.map(c => `<label for="ib-${c}" data-c="${c}"><span class="ib-full">${tr(...PLACE[c])}</span><span class="ib-short">${tr(...SHORT[c])}</span><small>${INSTALMENT_BANKS[c].length}</small></label>`).join('')}</div>
      ${order.map(table).join('')}
    </div>
    <p class="ib-note">${tr(`As published by each bank, checked ${CHECKED[0]}. Your bank confirms the final rate and fees before you agree to the plan.`,
      `كما ينشرها كل بنك، تم التحقق في ${CHECKED[1]}. يؤكد لك بنكك النسبة والرسوم النهائية قبل أن توافق على الخطة.`)}
      ${tr('These are the plans for any card purchase; 0% plans offered only at a bank’s partner shops are not listed.', 'هذه خطط التقسيط لأي مشتريات بالبطاقة؛ ولا تشمل خطط 0% المتاحة فقط لدى المتاجر الشريكة للبنك.')}</p>`;
}

// One line with a link, for the home pay box and the product page
export const instalmentNote = (short = false) => `${short ? tr('Or pay monthly with your bank.', 'أو قسّطها شهرياً مع بنكك.')
  : tr('Prefer to pay monthly? Pay by credit card and split it with your bank.', 'تفضّل الدفع الشهري؟ ادفع ببطاقتك الائتمانية وقسّط المبلغ مع بنكك.')} <a href="${INSTALMENT_PAGE}">${tr(short ? 'How it works' : 'How instalments work', short ? 'كيف يعمل' : 'كيف يعمل التقسيط')}</a>`;
