// Is a name one a person could give? Heuristics only: they raise a
// score, they never decide alone, and Arabic script is judged only on
// shape (repeats, digits), not on vowels.
const MASH = ["qwert", "asdf", "zxcv", "hjkl", "uiop", "qazw", "1234"];
const JUNK = new Set(["test", "tester", "testing", "asdf", "none", "null",
  "undefined", "name", "na", "n/a", "xxx", "abc", "aaa", "fake"]);

/** Why a name looks wrong, or nothing if it looks like a person's. */
export function nameFault(raw: string | undefined): string | undefined {
  const n = (raw ?? "").trim().toLowerCase();
  if (!n) return "empty";
  if (JUNK.has(n)) return `placeholder word "${n}"`;
  if (/\d/.test(n)) return "digits in the name";
  if (/(.)\1{3,}/u.test(n)) return "one character repeated";
  if (/^[\p{P}\p{S}\s]+$/u.test(n)) return "no letters";
  const letters = n.replace(/[^\p{L}]/gu, "");
  if (letters.length < 2) return "a single letter";
  if (MASH.some((m) => letters.includes(m))) return "keyboard mashing";
  const latin = /^[a-z]+$/.test(letters);
  if (latin && letters.length >= 5 && !/[aeiouy]/.test(letters)) {
    return "no vowels";
  }
  return undefined;
}
