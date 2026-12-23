// STAND-IN content for the section blocks: an invented business, written
// only to prove and picture the blocks. No figure, price or quote here is
// a fact about anyone. Each entry is one "## " section in the shape its
// block reads, in English and Arabic.

// every section opens with its 40 to 60 words, as the copy gate asks
export const EN = 'These are stand-in words, written only to picture the '
  + 'layout. They describe no real business and state no real fact. A real '
  + 'page carries the client\'s signed words here, set in the client\'s own '
  + 'colours, in English and in Arabic, and the layout wraps to fit '
  + 'however long they are.';
export const AR = [
  'هذه كلمات تجريبية كُتبت لعرض التصميم فقط.',
  'لا تصف أي نشاط حقيقي ولا تذكر أي حقيقة.',
  'تحمل الصفحة الفعلية هنا كلمات العميل المعتمدة،',
  'بألوان العميل نفسه، بالعربية وبالإنجليزية،',
  'ويلتف التصميم ليناسبها مهما كان طولها،',
  'دون أن يقص منها شيئًا أو يخفيه عن الزائر في أي شاشة.'].join(' ');

const items = (list) => list.map((t) => `- ${t}`).join('\n\n');
const parts = (list) => list.map(([h, p]) => `### ${h}\n\n${p}`).join('\n\n');
const both = (en, ar, enBody = '', arBody = '') => ({
  en: [`## ${en}`, EN, enBody].filter(Boolean).join('\n\n'),
  ar: [`## ${ar}`, AR, arBody].filter(Boolean).join('\n\n') });

import { sectionsB } from './site-blocks-copy-b.mjs';

export const SECTIONS = {
  story: both('From request to visit', 'من الطلب إلى الزيارة',
    parts([['Choose a time', 'Pick a free slot from the week. The page shows '
      + 'only what is still open.'], ['Get the confirmation',
      'A message arrives with the day, the place and what to bring.'],
    ['Arrive and be seen', 'Your details are already at the desk, so '
      + 'nothing is filled in twice.']]),
    parts([['اختر الموعد', 'اختر وقتًا متاحًا من الأسبوع. تعرض الصفحة '
      + 'المواعيد المفتوحة فقط.'], ['استلم التأكيد',
      'تصلك رسالة فيها اليوم والمكان وما يجب إحضاره.'],
    ['احضر واستلم خدمتك', 'بياناتك جاهزة عند الاستقبال، فلا تملأ شيئًا '
      + 'مرتين.']])),
  object: both('One screen for the whole day', 'شاشة واحدة لليوم كله',
    items(['Today at a glance', 'Works on any phone', 'English and Arabic']),
    items(['يومك في نظرة', 'يعمل على أي هاتف', 'بالعربية والإنجليزية'])),
  bento: both('Everything in one place', 'كل شيء في مكان واحد',
    items(['Booking: visitors choose a time without calling',
      'Reminders: a message goes out the day before',
      'Records: each visit is kept with its notes',
      'Payments: receipts are filed as they are paid',
      'Reports: the week is summed up each Sunday',
      'Team: each person sees their own list']),
    items(['الحجز: يختار الزائر الموعد دون اتصال',
      'التذكير: تُرسل رسالة قبل الموعد بيوم',
      'السجلات: تُحفظ كل زيارة مع ملاحظاتها',
      'المدفوعات: تُحفظ الإيصالات عند الدفع',
      'التقارير: يُلخَّص الأسبوع كل يوم أحد',
      'الفريق: يرى كل شخص قائمته الخاصة'])),
  compare: both('Two ways to take a booking', 'طريقتان لاستقبال الحجز',
    items(['Question | By phone | Online',
      'When can a visitor book? | In working hours | At any hour',
      'Who writes it down? | A person at the desk | The page itself',
      'How is it confirmed? | If someone calls back | At once']),
    items(['السؤال | بالهاتف | عبر الموقع',
      'متى يمكن الحجز؟ | في ساعات العمل | في أي ساعة',
      'من يسجل الموعد؟ | موظف الاستقبال | الصفحة نفسها',
      'كيف يتم التأكيد؟ | إن عاود أحدهم الاتصال | فورًا'])),
  switch: both('The front desk, before and after', 'الاستقبال قبل وبعد',
    `### Before\n\n${items(['Calls missed while the desk is busy',
      'Times written on paper', 'Reminders sent when someone remembers'])}`
    + `\n\n### After\n\n${items(['Requests arrive at any hour',
      'One list everyone can read', 'Reminders leave on their own'])}`,
    `### قبل\n\n${items(['مكالمات تفوت أثناء انشغال الاستقبال',
      'مواعيد مكتوبة على الورق', 'تذكير يُرسل حين يتذكر أحدهم'])}`
    + `\n\n### بعد\n\n${items(['تصل الطلبات في أي ساعة',
      'قائمة واحدة يقرؤها الجميع', 'التذكير يُرسل تلقائيًا'])}`),
  timeline: both('How we start', 'كيف نبدأ',
    items(['Visit: we watch how the desk works today',
      'Set up: your services and hours go in',
      'Try: your team takes test bookings for a week',
      'Open: the page goes live on the day you choose']),
    items(['الزيارة: نرى كيف يعمل الاستقبال اليوم',
      'الإعداد: نضيف خدماتك وساعات عملك',
      'التجربة: يستقبل فريقك حجوزات تجريبية لأسبوع',
      'الافتتاح: تبدأ الصفحة في اليوم الذي تختاره'])),
  figures: both('What a month looks like', 'كيف يبدو الشهر',
    items(['92% of visits start on a phone',
      '48% of bookings are made after working hours',
      '3× faster to confirm than by phone', '1,200 reminders sent']),
    items(['92% من الزيارات تبدأ من الهاتف',
      '48% من الحجوزات تتم بعد ساعات العمل',
      '3× أسرع في التأكيد من الاتصال', '1,200 تذكير أُرسل'])),
  proof: both('What people said', 'ماذا قال الناس'),
  pricing: both('Plans and prices', 'الباقات والأسعار'),
};

