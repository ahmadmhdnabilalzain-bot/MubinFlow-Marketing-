// Is a change nothing but details replaced by placeholders? Whitespace
// is left out of the comparison, so a re-wrapped line still matches.

const NAME = "Lawyer [A-E]|Realtor|Filmmaker|Founder|Adviser|Doctor|"
  + "Comedian|Singer|singer|Designer";
// the text is compared without spaces, so "Lawyer A" is "LawyerA"
const HOLES = new RegExp(
  `\\[(?:phone|email|token|${NAME.replace(/ /g, "")})\\]`, "g");

/** A name: up to six words, each capitalised or Arabic (or a particle).
 * Only the first may start small, as a handle or as a piece of a string
 * wrapped into quoted chunks. */
function isName(gone, before) {
  const words = gone.trim().split(/[\s-]+/);
  return words.length <= 6 && gone.length <= 60 && words.every((w, i) =>
    /^[\p{L}.'’]+$/u.test(w) && (/^[\p{Lu}\p{Lo}]/u.test(w)
      || /^(?:al|bin|de|van)$/.test(w)
      || (i === 0 && (before === '"' || before === "@"))));
}

/** What may have stood where each kind of placeholder stands now. */
const KINDS = {
  phone: (s) => /^\+?[\d\s\-.()]{7,30}$/.test(s),
  email: (s) => /^[^\s@"',]{1,64}@[\w.-]+\.[A-Za-z]{2,}$/.test(s),
  token: (s) => /^(?:mf[a-z]_|eyJ)[\w.-]{8,}$/.test(s),
  name: isName,
};
const LONGEST = 80;

/** The text without whitespace, and where each character came from. */
function squash(t) {
  const at = [];
  let out = "";
  for (let i = 0; i < t.length; i += 1) {
    if (!/\s/.test(t[i])) { out += t[i]; at.push(i); }
  }
  return { out, at };
}
const kindOf = (hole) => ["[phone]", "[email]", "[token]"].includes(hole)
  ? hole.slice(1, -1) : "name";

/** True when `now` is `was` with details swapped for placeholders. */
export function onlyRedacted(was, now) {
  const { out: old, at: from0 } = squash(was), text = squash(now).out;
  const holes = text.match(HOLES) ?? [];
  const parts = text.split(HOLES);
  if (!old.startsWith(parts[0])) return false;
  const dead = new Set();
  const from = (k, at) => {
    if (k === holes.length) return at === old.length;
    if (dead.has(`${k}:${at}`)) return false;
    const hole = holes[k], next = parts[k + 1];
    for (let len = 2; len <= LONGEST; len += 1) {
      const end = at + len;
      if (!old.startsWith(next, end)) continue;
      // the detail as it was written, spaces and all
      const gone = was.slice(from0[at], from0[end - 1] + 1);
      if ((old.slice(at, end) === hole
        || KINDS[kindOf(hole)](gone, old[at - 1]))
        && from(k + 1, end + next.length)) return true;
    }
    dead.add(`${k}:${at}`);
    return false;
  };
  return from(0, parts[0].length);
}
