// LEDGER 5bf: the languages of an order are the ones the client chose.
// Nothing here assumes, adds or drops a language.
import fs from 'node:fs';
import { mustRead } from './named-intake.mjs';

const WORDS = [['en', /english/i], ['ar', /arabic/i]];

/** Facts that name no language are a two-language site's. */
export const wants = (f, code) => (f.languages ?? ['en', 'ar'])
  .includes(code);

/** A text by code, holding the chosen languages only. */
export const byCode = (f, en, ar) => Object.fromEntries(
  [['en', en], ['ar', ar]].filter(([code]) => wants(f, code)));

/** A by-code text cut to the chosen languages, its order kept. */
export const chosenOf = (f, map) => Object.fromEntries(Object.entries(map)
  .filter(([code]) => wants(f, code)));

/** The chosen languages, as a sentence names them. */
export const tongues = (f) => Object.values(chosenOf(f,
  { en: 'English', ar: 'Arabic' })).join(' and ');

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
export function intakeAnswer(order) {
  mustRead(order);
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
export function languageFlagProblems(said, signed) {
  if (said === undefined) return [];
  if (signed) {
    return ['--languages is for an order with no signed intake: the '
      + 'intake holds the client\'s answer'];
  }
  return typeof said === 'string' && CODES.test(said) ? []
    : ['--languages takes the client\'s answer as codes, for example '
      + 'en,ar'];
}

// LEDGER 5bf: we build English and Arabic. A language the client names
// beyond them is told so before payment: not dropped, none added.
const UNBUILT = [['French', /french|fran[cç]ais|فرنسي/i],
  ['Hindi', /hindi|هندي/i], ['Urdu', /urdu|أردو|اردو/i],
  ['Russian', /russian|روسي/i], ['German', /german|deutsch|ألماني/i],
  ['Spanish', /spanish|espa[nñ]ol|إسباني|اسباني/i],
  ['Chinese', /chinese|mandarin|صيني/i],
  ['Persian', /persian|farsi|فارسي/i],
  ['Tagalog', /tagalog|filipino/i], ['Malayalam', /malayalam/i],
  ['Turkish', /turkish|تركي/i], ['Italian', /italian|إيطالي/i],
  ['Portuguese', /portuguese|برتغالي/i], ['Korean', /korean|كوري/i],
  ['Japanese', /japanese|ياباني/i], ['Bengali', /bengali|bangla/i],
  ['Tamil', /tamil/i]];

/** The languages an answer names that no site of ours is built in. */
export const unbuiltLanguages = (answer) => UNBUILT
  .filter(([, re]) => re.test(String(answer ?? ''))).map(([name]) => name);