const tag = (en, ar) => ({ en, ar });
const quote = (en, ar, who, whoAr) => ({ quote: tag(en, ar),
  name: tag(who, whoAr), role: tag('Stand-in customer', 'عميل تجريبي'),
  source: 'stand-in', consentedOn: '2026-01-01' });

export const PROOF = { quotes: [
  quote('Stand-in quote: I booked late at night and had my answer before I '
    + 'put the phone down.', 'اقتباس تجريبي: حجزت في وقت متأخر من الليل '
    + 'ووصلني الرد قبل أن أضع الهاتف.', 'A. Stand-in', 'اسم تجريبي'),
  quote('Stand-in quote: the reminder meant I did not have to call anyone.',
    'اقتباس تجريبي: بفضل التذكير لم أحتج إلى الاتصال بأحد.',
    'B. Stand-in', 'اسم تجريبي ثانٍ'),
  quote('Stand-in quote: everything was ready when I walked in.',
    'اقتباس تجريبي: كان كل شيء جاهزًا عند وصولي.', 'C. Stand-in',
    'اسم تجريبي ثالث')] };

const plan = (name, ar, amount, points, more = {}) => ({ name: tag(name, ar),
  amount, per: tag('a month, stand-in price', 'في الشهر، سعر تجريبي'),
  points: { en: points.map((p) => p[0]), ar: points.map((p) => p[1]) },
  ...more });
const BOOK = ['Online booking', 'الحجز عبر الموقع'];
const REMIND = ['Reminders', 'رسائل التذكير'];
const REPORT = ['Weekly report', 'تقرير أسبوعي'];

export const PRICES = { currency: 'AED', source: 'stand-in', plans: [
  plan('Single desk', 'مكتب واحد', 199, [BOOK, REMIND]),
  plan('Team', 'فريق', 449, [BOOK, REMIND, REPORT], { featured: true }),
  plan('Several branches', 'عدة فروع', 1250, [BOOK, REMIND, REPORT,
    ['A list per branch', 'قائمة لكل فرع']])] };

// the lane-b designs, each in the shape its block reads
Object.assign(SECTIONS, sectionsB(both));
