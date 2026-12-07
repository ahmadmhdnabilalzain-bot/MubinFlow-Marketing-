// What a service answers is data, and untrusted: bounded, with
// control and direction characters removed, before it is passed on.
const SET = "\\u0000-\\u001f\\u007f-\\u009f\\u200b-\\u200f"
  + "\\u2028-\\u202e\\u2066-\\u2069\\ufeff";
const BAD = new RegExp(`[${SET}]`, "g");
const HAS = new RegExp(`[${SET}]`);

/** A text to at most `n` characters with no control characters. */
export function clean(v: unknown, n: number): string {
  return typeof v === "string"
    ? v.replace(BAD, " ").replace(/\s+/g, " ").trim().slice(0, n) : "";
}

/** An http or https address of at most 2,000 characters, or null. */
export function webAddress(v: unknown): string | null {
  if (typeof v !== "string" || v.length > 2000 || HAS.test(v)) {
    return null;
  }
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:"
      ? u.href : null;
  } catch { return null; }
}

/** A rating from 0 to 5, else null. */
export function rating(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 5
    ? v : null;
}

/** A whole number of zero or more, else null. */
export function whole(v: unknown): number | null {
  return typeof v === "number" && Number.isInteger(v) && v >= 0
    ? v : null;
}

/** A list of at most `n` texts of at most `len` characters. */
export function texts(v: unknown, n: number, len: number): string[] {
  return Array.isArray(v) ? v.slice(0, n).map((x) => clean(x, len))
    .filter((x) => x !== "") : [];
}
