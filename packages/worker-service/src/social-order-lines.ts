// What the client of a social content order reads (LEDGER 4rs): both
// languages from org/social-client-lines.json, one place, with the
// `{slot}` words filled. A missing line or an unfilled slot throws, so
// no message leaves with a hole in it.
import { marketingGatePairs } from "@payroll/contract";
import data from "../../../org/social-client-lines.json";

export type Words = { en: string; ar: string };
type Line = string | readonly string[];
type Lines = Record<string, { en: Line; ar: Line }>;
/** Read each time, so a group that passes its record shows at once. */
const lines = (): Lines => marketingGatePairs("data-social-client-lines",
  data.lines) as unknown as Lines;

const NAMES: Record<string, string> = { instagram: "Instagram",
  tiktok: "TikTok", facebook: "Facebook", linkedin: "LinkedIn",
  x: "X", youtube: "YouTube", snapchat: "Snapchat", pinterest: "Pinterest",
  threads: "Threads" };

/** A day as the reader says it: `28 Dec 2026`, and in Arabic words
 * with Western digits (the Gulf's habit in print). */
function dayIn(iso: string, lang: "en" | "ar"): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-AE-u-nu-latn"
    : "en-GB", { day: "numeric", month: "short", year: "numeric",
    timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

const word = (n: string, v: string | number, lang: "en" | "ar") =>
  n === "day" ? dayIn(String(v), lang)
    : n === "platform" ? NAMES[String(v)] ?? String(v) : String(v);

const join = (l: Line) => typeof l === "string" ? l : l.join("");

/** The line `id` in both languages, its slots filled from `vars`. */
export function socialLine(id: string,
  vars: Readonly<Record<string, string | number>> = {}): Words {
  const row = lines()[id];
  if (!row) throw new Error(`no social line ${id}`);
  const fill = (l: Line, lang: "en" | "ar") => join(l).replace(
    /\{(\w+)\}/g, (_m, n: string) => {
      const v = vars[n];
      if (v === undefined) throw new Error(`social line ${id}: no ${n}`);
      return word(n, v, lang);
    });
  return { en: fill(row.en, "en"), ar: fill(row.ar, "ar") };
}

export const socialLineIds = (): string[] => Object.keys(lines());
