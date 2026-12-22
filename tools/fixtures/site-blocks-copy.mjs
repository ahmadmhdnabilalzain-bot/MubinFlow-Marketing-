// STAND-IN content for the section blocks: an invented business, written
// only to prove and picture the blocks. No figure here is a fact about
// anyone. Each entry is one "## " section in the shape its block reads,
// in English and Arabic.
// Every section opens with its 40 to 60 words, as the copy gate asks.
const EN = 'These are stand-in words, written only to picture the layout. '
  + 'They describe no real business and state no real fact. A real page '
  + 'carries the client\'s signed words here, set in the client\'s own '
  + 'colours, in English and in Arabic, and the layout wraps to fit '
  + 'however long they are.';
const AR = 'هذه كلمات تجريبية كُتبت لعرض التصميم فقط. لا تصف أي نشاط حقيقي '
  + 'ولا تذكر أي حقيقة. تحمل الصفحة الفعلية هنا كلمات العميل المعتمدة، '
  + 'بألوان العميل نفسه، بالعربية وبالإنجليزية، ويلتف التصميم ليناسبها مهما '
  + 'كان طولها، دون أن يقص منها شيئًا أو يخفيه عن الزائر في أي شاشة.';

export { AR, EN };

export const SECTIONS = {
  figures: {
    en: `## What a month looks like\n\n${EN}\n\n` + '- 92% of visits start on a phone\n\n'
      + '- 48% of bookings are made after working hours\n\n'
      + '- 3× faster to confirm than by phone\n\n- 1,200 reminders sent',
    ar: `## كيف يبدو الشهر\n\n${AR}\n\n` + '- 92% من الزيارات تبدأ من الهاتف\n\n- 48% من الحجوزات تتم بعد '
      + 'ساعات العمل\n\n- 3× أسرع في التأكيد من الاتصال\n\n'
      + '- 1,200 تذكير أُرسل',
  },
};
