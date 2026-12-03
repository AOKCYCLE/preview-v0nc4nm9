// Shipping & delivery: a live estimate for the reader's delivery country, delivery times for every region, how an
// order travels (illustrated with Ra), the carriers, duties, where we cannot deliver, and the ways to pay.
// Every order takes 3–7 working days to prepare (it depends on the build), then the carrier's transit time.
// Numbers come from config.js (SHIPPING, NO_SHIP) — confirm them with operations before launch.
import { initPage, $, t, tr, esc, ICON, market, taxNote, countries, currencyName } from './ui.js?v=5ac0d30fa3';
import { BRAND, SHIPPING } from './config.js?v=5ac0d30fa3';
import { policyHTML, wakeScenes, F } from './policy.js?v=5ac0d30fa3';
import { payCardsHTML, wirePayCards } from './paycards.js?v=5ac0d30fa3';

initPage();
const A = tr;
const GULF = ['SA', 'KW', 'BH', 'QA'];
const lane = id => SHIPPING.lanes.find(l => l.id === id);
const DAYS = () => A('working days', 'أيام عمل');

// ── The estimate for where you are ──────────────────────────────────────────────────────────────────────────────
function estimate() {
  const m = market(), c = m.country, rows = [];
  const row = (label, days, who) => rows.push(`<div class="se-row"><span><b>${esc(label)}</b><small>${esc(who)}</small></span><strong>${esc(days)}<small>${esc(DAYS())}</small></strong></div>`);
  if (c === 'AE') row(A('Prepared and delivered', 'التجهيز والتوصيل'), SHIPPING.prepDays, A('Depends on the build · door to door across the UAE with Quiqup', 'حسب التجميعة · من الباب إلى الباب في جميع أنحاء الإمارات مع Quiqup'));
  else {
    row(A('Prepared and tested', 'التجهيز والاختبار'), SHIPPING.prepDays, A('Depends on the build · in our atelier', 'حسب التجميعة · في مشغلنا'));
    if (c === 'OM') row(A('Then on the road', 'ثم الطريق'), lane('oman').transit, A('Express road freight, door to door', 'شحن بري سريع من الباب إلى الباب'));
    else if (GULF.includes(c)) {
      row(A('Then express', 'ثم الشحن السريع'), lane('gcc-x').transit, lane('gcc-x').who);
      row(A('Or economy', 'أو الشحن الاقتصادي'), lane('gcc-e').transit, lane('gcc-e').who);
    } else row(A('Then express', 'ثم الشحن السريع'), lane('world').transit, lane('world').who);
  }
  $('[data-se-out]').innerHTML = rows.join('');
  $('[data-se-note]').innerHTML = [
    F('Prices in {cur} · {tax}', 'الأسعار بعملة {cur} · {tax}', { cur: `${esc(currencyName(m.cur))} (${m.cur})`, tax: esc(taxNote(m)) }),
    c === 'AE' ? '' : A('Delivery cost and any import fees are shown at checkout.', 'تظهر تكلفة التوصيل وأي رسوم استيراد عند الدفع.'),
  ].filter(Boolean).join(' · ');
}
const estimateHTML = `<div class="se">
  <div class="se-top">
    <button type="button" class="se-country" data-open-locale="country">${ICON.pin}<span><small>${t('tb.deliver', 'Deliver to')}</small><b data-country-label>${esc(market().countryName)}</b></span><em>${A('Change', 'تغيير')}</em></button>
  </div>
  <div class="se-out" data-se-out></div>
  <p class="se-note" data-se-note></p></div>`;

