// STAND-IN content for the lane-a section designs: the same invented
// words in the shape each design reads, in English and Arabic.

const list = (t) => t.map((x) => `- ${x}`).join('\n\n');
const chaps = (t) => t.map(([h, p]) => `### ${h}\n\n${p}`).join('\n\n');

const FACTS = { en: ['Open six days', 'Arabic and English',
  'Booked online', 'Same-week visits'],
ar: ['مفتوح ستة أيام', 'بالعربية والإنجليزية', 'الحجز عبر الموقع',
  'زيارات خلال الأسبوع'] };
const TILES = { en: ['Booking: visitors choose a time without calling',
  'Reminders: a message goes out the day before',
  'Records: each visit is kept with its notes',
  'Payments: receipts are filed as they are paid',
  'Reports: the week is summed up each Sunday',
  'Team: each person sees their own list'],
ar: ['الحجز: يختار الزائر الموعد دون اتصال',
  'التذكير: تُرسل رسالة قبل الموعد بيوم',
  'السجلات: تُحفظ كل زيارة مع ملاحظاتها',
  'المدفوعات: تُحفظ الإيصالات عند الدفع',
  'التقارير: يُلخَّص الأسبوع كل يوم أحد',
  'الفريق: يرى كل شخص قائمته الخاصة'] };
const CHAPTERS = { en: [['Choose a time', 'Pick a free slot from the week. '
  + 'The page shows only what is still open.'], ['Get the confirmation',
  'A message arrives with the day, the place and what to bring.'],
['Arrive and be seen', 'Your details are already at the desk, so nothing '
  + 'is filled in twice.'], ['Leave with a plan', 'The next step is written '
  + 'down before you go, with its date.']],
ar: [['اختر الموعد', 'اختر وقتًا متاحًا من الأسبوع. تعرض الصفحة المواعيد '
  + 'المفتوحة فقط.'], ['استلم التأكيد',
  'تصلك رسالة فيها اليوم والمكان وما يجب إحضاره.'],
['احضر واستلم خدمتك', 'بياناتك جاهزة عند الاستقبال، فلا تملأ شيئًا مرتين.'],
['غادر ومعك خطة', 'تُكتب الخطوة التالية مع تاريخها قبل أن تغادر.']] };
const TABLE = { en: ['Question | By phone | Online',
  'When can a visitor book? | In working hours | At any hour',
  'Who writes it down? | A person at the desk | The page itself',
  'How is it confirmed? | If someone calls back | At once'],
ar: ['السؤال | بالهاتف | عبر الموقع',
  'متى يمكن الحجز؟ | في ساعات العمل | في أي ساعة',
  'من يدوّنه؟ | موظف الاستقبال | الصفحة نفسها',
  'كيف يُؤكَّد؟ | إن عاود أحد الاتصال | فورًا'] };

const SHAPES = {
  facts: (l) => list(FACTS[l]),
  tiles: (l) => list(TILES[l]),
  chapters: (l) => chaps(CHAPTERS[l]),
  table: (l) => list(TABLE[l]),
};

/** The designs by the shape they read, with each one's stand-in title. */
export const GROUPS = {
  facts: ['aperture', 'louvres', 'horizon', 'depth-type', 'crosscurrent',
    'plinth', 'cube', 'slices', 'arc', 'mirror'],
  chapters: ['deck', 'filmstrip', 'spine', 'splitflap', 'tunnel', 'dial'],
  tiles: ['lens-rows', 'floor-tiles', 'strips', 'stage-tabs', 'plates',
    'hub', 'coverflow', 'columns', 'fan', 'index-peek'],
  table: ['faceoff', 'flipcards', 'lens-toggle', 'podium'],
};
/** The ones that show the order's own screen. */
export const SCREENED = ['plinth', 'cube', 'slices', 'arc', 'mirror'];

const HEADS = { facts: ['Open for the week ahead', 'جاهزون للأسبوع القادم'],
  chapters: ['From request to visit', 'من الطلب إلى الزيارة'],
  tiles: ['Everything in one place', 'كل شيء في مكان واحد'],
  table: ['Two ways to take a booking', 'طريقتان لاستقبال الحجز'] };

/** `lead`: { en, ar }, the opening paragraph every section carries. */
export const sectionsA = (lead) => Object.fromEntries(Object.entries(GROUPS)
  .flatMap(([shape, ids]) => ids.map((id) => [id, {
    en: [`## ${HEADS[shape][0]}`, lead.en, SHAPES[shape]('en')].join('\n\n'),
    ar: [`## ${HEADS[shape][1]}`, lead.ar, SHAPES[shape]('ar')].join('\n\n'),
  }])));
