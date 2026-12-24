// The ruling of 24 December (org/settled/README.md): no generated person
// wears Emirati national dress or is presented as Emirati, and no
// generated voice speaks Emirati dialect. A client may supply their own
// Emirati people. Words that refuse a garment ("no kandura") pass.
import { dialectIn } from './dialect-markers.mjs';

const GARMENT = 'kand(?:o|oo)?u?rah?s?|ghutras?|gutras?|agals?|iqals?|'
  + 'abayas?|shaylas?|shailas?|national dress';
const NEGATED = new RegExp('\\b(?:no|not|without|never)\\s+(?:(?:a|an|'
  + `the|any)\\s+)?(?:(?:white|black|emirati)\\s+)?(?:${GARMENT})\\b`, 'gi');
const WORN = new RegExp(`\\b(?:${GARMENT})\\b|كندور|غترة|عقال|عباي|شيلة`, 'i');
const PEOPLE = 'man|woman|men|women|person|people|family|families|boy|'
  + 'girl|couple|father|mother|owner|chef|baker|barista|host|guest|'
  + 'customer|client|business(?:man|woman)|shopper|citizen|national|'
  + 'model|presenter|employee|worker|colleague';
// words that may stand between "Emirati" and the person
const BETWEEN = '(?:(?:young|old|elderly|little|local|male|female)\\s+)*';
const AS_EMIRATI = new RegExp(`\\bemiratis?\\s+${BETWEEN}(?:${PEOPLE})s?\\b|`
  + `\\b(?:${PEOPLE})s?\\s+(?:is|who is|an?)\\s+emirati\\b|`
  + '(?:رجل|امرأة|عائلة|شاب|شابة) (?:إماراتي|إماراتية)', 'i');
const SPOKEN = new RegExp('\\bemirati\\s+(?:arabic|dialect|accent|voice|'
  + 'slang)\\b|\\b(?:in|speaks?|speaking)\\s+emirati\\b|'
  + '(?:اللهجة|لهجة) (?:ال)?إماراتية', 'i');
// the markers of dialect-markers.mjs that are Gulf speech
const GULF = ['alhin', 'hathi', 'shlon', 'wayid'];

/** Why words ask for a person in national dress; '' when they do not. */
export function nationalDressFault(text) {
  const rest = String(text).replace(NEGATED, ' ');
  if (!WORN.test(rest) && !AS_EMIRATI.test(rest)) return '';
  return 'Emirati national dress is for Emirati citizens: no generated '
    + 'person wears it or is presented as Emirati';
}

/** Why words ask for a generated Emirati voice; '' when they do not. */
export function emiratiVoiceFault(text) {
  const gulf = dialectIn(String(text)).some((id) => GULF.includes(id));
  if (!gulf && !SPOKEN.test(String(text))) return '';
  return 'no generated voice speaks Emirati dialect';
}

/** Both rules, for the words of a picture or a film. */
export const emiratiFault = (text) =>
  nationalDressFault(text) || emiratiVoiceFault(text);
