// Is a change nothing but details replaced by placeholders? Whitespace
// is left out of the comparison, so a re-wrapped line still matches.

const NAME = "Lawyer [A-E]|Realtor|Filmmaker|Founder|Adviser|Doctor|"
  + "Comedian|Singer|singer|Designer";
// the text is compared without spaces, so "Lawyer A" is "LawyerA"
const HOLES = new RegExp(
  `\\[(?:phone|email|token|${NAME.replace(/ /g, "")})\\]`, "g");

// Capitalised words that stand beside a name and are not part of it.
const BESIDE = new Set(("monday tuesday wednesday thursday friday saturday "
  + "sunday january february march july august september october november "
  + "december dubai dhabi sharjah ajman fujairah emirates uae ramadan eid "
  + "the our your their ask call email contact write visit see meet today "
  + "tomorrow yesterday and or but with says said at on in from by then")
  .split(" "));
// a full stop inside a name belongs to an initial or a title
const SHORT = /^(\p{Lu}|Dr|Mr|Mrs|Ms|Prof|Eng|St)\.$/u;

/** Whether `word` is one the file also writes small, or one that only
 * stands beside names. */
const ordinary = (word, small) => {
  const w = word.toLowerCase().replace(/\.$/, "");
  return BESIDE.has(w) || small.has(w);
};

/** A name: up to six words, each capitalised or Arabic (or a particle),
 * within one paragraph and one sentence. Only the first may start small,
 * as a handle or as a piece of a string wrapped into quoted chunks. */
function isName(gone, before, small) {
  const words = gone.trim().split(/[\s-]+/);
  if (/\n\s*\n/.test(gone) || words.slice(0, -1).some((w) =>
    w.endsWith(".") && !SHORT.test(w))) return false;
  return words.length <= 6 && gone.length <= 60 && words.every((w, i) => {
    if (!/^[\p{L}.'’]+$/u.test(w)) return false;
    if (/^(?:al|bin|de|van)$/.test(w)) return true;
    if (i === 0 && (before === '"' || before === "@")) return true;
    return /^[\p{Lu}\p{Lo}]/u.test(w) && !ordinary(w, small);
  });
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
  const small = new Set(was.match(/(?<!\p{L})\p{Ll}[\p{L}'’]*/gu) ?? []);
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
        || KINDS[kindOf(hole)](gone, old[at - 1], small))
        && from(k + 1, end + next.length)) return true;
    }
    dead.add(`${k}:${at}`);
    return false;
  };
  return from(0, parts[0].length);
}
