// LEDGER 5bf: the languages of an order are the ones the client chose.
// Nothing here assumes, adds or drops a language: no answer is an error.
import fs from 'node:fs';

const WORDS = [['en', /english/i], ['ar', /arabic/i]];

/** The languages the order or the brief names, once each. */
export const inScope = (names = []) => [...new Set(
  Array.isArray(names) ? names : [])];

/** The answer the signed chat intake holds to the language question. */
function intakeAnswer(order) {
  if (order?.intake?.kind !== 'chat' || !order.intake.file) return '';
  const intake = JSON.parse(fs.readFileSync(order.intake.file, 'utf8'));
  const l = intake.floor?.language;
  return String(l?.value ?? l ?? '');
}

/** The order's languages, else the client's answer at intake. */
export function orderLanguages(order) {
  const said = inScope(order?.languages);
  if (said.length) return said;
  const answer = intakeAnswer(order);
  const heard = WORDS.filter(([, re]) => re.test(answer)).map(([c]) => c);
  if (heard.length) return heard;
  throw new Error('the client has not said which language the order '
    + 'is in (5bf): ask before work starts');
}
