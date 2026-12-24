// The dialect a client asked for, in words on screen and captions
// (4rh, 4um), read from their answer on the content language.
const KINDS = 'emirati|khaleej[iy]?|gulf|egyptian|masri|levantine|shami'
  + '|syrian|lebanese|jordanian|palestinian|iraqi|saudi|najdi|hejazi'
  + '|moroccan|yemeni|sudanese';
const NO_DIALECT = new RegExp(`\\b(?:no|not|without)\\s+(?:(?:a|any|the|`
  + `in)\\s+)?(?:(?:${KINDS})\\s+)?(?:dialect|slang|${KINDS})\\b`, 'gi');
const DIALECT = new RegExp(`(?:(?:\\b(?:${KINDS})\\s+)?\\b(?:dialect|`
  + `slang|colloquial)|\\b(?:${KINDS})\\s+(?:arabic|accent|style))|\\bin\\s+`
  + `(?:emirati|khaleeji|masri|egyptian)\\b(?!\\s+(?:dialect|slang|`
  + 'colloquial|arabic|accent))'
  // "dialect", "colloquial" and "in Emirati, Gulf, Egyptian" in Arabic
  + '|\u0644\u0647\u062c\u0629|\u0639\u0627\u0645\u064a\u0629'
  + '|\u0628\u0627\u0644(?:\u0625\u0645\u0627\u0631\u0627\u062a\u064a'
  + '|\u062e\u0644\u064a\u062c\u064a|\u0645\u0635\u0631\u064a)', 'i');

/** Whether the words ask for formal Arabic, or for no dialect. */
export const formalAsked = (text) => typeof text === 'string'
  && /\bformal\b|\bmsa\b|modern standard|fus.?ha|no dialect|\u0641\u0635\u062d/i
    .test(text);

/** The dialect typed in the form's own dialect box, or undefined. */
export function dialectTyped(text) {
  const t = String(text ?? '').trim();
  return !t || formalAsked(t) || /^(?:none|no)$/i.test(t) ? undefined : t;
}

/** The words that ask for a dialect, or undefined. */
export function dialectAsked(text) {
  if (typeof text !== 'string') return undefined;
  return text.replace(NO_DIALECT, ' ').match(DIALECT)?.[0];
}

/** Why an order that asked for a dialect waits; undefined with none.
 * The Arabic gate judges formal Arabic only, so nothing is written. */
export const dialectHold = (dialect) => dialect ? `You asked for `
  + `"${dialect}". Our Arabic check can only judge formal Modern Standard `
  + 'Arabic today, so this order is held: nothing is written or charged. '
  + 'To go on, choose formal Arabic.' : undefined;

/** Throws the hold for an order with Arabic and a dialect. */
export function refuseDialect(dialect, langs) {
  if (dialect && langs.includes('ar')) throw new Error(dialectHold(dialect));
}
