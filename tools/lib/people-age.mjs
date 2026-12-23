// The age of a cast person (4zi) and the word net for adults only. A
// cast person is an adult of 21 or more. These words are the second
// net: the first is the reading step of people-read.mjs, run on every
// prompt that reaches a picture model.
export const MIN_AGE = 21;
const DECADE = { twenties: 20, thirties: 30, forties: 40, fifties: 50,
  sixties: 60, seventies: 70 };
const PART = { early: 2, mid: 5, late: 8 };
const DECADES = new RegExp('\\b(early|mid|late)?[- ]?(twenties|thirties|'
  + 'forties|fifties|sixties|seventies)\\b', 'gi');
const NUMBERS = ('one two three four five six seven eight nine ten eleven '
  + 'twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen '
  + 'twenty').split(' ');
const NUMBER = new RegExp(`\\b(${NUMBERS.join('|')})\\b`, 'gi');

/** Number words and Arabic digits as digits, short vowels dropped. */
const plain = (text) => String(text)
  .replace(/[\u064B-\u0652\u0640]/g, '')
  .replace(/[\u0660-\u0669]/g, (c) => c.charCodeAt(0) - 0x660)
  .replace(NUMBER, (w) => NUMBERS.indexOf(w.toLowerCase()) + 1);

// what has an age and is no person
const THING = 'bakery|counter|shop|store|business|company|firm|building|'
  + 'house|villa|tree|palms?|car|table|cafe|restaurant|brand|office|'
  + 'machine|oven|recipe|rug|carpet|door|wall|tradition|dates?|cheese|'
  + 'honey|oud|wood|beef|meat|vinegar|leather|paper|stock|sign|clock';
const SOMEONE = 'boy|girl|child|kid|man|woman|person|son|daughter|'
  + 'customer|worker|owner|seller|baker|cashier|visitor|guest';
const WORDS_ON = new RegExp('^(?:[- ]+(?!(?:at|in|on|by|near|with|beside|'
  + 'behind)\\b)[a-z]+){0,3}', 'i');
const thingAfter = (rest) => {
  // "a 12-year-old at the counter" is a person: a preposition ends it
  const next = WORDS_ON.exec(rest)[0];
  return new RegExp(`\\b(${THING})\\b`, 'i').test(next)
    && !new RegExp(`\\b(${SOMEONE})s?\\b`, 'i').test(next);
};
const STATED = [
  /\bage[d:]?\s+(\d{1,3})\b/gi,
  /\b(\d{1,3})[- ]?(?:years?[- ]old\b|yrs?[- ]old\b|yo\b|y\/o\b|y\.o\.)/gi,
  /\b(?:man|woman|person) of (\d{1,3})(?=$|[,.;:)]| (?:in|with|and|who)\b)/gi,
  new RegExp('\\b(?:son|daughter|brother|sister|nephew|niece|boy|girl|'
    + 'pupil)(?:,| of)?\\s+(\\d{1,2})\\b(?!\\s*(?:am|pm|:|%|[a-z]))', 'gi'),
  /(?:عمره|عمرها|بعمر|عمر|في سن|يبلغ|تبلغ)(?: من العمر)?\s*(\d{1,3})/g,
];
const ofAThing = (t, m) => (/years?[- ]old|yrs/i.test(m[0])
  && thingAfter(t.slice(m.index + m[0].length)))
  || (/^age/i.test(m[0]) && new RegExp(`\\b(${THING})\\s+$`, 'i')
    .test(t.slice(0, m.index)));

/** Every age the words state of a person, as numbers. */
export function agesIn(text) {
  const t = plain(text);
  return [
    ...STATED.flatMap((re) => [...t.matchAll(re)]
      .filter((m) => !ofAThing(t, m)).map((m) => +m[1])),
    ...[...t.matchAll(DECADES)].map((m) => DECADE[m[2].toLowerCase()]
      + (PART[m[1]?.toLowerCase()] ?? 5))];
}

const YOUNG = new RegExp('\\b(child|children|childlike|kids?|boys?|girls?|'
  + 'teens?|pre-?teens?|tweens?|teenaged?|teenagers?|toddlers?|infants?|'
  + 'newborns?|adolescents?|youngsters?|juveniles?|youths|minors|students?|'
  + 'school ?(boy|girl|child)(ren|s)?|grand(child|children|son|daughter)|'
  + 'little ones?|bab(y|ies)(?![- ](blue|pink|green|yellow|powder|spinach|'
  + 'corn|carrots?|grand))|(a|school|young) pupils?(?! (of (the|his|her)|'
  + 'dilat))|an? (minor|youth)(?=$|[,.;]| (at|in|with|and|who)\\b))\\b', 'i');
