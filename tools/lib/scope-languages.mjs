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