// ── Minimal layout (owner, 2026-12-02: "orient this page for me, make it minimal") ──────────────────────────────
// No illustrations in the sections any more: delivery times are one timetable next to the preparation time, the journey
// is five numbered steps on a line, and the ways to pay end with the monthly-instalments line.
const timesHTML = () => {
  const row = (where, days, who, how) => `<div class="sp-tr" role="row"><span class="sp-where" role="cell">${where ? `<b>${esc(where)}</b>` : ''}</span>
    <span class="sp-days" role="cell">${days}</span><span class="sp-who" role="cell">${esc(who)}${how ? `<small>${esc(how)}</small>` : ''}</span></div>`;
  const plus = d => `+${esc(d)} <small>${esc(DAYS())}</small>`;
  return `<div class="sp-times">
    <div class="sp-prep"><b>${esc(SHIPPING.prepDays)}</b><span>${esc(DAYS())}</span>
      <p>${esc(A('to prepare every order. It depends on the build: parts are checked and packed, PCs assembled and burn-in tested, before anything ships.', 'لتجهيز كل طلب، حسب التجميعة: نفحص القطع ونغلّفها، ونجمّع الأجهزة ونختبرها تحت الضغط قبل الشحن.'))}</p></div>
    <div class="sp-table" role="table" aria-label="${esc(A('Delivery times', 'مدة التوصيل'))}">
      <div class="sp-tr sp-th" role="row"><span role="columnheader">${esc(A('Destination', 'الوجهة'))}</span><span role="columnheader">${esc(A('After preparation', 'بعد التجهيز'))}</span><span role="columnheader">${esc(A('Carrier', 'شركة الشحن'))}</span></div>
      ${row(A('United Arab Emirates', 'الإمارات العربية المتحدة'), `<span class="sp-incl">${esc(A('Included', 'ضمن المدة'))}</span>`, lane('uae').who, A('Door to door, within the same 3–7 days', 'من الباب إلى الباب خلال الأيام نفسها'))}
      ${row(A('Oman', 'عُمان'), plus(lane('oman').transit), A('Express road freight', 'شحن بري سريع'), A('Door to door', 'من الباب إلى الباب'))}
      ${row(A('Saudi Arabia, Kuwait, Bahrain, Qatar', 'السعودية والكويت والبحرين وقطر'), plus(lane('gcc-x').transit), lane('gcc-x').who, A('Express', 'سريع'))}
      ${row('', plus(lane('gcc-e').transit), lane('gcc-e').who, A('Economy', 'اقتصادي'))}
      ${row(A('Everywhere else', 'باقي دول العالم'), plus(lane('world').transit), lane('world').who, A('Express', 'سريع'))}
    </div></div>`;
};
const stepsHTML = steps => `<ol class="sp-steps">${steps.map((x, i) => `<li><p class="sp-n">${String(i + 1).padStart(2, '0')}</p><h3>${esc(x.h)}</h3><p>${esc(x.p)}</p></li>`).join('')}</ol>`;
const payHTML = () => `${payCardsHTML()}
  <p class="sp-inst"><b>${esc(A('Prefer to pay monthly?', 'تفضّل الدفع الشهري؟'))}</b> ${esc(A('Pay by credit card, then split it into monthly instalments with the bank that issued your card. We are paid in full, so delivery is unchanged.', 'ادفع ببطاقتك الائتمانية ثم قسّط المبلغ شهرياً مع البنك الذي أصدرها. نستلم المبلغ كاملاً، فلا يتغير شيء في التوصيل.'))}
    <a href="page.html?id=instalments">${esc(A('How instalments work', 'كيف يعمل التقسيط'))} ${ICON.arrow}</a></p>`;

