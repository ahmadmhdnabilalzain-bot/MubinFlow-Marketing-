// What the client of a social content order reads (LEDGER 4rs): both
// languages from the `social` group of the client Arabic store
// (org/client-arabic/), with the `{slot}` words filled. The Arabic is
// shown once the group has its gate record (4me); until then the client
// reads the English. A missing line or an unfilled slot throws, so no
// message leaves with a hole in it.
import {
  MARKETING_ASK_IN_CHAT, marketingClientLine,
} from "@payroll/contract";

export type Words = { en: string; ar: string };

const IDS = ["intake", "payment", "making",
  "making-one", "preview", "reminder",
  "silence", "revising", "revised", "revision-used", "delivery", "done",
  "hold", "busy-revising", "busy-approved", "month-making", "month-ready",
  "month-reminder", "month-silence", "month-reminder-one",
  "month-silence-one", "month-reminder-wait-one", "month-late",
  "slot-waits", "slot-script-waits",
  "first-day-moved", "scripts-open", "scripts-closed", "script-returned",
  "script-approved", "script-settled", "script-ready",
  "words-being-read",
  "month-making-plan", "direction-choose", "direction-reminder",
  "direction-chosen", "direction-silence", "wish-noted",
  "wish-replaced", "fact-check", "comment-noted", "buyer-ask",
  "preview-wait", "revised-wait", "reminder-wait", "month-ready-wait",
  "month-reminder-wait", "direction-choose-wait",
  "direction-reminder-wait", "window-changed",
  "window-changed-wait", "not-changed", "not-included",
  "delivery-missing", "ours-changed", "video-follows", "video-day",
  "month-ready-some", "month-reminder-some", "video-late"] as const;

export const NAMES: Record<string, string> = { instagram: "Instagram",
  tiktok: "TikTok", facebook: "Facebook", linkedin: "LinkedIn",
  x: "X", youtube: "YouTube", snapchat: "Snapchat", pinterest: "Pinterest",
  threads: "Threads" };

/** A day as the reader says it: `28 Dec 2026`, and in Arabic words
 * with Western digits (the Gulf's habit in print). */
export function dayIn(iso: string, lang: "en" | "ar"): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-AE-u-nu-latn"
    : "en-GB", { day: "numeric", month: "short", year: "numeric",
    timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

const NAMED: Record<string, string> = { static: "post",
  carousel: "carousel", motion: "video", cinematic: "video" };

type Gone = { form: string; day: string; part?: string | undefined };

/** A line about pieces left out, ending with where to ask (4qp). */
export function leftOutLine(id: "not-included" | "delivery-missing",
  gone: Gone[]): Words {
  const line = socialLine(id, { list: missingNames(gone) });
  const ask = marketingClientLine(MARKETING_ASK_IN_CHAT);
  return { en: `${line.en} ${ask.en}`, ar: `${line.ar} ${ask.ar}` };
}

/** The pieces left out, as the client knows them. */
export const missingNames = (gone: Gone[]) => gone.map((g) =>
  `${g.part ? `the ${g.part} of ` : ""}the ${NAMED[g.form] ?? "piece"} of ${
    dayIn(g.day, "en")}`).join(", ");

const word = (n: string, v: string | number, lang: "en" | "ar") =>
  ["day", "first", "to"].includes(n) ? dayIn(String(v), lang)
    : n === "platform" ? NAMES[String(v)] ?? String(v) : String(v);

type Vars = Readonly<Record<string, string | number>>;

/** "Payment received, we are making your posts": the two languages are
 * named only to an order that asked for both (4yz). */
export function makingLine(f: object, count: number): Words {
  const langs = (f as { brief?: { languages?: string[] } }).brief?.languages;
  return socialLine(langs?.length === 2 ? "making" : "making-one",
    { count });
}

/** The line `id` in both languages, its slots filled from `vars`. */
export function socialLine(id: string, vars: Vars = {}): Words {
  // the reader's own reply to a comment: its words, not a stored line
  if (id === "answer") return asWritten(vars["answer"]);
  // one post is "was" and "is", never "were" and "are"
  if (vars["count"] === 1 && (IDS as readonly string[])
    .includes(`${id}-one`)) return socialLine(`${id}-one`,
    { ...vars, count: "one" });
  if (!(IDS as readonly string[]).includes(id)) {
    throw new Error(`no social line ${id}`);
  }
  const fill = (lang: "en" | "ar") => Object.fromEntries(Object.entries(
    vars).map(([n, v]) => [n, word(n, v, lang)]));
  const key = `social.lines.${id}`;
  const e = marketingClientLine(key, fill("en"));
  const hole = /\{(\w+)\}/.exec(e.en);
  if (hole) throw new Error(`social line ${id}: no ${hole[1]}`);
  // Arabic day words only go where the Arabic is shown
  return { en: e.en, ar: e.ar === e.en ? e.en
    : marketingClientLine(key, fill("ar")).ar };
}

function asWritten(text: string | number | undefined): Words {
  if (text === undefined) throw new Error("social line answer: no answer");
  return { en: String(text), ar: String(text) };
}

export const socialLineIds = (): string[] => [...IDS];
