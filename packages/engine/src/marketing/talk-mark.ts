// The one check of "did the work change?" for every talk ruled "does not
// stand": the work as one short mark, taken when the ruling is put to its
// maker and again when the maker says it is done.

// Unicode format characters show as nothing (hyphen, joiners, direction
// marks), but for these signs, which are drawn and so count.
const DRAWN = "\\u0600-\\u0605\\u06DD\\u070F\\u0890\\u0891\\u08E2"
  + "\\u{110BD}\\u{110CD}";
const INVISIBLE = new RegExp(`(?![${DRAWN}])\\p{Cf}`, "gu");

/** The value a text holds where it is JSON written as text. */
function inner(text: string): unknown {
  if (!/^\s*[[{"]/.test(text)) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function plain(v: unknown, skip: readonly string[]): unknown {
  if (typeof v === "string") {
    const held = inner(v);
    if (held !== undefined) return plain(held, skip);
    return v.normalize("NFC").replace(INVISIBLE, "").replace(/\s+/g, " ")
      .trim();
  }
  if (Array.isArray(v)) return v.map((x) => plain(x, skip));
  if (v === null || typeof v !== "object") return v;
  if ("toJSON" in v && typeof v.toJSON === "function") {
    return plain(v.toJSON(), skip);
  }
  return Object.fromEntries(Object.entries(v)
    .filter(([k, x]) => !skip.includes(k) && x !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, x]) => [k, plain(x, skip)]));
}

/** FNV-1a from two starts: the engine has no hashing library. */
function fnv(s: string, start: number): string {
  let h = start;
  for (let i = 0; i < s.length; i += 1) {
    h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** The app's side of the one rule (5dp, tools/lib/really-changed.mjs):
 * layout makes no difference, a letter's case does; `skip` names the
 * fields that are not the work, at any depth. */
export function marketingMarkOf(work: unknown,
  skip: readonly string[] = []): string {
  const s = JSON.stringify(plain(work, skip)) ?? "";
  return fnv(s, 0x811c9dc5) + fnv(s, 0x01000193) + s.length.toString(16);
}
