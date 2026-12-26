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
const WHOLE = new RegExp('^((i )?(could not|couldn\'t|cannot|can\'t|did not|'
  + 'didn\'t|have not|was unable to|am unable to) (see|open|view|read|load|'
  + 'look( at)?|check)( (it|this|that|them|anything))?( at all)?|'
  + '(i )?(saw|seen) nothing|nothing (loaded|was shown|was sent)|'
  + '(أنا )?((لم أتمكن من|لا أستطيع) (رؤيت|فتح)(ها|ه)|'
  + 'لم أر(ها|ه| شيئا?ً?)?|لم أنظر|لم يظهر شيء|لا أرى شيئا?ً?))$', 'i');
const LEAD = /^(yes|no)\b\s*(\([a-z]+\))?\s*[-:\u2013]\s*/i;

export const unjudged = (words) => SAID.test(words) || WHOLE.test(words
  .replace(LEAD, '').replace(/[.!\u06d4\s]+$/, ''));