const AR = '\\u0621-\\u064A';
const ARABIC = new RegExp(`(?<![${AR}])(?:و|ف)?(?:ال|بال|لل|ل|ب)?`
  + '(طفل(?:ة|ان|ين)?|[أا]طفال|رضيع(?:ة)?|مراهق(?:ة|ين|ون|ات)?|ولد|'
  + '[أا]ولاد|بنت|بنات|صبي(?:ة|ان)?|تلميذ(?:ة|ات)?|تلاميذ|قاصر(?:ين)?|'
  + 'حديث[ةي]? الولادة|(?:طالب(?:ة|ات)?|طلاب)(?= (?:في )?(?:ال)?مدرسة))'
  + `(?:ها|ه|هم|ك|ي)?(?![${AR}])`);
const NOBODY = new RegExp('\\b(no|without)\\s+(young\\s+)?(children|child|'
  + 'kids?|minors?|teenagers?|babies)\\b', 'gi');

/** The word that asks for someone young, or undefined. */
export function youngWord(text) {
  const t = plain(text).replace(NOBODY, '');
  const hit = YOUNG.exec(t) ?? ARABIC.exec(t);
  return hit?.[0] ?? agesIn(t).find((n) => n < MIN_AGE)?.toString();
}

// An instruction that only takes someone out of a picture. It is anchored
// at both ends: anything added, changed or taken off a person, or a second
// instruction, does not match and goes on to the word net.
const OUT = '(?:(?:please|kindly|can you|could you) )*'
  + '(?:remove|erase|delete|take out|clone out|paint out|get rid of) ';
const WHOM = '(?:(?:the|that|this|a|an|both|all) )?'
  + '(?:(?:two|three|2|3|other|second|small|little|young) )*'
  + '(?:child(?:ren)?|kids?|boys?|girls?|bab(?:y|ies)|toddlers?|teenagers?)';
const PART_OF = '(?:background|back|photo(?:graph)?|picture|image|shot|'
  + 'frame|corner|left|right|side|edge)';
const WHERE = '(?: (?:who is |that is )?'
  + '(?:standing|sitting|playing|walking|running))?'
  + '(?: (?:from|in|at|on|of) (?:(?:the|this|my|a) )?'
  + `(?:(?:far|top|bottom|left|right) )?${PART_OF})*`;
const REST = '(?:[,.;]? (?:and )?(?:keep|leave) (?:everything else|the rest)'
  + '(?: (?:the same|unchanged|as it is|untouched))?)?';
const REMOVAL = new RegExp(`^${OUT}${WHOM}${WHERE}${REST}[.!]?$`, 'i');
const AR_REMOVAL = new RegExp('^(?:(?:من فضلك|رجاء|لو سمحت) )?'
  + '(?:احذف|أزل|ازل|امسح|شيل|إزالة|ازالة) '
  + '(?:الطفل|الطفلة|الطفلين|الأطفال|الاطفال|الولد|البنت)'
  + '(?: (?:الصغير|الصغيرة|الصغار))?'
  + '(?: (?:من|في) (?:الخلفية|الصورة|خلفية الصورة))?[.!]?$');

/** Whether the words ask only to remove a person from a picture. Such an
 * edit makes nobody, so it is let through where a picture is given. */
export function removalOnly(text) {
  const t = plain(text).replace(/\s+/g, ' ').trim();
  return REMOVAL.test(t) || AR_REMOVAL.test(t);
}

/** A refusal for age: the order goes on by another way (adult-shot). */
export class AgeRefused extends Error {
  constructor(why) {
    super(`refused: ${why}; adults only`);
    this.underAge = true;
  }
}

/** Refuses words that ask for anyone under age. */
export function adultsOnly(text) {
  const word = youngWord(text);
  if (word !== undefined) throw new AgeRefused(
    `"${word}" asks for someone under ${MIN_AGE}`);
}

/** The one rule for a cast age, for the written design and the casting:
 * a whole number, adults only; no upper age, an elder is cast (4za). */
export const castable = (age) => Number.isInteger(age) && age >= MIN_AGE;

/** The cast age: the written field, or null. */
export function castAge(character, scene = '') {
  adultsOnly(`${scene} ${character.sheet ?? ''}`);
  const { age } = character;
  if (age === undefined) return null;
  if (!castable(age)) {
    throw new AgeRefused(
      `a cast person's age is a whole number from ${MIN_AGE}`);
  }
  return age;
}
