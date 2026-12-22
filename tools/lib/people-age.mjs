// The age of a cast person (4zi): a field of the cast, set by the seat,
// else a real age phrase in its words, never any number in the prose. A
// cast person is an adult of 21 or more; a child or a teenager is
// refused, in words or numbers, before any paid call.
export const MIN_AGE = 21;
const DECADE = { twenties: 20, thirties: 30, forties: 40, fifties: 50,
  sixties: 60, seventies: 70 };
const PART = { early: 2, mid: 5, late: 8 };
const PHRASES = [/\baged (\d{1,3})\b/gi,
  /\b(\d{1,3})[- ]years?[- ]old\b/gi,
  /\b(?:man|woman|person) of (\d{1,3})(?=$|[,.;:)]| (?:in|with|and|who)\b)/gi];
const DECADES = new RegExp('\\b(early|mid|late)?[- ]?(twenties|thirties|'
  + 'forties|fifties|sixties|seventies)\\b', 'gi');
const YOUNG = new RegExp('\\b(child|children|kids?|boys?|girls?|teens?|'
  + 'teenaged?|teenagers?|toddlers?|bab(y|ies)|infants?|minors?|'
  + 'school ?(boy|girl|child)(ren|s)?)\\b', 'i');

/** Every age the words state, as numbers. */
export const agesIn = (text) => [
  ...PHRASES.flatMap((re) => [...text.matchAll(re)].map((m) => +m[1])),
  ...[...text.matchAll(DECADES)].map((m) => DECADE[m[2].toLowerCase()]
    + (PART[m[1]?.toLowerCase()] ?? 5))];

/** Refuses words that ask for anyone under age. */
export function adultsOnly(text) {
  const young = YOUNG.exec(text);
  const low = agesIn(text).find((n) => n < MIN_AGE);
  if (young || low !== undefined) throw new Error(`refused: "${
    young?.[0] ?? low}" asks for someone under ${MIN_AGE}; adults only`);
}

/** The cast age: the field, else the words, else null. */
export function castAge(character, scene = '') {
  adultsOnly(`${scene} ${character.sheet ?? ''}`);
  const { age } = character;
  // the written scene is deliberate; the sheet's age is drawn from a hash
  if (age === undefined) return agesIn(scene)[0]
    ?? agesIn(`${character.sheet ?? ''}`)[0] ?? null;
  if (!Number.isInteger(age) || age < MIN_AGE || age > 100) throw new Error(
    `refused: a cast person's age is a whole number from ${MIN_AGE}`);
  return age;
}