// ── Page ────────────────────────────────────────────────────────────────────────────────────────────────────────
const cs = countries();
const page = {
  eyebrow: A('Shipping & delivery', 'الشحن والتوصيل'),
  title: A('Delivered almost <em class="gold-ink">anywhere on earth.</em>', 'نوصل إلى <em class="gold-ink">كل مكان تقريباً.</em>'),
  lead: A('We ship to every country in the world except a few. Every order is prepared, packed, insured and tracked, and you get the tracking number the moment it leaves us.', 'نشحن إلى كل دول العالم ما عدا عدداً قليلاً منها. كل طلب يُجهَّز ويُغلَّف ويؤمَّن ويُتتبَّع، ويصلك رقم التتبع لحظة خروجه من عندنا.'),
  sections: [
    { id: 'estimate', h: A('Your delivery', 'توصيلك'), wide: true, html: estimateHTML },
    { id: 'times', h: A('Delivery times', 'مدة التوصيل'), html: timesHTML() },
    { id: 'journey', h: A('From our door to yours', 'من بابنا إلى بابك'), html: stepsHTML([
      { h: A('Prepared for you', 'نجهّزه لك'), p: A('Your order is assembled or checked, then tested. This takes 3–7 working days, depending on the build.', 'نجمّع طلبك أو نفحصه ثم نختبره، ويستغرق ذلك 3–7 أيام عمل حسب التجميعة.') },
      { h: A('Packed and insured', 'تغليف وتأمين'), p: A('Every order is packed in protective foam and insured for its full value.', 'يُغلَّف كل طلب بإسفنج واقٍ ويؤمَّن بقيمته الكاملة.') },
      { h: A('Handed to the carrier', 'يُسلَّم لشركة الشحن'), p: A('We hand it to the carrier you chose at checkout and email you the tracking number.', 'نسلّمه لشركة الشحن التي اخترتها عند الدفع ونرسل لك رقم التتبع بالبريد.') },
      { h: A('Track it live', 'تتبّعه مباشرة'), p: A('Follow it on the carrier’s own tracking page for the most accurate delivery time.', 'تابعه على صفحة التتبع لدى شركة الشحن لمعرفة موعد التوصيل الأدق.') },
      { h: A('At your door', 'عند بابك'), p: A('Delivered and signed for. If anything delays it past the estimate, we contact you first with an update.', 'يُسلَّم ويوقَّع عند الاستلام. وإن تأخر عن الموعد المتوقع نتواصل معك أولاً بآخر التحديثات.') },
    ]) },
    { id: 'carriers', h: A('Our carriers', 'شركات الشحن'), chips: SHIPPING.carriers, text: A('We work with several carriers so every address gets a fast, tracked option. You choose yours at checkout: Quiqup inside the UAE, and the others abroad.', 'نعمل مع عدة شركات شحن ليحصل كل عنوان على خيار سريع ومتتبَّع، وتختار الشركة بنفسك عند الدفع: Quiqup داخل الإمارات، والشركات الأخرى للشحن الدولي.') },
    { id: 'where', h: A('Where we deliver', 'أين نوصل'), chips: cs.blocked.map(x => x.name), sub: A('Every country in the world, except:', 'كل دول العالم، ما عدا:'),
      text: A('In line with UAE law, GILTRO does not sell to or serve countries under OFAC (US Office of Foreign Assets Control) sanctions.', 'التزاماً بقوانين دولة الإمارات، لا تبيع GILTRO ولا تقدّم خدماتها للدول الخاضعة لعقوبات مكتب مراقبة الأصول الأجنبية الأمريكي (OFAC).') },
    // the five payment cards from the home page, full width (owner, 2026-12-02: "move it to Ways to pay here and make sure it fits")
    { id: 'duties', h: A('Costs, duties and taxes', 'التكاليف والرسوم والضرائب'), wide: true, list: [
      A('Delivery cost and any import fees are calculated at checkout.', 'تُحسب تكلفة التوصيل وأي رسوم استيراد عند الدفع.'),
      A('Outside the UAE, local duties, taxes, brokerage or other government fees may be due on arrival. They are paid by the receiver, so please check your country’s rules.', 'خارج الإمارات قد تُستحق رسوم جمركية أو ضرائب أو رسوم تخليص أو رسوم حكومية أخرى عند الوصول، ويدفعها المستلم؛ لذا يرجى مراجعة أنظمة بلدك.')] },
    { id: 'pay', h: A('Ways to pay', 'طرق الدفع'), html: payHTML() },
  ],
  cta: { h: A('Questions about your delivery?', 'لديك سؤال عن التوصيل؟'), p: A('Our team answers on WhatsApp, phone and email, seven days a week.', 'يجيب فريقنا عبر واتساب والهاتف والبريد طوال أيام الأسبوع.'),
    links: [[`mailto:${BRAND.email}?subject=${encodeURIComponent('Delivery question')}`, A('Contact us', 'تواصل معنا')], [`https://wa.me/${BRAND.phone.replace(/\D/g, '')}`, A('WhatsApp us', 'راسلنا على واتساب')]] },
};
document.title = `${page.eyebrow} — ${BRAND.name}`;
const root = $('[data-page]');
root.innerHTML = policyHTML(page);
wakeScenes(root);
wirePayCards(root);
estimate();
document.addEventListener('market:change', estimate);
if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' }));
