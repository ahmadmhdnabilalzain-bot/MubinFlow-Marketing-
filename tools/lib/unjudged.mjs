// A sector bar point whose words say it was never judged is no answer to
// the point: neither a yes nor a fault (LEDGER 5af).

/** Words anywhere that say the point was not judged. */
const SAID = new RegExp('\\b(judged nothing|(not|never) judged|(did not|'
  + 'didn\'t|could not|couldn\'t|cannot|can\'t|unable to) (judge|(see|open|'
  + 'read|view) (the|this|any) (piece|work|pages?|picture|file|site)))\\b|'
  + 'لم أحكم|لم يتم الحكم|لم أتمكن من (رؤية|فتح|الحكم)|لا أستطيع (رؤية|الحكم)',
'i');
/** The whole of a yes or no that only says nothing was seen. A sentence
 * that names what is missing is a finding and is not matched. */
const WHOLE = new RegExp(`^(${[
  '(i )?(could not|couldn\'t|cannot|can not|can\'t|did not|didn\'t|have not|'
    + '(was|am) (unable|not able) to) ?(see|open|view|read|load|look( at)?|'
    + 'check)( (it|this|that|them|anything|the (piece|file)))?( at all)?',
  '(i )?(saw|seen) nothing', 'nothing (loaded|was shown|was sent)',
  'no (file|image|picture|attachment) (was|is) (attached|sent|provided|shown)',
  '(the )?(file|image|picture|attachment) (would not|did not|didn\'t|'
    + 'won\'t|failed to) (open|load)( for me)?',
  '(أنا )?(لم أتمكن من|لا أستطيع) (رؤيت|فتح)(ها|ه)',
  '(أنا )?لم أر(ها|ه| شيئا?ً?| القطعة| العمل| الملف)?',
  '(أنا )?(لم أنظر|لم يظهر شيء|لا أرى شيئا?ً?)',
  'تعذ[ّ]?ر( علي[ّ]?)? (فتح|عرض|قراءة) (الملف|الصورة|القطعة)',
].join('|')})$`, 'i');
const LEAD = /^(yes|no)\b\s*(\([a-z]+\))?\s*[-:\u2013]\s*/i;

export const unjudged = (words) => SAID.test(words) || WHOLE.test(words
  .replace(LEAD, '').replace(/[.!\u06d4\s]+$/, ''));
