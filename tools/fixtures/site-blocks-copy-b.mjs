// STAND-IN words for the lane-b designs: invented, no fact about anyone.
const list = (rows) => rows.map((t) => `- ${t}`).join('\n\n');
const parts = (rows) => rows.map(([h, p]) => `### ${h}\n\n${p}`)
  .join('\n\n');

/** [english heading, arabic heading, english body, arabic body] */
const SHAPES = {
  none: ['', ''],
};

export function sectionsB(both) {
  const filed = (en, ar) => both(en, ar);
  const out = {};
  for (const id of ['ledger', 'stairs', 'matrix', 'fan', 'choose']) {
    out[`price-${id}`] = filed('Plans and prices', 'الباقات والأسعار');
  }
  for (const id of ['stack', 'spotlight', 'plane', 'marker']) {
    out[`proof-${id}`] = filed('What people said', 'ماذا قال الناس');
  }
  const worded = (ids, en, ar, en2, ar2, make = list) => ids.forEach((id) => {
    out[id] = both(en, ar, make(en2), make(ar2));
  });
  WORDED.forEach(([ids, ...rest]) => worded(ids, ...rest));
  return out;
}

const PEOPLE = [['Front desk: greets you and books the next visit',
  'Lead adviser: plans the work with you',
  'Field team: carries it out on the day',
  'Accounts: sends the receipt and answers about it'],
['الاستقبال: يرحب بك ويحجز الزيارة القادمة',
  'المستشار الأول: يخطط العمل معك',
  'الفريق الميداني: ينفذه في يومه',
  'الحسابات: ترسل الإيصال وتجيب عن أسئلته']];
const STEPS = [['Ask: tell us what you need in a few lines',
  'Meet: we look at it with you', 'Agree: you get the plan and the price',
  'Start: work begins on the day you chose',
  'Review: we check it together afterwards'],
['اسأل: أخبرنا بما تحتاج في أسطر قليلة', 'نلتقي: ننظر في الأمر معك',
  'نتفق: تصلك الخطة والسعر', 'نبدأ: يبدأ العمل في اليوم الذي اخترته',
  'نراجع: نتحقق معًا بعد ذلك']];
const STAGES = [[['Listen', 'We hear how the work runs today.'],
  ['Shape', 'We draw the plan and you change it.'],
  ['Deliver', 'The work is done in the order you agreed.']],
[['الاستماع', 'نسمع كيف يسير العمل اليوم.'],
  ['التصميم', 'نرسم الخطة وتعدلها أنت.'],
  ['التنفيذ', 'يُنجز العمل بالترتيب المتفق عليه.']]];

const NUMBERS = [['92% of visits start on a phone',
  '48% of bookings are made after working hours',
  '65% of visitors come back within a month'],
['92% من الزيارات تبدأ من الهاتف',
  '48% من الحجوزات تتم بعد ساعات العمل',
  '65% من الزوار يعودون خلال شهر']];
const HOURS = [['Sunday to Thursday | 9:00 to 18:00', 'Friday | 14:00 to 20:00',
  'Saturday | 10:00 to 16:00', 'Public holidays | Closed'],
['الأحد إلى الخميس | 9:00 إلى 18:00', 'الجمعة | 14:00 إلى 20:00',
  'السبت | 10:00 إلى 16:00', 'العطلات الرسمية | مغلق']];
const PLACES = [['North desk | Stand-in street, by the park',
  'Harbour desk | Stand-in quay, ground floor',
  'Old town desk | Stand-in lane, first floor'],
['المكتب الشمالي | شارع تجريبي بجانب الحديقة',
  'مكتب الميناء | رصيف تجريبي، الطابق الأرضي',
  'مكتب البلدة القديمة | زقاق تجريبي، الطابق الأول']];
const ROOMS = [[['North desk', 'Stand-in words about the first place.'],
  ['Harbour desk', 'Stand-in words about the second place.'],
  ['Old town desk', 'Stand-in words about the third place.']],
[['المكتب الشمالي', 'كلمات تجريبية عن المكان الأول.'],
  ['مكتب الميناء', 'كلمات تجريبية عن المكان الثاني.'],
  ['مكتب البلدة القديمة', 'كلمات تجريبية عن المكان الثالث.']]];
const ASKED = [[['Do I need to book?', 'You can, and it saves waiting.'],
  ['What should I bring?', 'Only what your message lists.'],
  ['Can I change the time?', 'Yes, from the link in your message.'],
  ['Which languages?', 'English and Arabic.']],
[['هل أحتاج إلى حجز؟', 'يمكنك ذلك، وهو يوفر الانتظار.'],
  ['ماذا أحضر معي؟', 'ما تذكره رسالتك فقط.'],
  ['هل يمكنني تغيير الموعد؟', 'نعم، من الرابط في رسالتك.'],
  ['ما اللغات المتاحة؟', 'العربية والإنجليزية.']]];
const SEND = [['What you need, in a few lines', 'The day that suits you',
  'How we should answer you'],
['ما تحتاج إليه في أسطر قليلة', 'اليوم الذي يناسبك', 'طريقة الرد عليك']];
const TICKET = [['Visit | First consultation', 'Length | Half an hour',
  'Where | At our desk or by phone'],
['الزيارة | استشارة أولى', 'المدة | نصف ساعة',
  'المكان | في مكتبنا أو بالهاتف']];
const CHANNELS = [['Phone: call the front desk', 'Message: write at any hour',
  'Visit: walk in during opening hours'],
['الهاتف: اتصل بالاستقبال', 'الرسائل: اكتب في أي ساعة',
  'الزيارة: تفضل خلال ساعات العمل']];

const WORDED = [
  [['numbers-drums', 'numbers-pillars', 'numbers-bands'],
    'A month in figures', 'شهر بالأرقام', ...NUMBERS],
  [['hours-week', 'hours-board'], 'When we are open', 'مواعيد العمل',
    ...HOURS],
  [['places-signpost'], 'Where to find us', 'أين تجدنا', ...PLACES],
  [['places-doors'], 'Our places', 'أماكننا', ...ROOMS, parts],
  [['faq-turn', 'faq-talk', 'faq-drawers'], 'Asked often',
    'أسئلة متكررة', ...ASKED, parts],
  [['enquire-envelope'], 'Write to us', 'راسلنا', ...SEND],
  [['enquire-ticket'], 'Book a first visit', 'احجز زيارة أولى', ...TICKET],
  [['enquire-channels'], 'Reach us', 'تواصل معنا', ...CHANNELS],
  [['close-horizon', 'close-drapes', 'close-stack'], 'Ready when you are',
    'جاهزون متى شئت', ...SEND],
  [['team-spines', 'team-roster', 'team-plates'], 'Who you will meet',
    'من ستقابل', ...PEOPLE],
  [['steps-fold', 'steps-track', 'steps-dial'], 'How it goes', 'كيف تسير',
    ...STEPS],
  [['steps-tunnel'], 'Three stages', 'ثلاث مراحل', ...STAGES, parts]];
export { SHAPES, parts, list, WORDED };
