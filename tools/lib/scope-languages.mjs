// LEDGER 5bf: the languages of an order are the ones the client chose.
// Nothing here assumes, adds or drops a language.
import fs from 'node:fs';

const WORDS = [['en', /english/i], ['ar', /arabic/i]];

/** The languages the order or the brief names, once each. */
export const inScope = (names = []) => [...new Set(
  Array.isArray(names) ? names : [])];

/** The answer a signed intake holds to the language question. */
export const answerIn = (intake) => {
  const l = intake?.floor?.language;
  return String(l?.value ?? l ?? '');
};

/** The language codes an answer names. */
export const languagesIn = (answer) => WORDS
  .filter(([, re]) => re.test(answer)).map(([c]) => c);

/** The answer the signed chat intake of an order holds. */
function intakeAnswer(order) {
  if (order?.intake?.kind !== 'chat' || !order.intake.file) return '';
  return answerIn(JSON.parse(fs.readFileSync(order.intake.file, 'utf8')));
}

/** The order's languages, else the client's answer at intake; empty
 * when the order records neither. */
export function answeredLanguages(order) {
  const said = inScope(order?.languages);
  if (said.length) return said;
  return languagesIn(intakeAnswer(order));
}

/** The order's languages; an order with no answer is not worked on. */
export function orderLanguages(order) {
  const said = answeredLanguages(order);
  if (said.length) return said;
  throw new Error('the client has not said which language the order is '
    + 'in (5bf): a signed intake holds the answer, or record it with '
    + 'init --languages');
}

const CODES = /^[a-z]{2,3}(,[a-z]{2,3})*$/;

/** Why `--languages` cannot be recorded; [] when it can or is absent. */
export function languageOptionProblems(said, signed) {
  if (said === undefined) return [];
  if (signed) {
    return ['--languages is for an order with no signed intake: the '
      + 'intake holds the client\'s answer'];
  }
  return typeof said === 'string' && CODES.test(said) ? []
    : ['--languages takes the client\'s answer as codes, for example '
      + 'en,ar'];
}
