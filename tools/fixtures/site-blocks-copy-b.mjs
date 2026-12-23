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

const WORDED = [
  [['team-spines', 'team-roster', 'team-plates'], 'Who you will meet',
    'من ستقابل', ...PEOPLE],
  [['steps-fold', 'steps-track', 'steps-dial'], 'How it goes', 'كيف تسير',
    ...STEPS],
  [['steps-tunnel'], 'Three stages', 'ثلاث مراحل', ...STAGES, parts]];
export { SHAPES, parts, list, WORDED };
