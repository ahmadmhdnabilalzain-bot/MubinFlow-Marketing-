// LEDGER 4rs: English and Arabic are in scope of every website order,
// by default, in the intake, the brief and the build. Only a third
// language is an extra. Nothing here removes either of the two.
export const DEFAULT_LANGUAGES = ['en', 'ar'];

/** The languages in scope: English and Arabic always, then any extra
 * the order or the brief names, once each. */
export const inScope = (names = []) => [...new Set([
  ...DEFAULT_LANGUAGES, ...(Array.isArray(names) ? names : [])])];

/** The extra languages: those beyond English and Arabic. */
export const extraLanguages = (names = []) => inScope(names)
  .filter((n) => !DEFAULT_LANGUAGES.includes(n));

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
