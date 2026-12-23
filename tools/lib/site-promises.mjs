// Words no page may hold unless the signed documents state them: a time
// promise about replies, singular address in Arabic, a rival's name, a
// result or staffing promise, a narrowing to small businesses. Pure.
const re = (...parts) => new RegExp(parts.join(''), 'i');
const SAYS = '\\b(?:reply|replies|respond\\w*|answer\\w*|get back|contact you'
  + '|call you|hear from us)\\b';
const TIME = [
  re(SAYS, '[^.\\n]*\\b(?:within|in|by|same|next)\\b[^.\\n]*',
    '\\b(?:minutes?|hours?|days?|week)\\b'),
  re(SAYS, '[^.\\n]*\\b(?:immediately|instantly|promptly|quickly|24\\/7)\\b'),
  re('\\b(?:same|next)[- ](?:business |working )?day (?:reply|response)\\b'),
  re('(?:نرد|الرد|نجيب|نتواصل|يتواصل)[^.\\n]*',
    '(?:خلال|في غضون|فور[اًًا]|بسرعة|نفس اليوم|اليوم نفسه)'),
];
/** "you" as one person: the sheet's rule is plural, to the business. */
const SINGULAR = re('(?<![\\u0621-\\u064A])[وف]?',
  '(?:عليك|لك|إليك|معك|نشاطك|عملك|شركتك|فريقك)(?![\\u0621-\\u065F])');
const RESULT = re('\\bguarantee\\w*|\\bfewer (?:staff|employees|people)\\b',
  '|\\b(?:double|triple) your\\b');
const SMALL = /\b(?:SMEs?|small businesses|small companies)\b/i;

const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** [what, matched words] for each such word `text` holds unsigned. */
export function promiseFaults(text, facts) {
  const signed = JSON.stringify(facts ?? {});
  const rivals = (facts?.rivals ?? []).map((n) =>
    ['a rival named', new RegExp(`\\b${esc(n)}\\b`, 'i')]);
  return [...TIME.map((re) => ['a time promise', re]),
    ['singular address in Arabic', SINGULAR], ['a promise of a result', RESULT],
    ['a narrowing to small businesses', SMALL], ...rivals]
    .map(([what, re]) => [what, re.exec(text)?.[0]])
    .filter(([what, m]) => m && !(what !== 'a rival named'
      && signed.includes(m)));
}
