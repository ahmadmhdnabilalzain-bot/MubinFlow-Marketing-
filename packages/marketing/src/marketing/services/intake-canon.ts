// A line a skip rule reads is stored only in its canonical names (LEDGER
// 5dq, 5dv): the agent records the client's meaning, and code never
// guesses it from their words. Anything else leaves no line out.

/** The names each such line may hold, comma between them. */
export const MARKETING_LINE_NAMES: Readonly<Record<string,
  readonly string[]>> = {
  pieces: ["cards", "signature", "stamp", "letterhead", "presentation"],
  language: ["english", "arabic"],
  channels: ["google", "instagram", "facebook", "meta", "tiktok",
    "snapchat", "linkedin", "youtube", "x", "reddit"],
  package: ["12", "24"],
};

/** The lines that may be `none`; an address line is one too. */
const MAY_BE_NONE = new Set(["pieces", "site", "website"]);
const ONE_ONLY = new Set(["package"]);
const BETWEEN = /\s*(?:[,،+&\n]|\band\b)\s*/;

/** One web address and nothing else. */
function address(v: string): boolean {
  if (/[\s@]/.test(v)) return false;
  try {
    const u = new URL(/^https?:\/\//.test(v) ? v : `https://${v}`);
    return u.hostname.includes(".");
  } catch { return false; }
}

/** The names a value holds, or nothing when it is not canonical. An
 * address line holds its address, or `none`. */
export function marketingLineNames(field: string, value: string):
string[] | undefined {
  const v = value.normalize("NFC").trim().toLowerCase()
    .replace(/[\s.!,?\u061b\u060c]+$/g, "");
  if (v === "none") return MAY_BE_NONE.has(field) ? [v] : undefined;
  const names = MARKETING_LINE_NAMES[field];
  if (names === undefined) return address(v) ? [v] : undefined;
  const held = v.split(BETWEEN).filter(Boolean);
  if (held.length === 0 || (ONE_ONLY.has(field) && held.length > 1)) {
    return undefined;
  }
  return held.every((w) => names.includes(w)) ? held : undefined;
}

/** What a line's refusal says beside the names. */
const ALSO: Readonly<Record<string, string>> = {
  language: "both is `english, arabic`; a dialect goes in `arabicVariety` "
    + "and the brief",
  channels: "search and display are `google`; where they leave the choice "
    + "to you, agree the platforms with them first",
  package: "the pieces per platform go in the brief",
};

/** Why this value does not close a ruled line, in words for the agent. */
export function marketingNamesRefusal(field: string, value: string):
string | undefined {
  if (marketingLineNames(field, value)) return undefined;
  const names = MARKETING_LINE_NAMES[field];
  const what = names === undefined ? "a web address" : `only ${
    ONE_ONLY.has(field) ? "one of " : ""}${names.join(", ")}`;
  return `"${field}" holds ${what}${MAY_BE_NONE.has(field)
    ? ", or exactly none" : ""}: record what the client means in those `
    + `words${ALSO[field] ? ` (${ALSO[field]})` : ""}, and ask them again `
    + "only where their meaning is not clear";
}
