// Shipping & delivery: a live estimate for the reader's delivery country, delivery times for every region, how an
// order travels (illustrated with Ka), the carriers, duties, where we cannot deliver, and the ways to pay.
// Every order takes 3–7 working days to prepare (it depends on the build), then the carrier's transit time.
// Numbers come from config.js (SHIPPING, NO_SHIP) — confirm them with operations before launch.
import { initPage, $, t, tr, esc, ICON, market, taxNote, countries, currencyName } from './ui.js?v=eb93d91f5e';
import { BRAND, PAYMENTS, SHIPPING } from './config.js?v=eb93d91f5e';
import { policyHTML, wakeScenes, F } from './policy.js?v=eb93d91f5e';

initPage();
const A = tr;
const GULF = ['SA', 'KW', 'BH', 'QA'];
const lane = id => SHIPPING.lanes.find(l => l.id === id);
const DAYS = () => A('working days', 'أيام عمل');

// ── The estimate for where you are ──────────────────────────────────────────────────────────────────────────────
function estimate() {
  const m = market(), c = m.country, rows = [];
  const row = (label, days, who) => rows.push(`<div class="se-row"><span><b>${esc(label)}</b><small>${esc(who)}</small></span><strong>${esc(days)}<small>${esc(DAYS())}</small></strong></div>`);
  if (c === 'AE') row(A('Prepared and delivered', 'التجهيز والتوصيل'), SHIPPING.prepDays, A('Depends on the build · door to door across the UAE', 'حسب التجميعة · من الباب إلى الباب في جميع أنحاء الإمارات'));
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

// ── Page ────────────────────────────────────────────────────────────────────────────────────────────────────────
const cs = countries();
const page = {
  eyebrow: A('Shipping & delivery', 'الشحن والتوصيل'),
  title: A('Delivered almost <em class="gold-ink">anywhere on earth.</em>', 'نوصل إلى <em class="gold-ink">كل مكان تقريباً.</em>'),
  lead: A('We ship to every country in the world except a few. Every order is prepared, packed, insured and tracked, and you get the tracking number the moment it leaves us.', 'نشحن إلى كل دول العالم ما عدا عدداً قليلاً منها. كل طلب يُجهَّز ويُغلَّف ويؤمَّن ويُتتبَّع، ويصلك رقم التتبع لحظة خروجه من عندنا.'),
  art: ['globe', 'wave'],
  sections: [
    { id: 'estimate', h: A('Your delivery', 'توصيلك'), wide: true, html: estimateHTML },
    { id: 'times', h: A('Delivery times', 'مدة التوصيل'), cards: [
      { art: ['build', 'think'], h: F('Every order: {d} working days to prepare', 'كل طلب: {d} أيام عمل للتجهيز', { d: SHIPPING.prepDays.replace('–', '⁠–⁠') }), p: A('It depends on the build. Parts are checked and packed, and PCs are assembled and burn-in tested, before anything ships.', 'تعتمد المدة على التجميعة: نفحص القطع ونغلّفها، ونجمّع الأجهزة ونختبرها تحت الضغط قبل الشحن.') },
      { art: ['pin', 'happy'], h: A('United Arab Emirates', 'الإمارات العربية المتحدة'), p: A('Delivered to your door within the same 3–7 working days.', 'يصلك إلى بابك خلال الأيام نفسها، 3–7 أيام عمل.') },
      { art: ['van', 'wave'], h: A('Oman', 'عُمان'), p: A('Then 2 working days by express road freight, door to door.', 'ثم يوما عمل بالشحن البري السريع، من الباب إلى الباب.') },
      { art: ['plane', 'wave'], h: A('Saudi Arabia, Kuwait, Bahrain, Qatar', 'السعودية والكويت والبحرين وقطر'), p: A('Then express in 2–4 days with DHL Express, or economy in 4–8 days with SMSA Express.', 'ثم شحن سريع خلال 2–4 أيام مع DHL Express، أو اقتصادي خلال 4–8 أيام مع SMSA Express.') },
      { art: ['globe', 'happy'], h: A('Everywhere else', 'باقي دول العالم'), p: A('Then express in 2–6 days with DHL Express.', 'ثم شحن سريع خلال 2–6 أيام مع DHL Express.') },
    ] },
    { id: 'journey', h: A('From our door to yours', 'من بابنا إلى بابك'), journey: [
      { art: ['build', 'think'], h: A('Prepared for you', 'نجهّزه لك'), p: A('Your order is assembled or checked, then tested. This takes 3–7 working days, depending on the build.', 'نجمّع طلبك أو نفحصه ثم نختبره، ويستغرق ذلك 3–7 أيام عمل حسب التجميعة.') },
      { art: ['box', 'happy'], h: A('Packed and insured', 'تغليف وتأمين'), p: A('Every order is packed in protective foam and insured for its full value.', 'يُغلَّف كل طلب بإسفنج واقٍ ويؤمَّن بقيمته الكاملة.') },
      { art: ['van', 'wave'], h: A('Handed to the carrier', 'يُسلَّم لشركة الشحن'), p: A('We hand it to the fastest carrier for your address and email you the tracking number.', 'نسلّمه لأسرع شركة شحن لعنوانك ونرسل لك رقم التتبع بالبريد.') },
      { art: ['track', 'talk'], h: A('Track it live', 'تتبّعه مباشرة'), p: A('Follow it on the carrier’s own tracking page for the most accurate delivery time.', 'تابعه على صفحة التتبع لدى شركة الشحن لمعرفة موعد التوصيل الأدق.') },
      { art: ['pin', 'happy'], h: A('At your door', 'عند بابك'), p: A('Delivered and signed for. If anything delays it past the estimate, we contact you first with an update.', 'يُسلَّم ويوقَّع عند الاستلام. وإن تأخر عن الموعد المتوقع نتواصل معك أولاً بآخر التحديثات.') },
    ] },
    { id: 'carriers', h: A('Our carriers', 'شركات الشحن'), chips: SHIPPING.carriers, text: A('We work with several carriers so every address gets a fast, tracked option. The carrier is chosen for your address at checkout.', 'نعمل مع عدة شركات شحن ليحصل كل عنوان على خيار سريع ومتتبَّع، وتُختار الشركة المناسبة لعنوانك عند الدفع.') },
    { id: 'duties', h: A('Costs, duties and taxes', 'التكاليف والرسوم والضرائب'), note: { art: ['customs', 'think'], list: [
      A('Delivery cost and any import fees are calculated at checkout.', 'تُحسب تكلفة التوصيل وأي رسوم استيراد عند الدفع.'),
      A('Outside the UAE, local duties, taxes, brokerage or other government fees may be due on arrival. They are paid by the receiver, so please check your country’s rules.', 'خارج الإمارات قد تُستحق رسوم جمركية أو ضرائب أو رسوم تخليص أو رسوم حكومية أخرى عند الوصول، ويدفعها المستلم؛ لذا يرجى مراجعة أنظمة بلدك.')] } },
    { id: 'where', h: A('Where we deliver', 'أين نوصل'), chips: cs.blocked.map(x => x.name), sub: A('Every country in the world, except:', 'كل دول العالم، ما عدا:'),
      text: A('In line with UAE law, SEKHEM does not sell to or serve countries under OFAC (US Office of Foreign Assets Control) sanctions.', 'التزاماً بقوانين دولة الإمارات، لا تبيع SEKHEM ولا تقدّم خدماتها للدول الخاضعة لعقوبات مكتب مراقبة الأصول الأجنبية الأمريكي (OFAC).') },
    { id: 'pay', h: A('Ways to pay', 'طرق الدفع'), chips: PAYMENTS.map(p => t('pay.' + p.key, p.en)) },
  ],
  cta: { h: A('Questions about your delivery?', 'لديك سؤال عن التوصيل؟'), p: A('Our team answers on WhatsApp, phone and email, seven days a week.', 'يجيب فريقنا عبر واتساب والهاتف والبريد طوال أيام الأسبوع.'),
    links: [[`mailto:${BRAND.email}?subject=${encodeURIComponent('Delivery question')}`, A('Contact us', 'تواصل معنا')], [`https://wa.me/${BRAND.phone.replace(/\D/g, '')}`, A('WhatsApp us', 'راسلنا على واتساب')]] },
};
document.title = `${page.eyebrow} — ${BRAND.name}`;
const root = $('[data-page]');
root.innerHTML = policyHTML(page);
wakeScenes(root);
estimate();
document.addEventListener('market:change', estimate);
if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' }));
