// Is a change nothing but details replaced by placeholders? What is left
// is compared word for word; only the run of whitespace between two words
// may differ, so a re-wrapped line still matches.

const NAME = "Lawyer [A-E]|Realtor|Filmmaker|Founder|Adviser|Doctor|"
  + "Comedian|Singer|singer|Designer";
const HOLES = new RegExp(`\\[(?:phone|email|token|${NAME})\\]`, "g");

const flat = (s) => s.replace(/\s+/g, " ").trim();

/** What may have stood where each kind of placeholder stands now. A name
 * is one the caller lists, whole: nothing else can tell a name from the
 * word beside it, in English or in Arabic. */
const KINDS = {
  phone: (s) => /^\+?[\d\s\-.()]{7,30}$/.test(s),
  email: (s) => /^[^\s@"',]{1,64}@[\w.-]+\.[A-Za-z]{2,}$/.test(s),
  token: (s) => /^(?:mf[a-z]_|eyJ)[\w.-]{8,}$/.test(s),
  name: (s, names) => names.has(flat(s)),
};
const LONGEST = 80;

/** The text with each run of whitespace as one space, and where each
 * character came from. */
function squash(t) {
  const at = [];
  let out = "";
  for (let i = 0; i < t.length; i += 1) {
    const space = /\s/.test(t[i]);
    if (space && (out === "" || out.endsWith(" "))) continue;
    out += space ? " " : t[i];
    at.push(i);
  }
  return { out: out.trimEnd(), at };
}
const kindOf = (hole) => ["[phone]", "[email]", "[token]"].includes(hole)
  ? hole.slice(1, -1) : "name";

/** True when `now` is `was` with details swapped for placeholders. */
export function onlyRedacted(was, now, names = []) {
  const listed = new Set(names.map(flat));
  const { out: old, at: from0 } = squash(was), text = squash(now).out;
  // half done is not done: no listed name may be left anywhere
  const low = text.toLowerCase();
  if ([...listed].some((n) => n && low.includes(n.toLowerCase()))) {
    return false;
  }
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
        || KINDS[kindOf(hole)](gone, listed))
        && from(k + 1, end + next.length)) return true;
    }
    dead.add(`${k}:${at}`);
    return false;
  };
  return from(0, parts[0].length);
}
