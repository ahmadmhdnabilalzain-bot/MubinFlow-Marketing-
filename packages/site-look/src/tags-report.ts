// From what a page was seen to send before and after each consent
// choice to a plain report: which vendors fired when, which ids, the
// banner's choices, and the points that need a person. Pure: it reads
// what the inspector saw and nothing else. It never says a page is
// lawful; it says what was seen, "within the rules we hold".
import type { ConsentState } from "./tags-consent";
import { googleKind, type Hit, type Vendor } from "./tags-rules";

/** A hit and whether it came before or after the choice. */
export type Seen = { when: "before" | "after"; hit: Hit };

/** One visit of the page: the choice pressed (null if none), what
 * the page said of its consent before it, and every hit seen. */
export type Run = { pressed: string | null; state: ConsentState;
  seen: Seen[] };

export type Level = "fix" | "check" | "note";
export type Issue = { code: string; level: Level; text: string };

/** One vendor's row. */
export type TagRow = { vendor: Vendor; ids: string[]; events: string[];
  libraryLoaded: boolean; beforeChoice: boolean;
  afterAccept: boolean | null; afterReject: boolean | null };

export type TagReport = {
  address: string;
  banner: { present: boolean; tool: string | null;
    firstLayer: { accept: boolean; reject: boolean; manage: boolean };
    controls: ConsentState["controls"] };
  consentMode: { declared: boolean; defaults: Record<string, string>[] };
  tags: TagRow[]; issues: Issue[]; note: string;
};

const NAMES: Record<Vendor, string> = { meta: "Meta pixel",
  google: "Google tag", tiktok: "TikTok pixel", snapchat: "Snapchat pixel" };
const GLOBALS: Record<string, Vendor> = { fbq: "meta", gtag: "google",
  google_tag_manager: "google", ttq: "tiktok", snaptr: "snapchat" };
const NOTE = "What was seen on one visit, within the rules we hold; "
  + "not a statement that the page is lawful or accepted by anyone.";
const VENDORS = Object.keys(NAMES) as Vendor[];

const sorted = (xs: Iterable<string>) => [...new Set(xs)].sort();

/** True if Google's own signal on the hit says storage was denied. */
const denied = (h: Hit) => h.vendor === "google" && h.consent !== null
  && /^G1.0$/.test(h.consent);

const sends = (r: Run | null, v: Vendor, when?: Seen["when"]) =>
  r === null ? null : r.seen.some((s) => s.hit.vendor === v
    && s.hit.kind === "event" && !denied(s.hit)
    && (when === undefined || s.when === when));

function rowOf(v: Vendor, a: Run, r: Run | null): TagRow {
  const all = [...a.seen, ...(r?.seen ?? [])].filter((s) =>
    s.hit.vendor === v).map((s) => s.hit);
  return { vendor: v, ids: sorted(all.flatMap((h) => h.id ? [h.id] : [])),
    events: sorted(all.flatMap((h) => h.event ? [h.event] : [])),
    libraryLoaded: all.some((h) => h.kind === "script")
      || a.state.globals.some((g) => GLOBALS[g] === v),
    beforeChoice: sends(a, v, "before") === true,
    afterAccept: a.pressed === null ? null : sends(a, v, "after"),
    afterReject: r === null || r.pressed === null ? null
      : sends(r, v, "after") };
}

function moreIssues(rows: TagRow[], a: Run, r: Run | null): Issue[] {
  const out: Issue[] = [];
  const firsts = a.state.controls.map((c) => c.choice);
  const present = rows.filter((x) => x.libraryLoaded || x.ids.length > 0
    || x.beforeChoice);
  if (present.length > 0 && !a.state.banner) out.push({
    code: "tags-without-banner", level: "check", text: "Tags were seen "
    + "and no consent banner was found; a person should check whether "
    + "one is shown in another way." });
  if (a.state.banner && !firsts.includes("reject")) out.push({
    code: "no-reject-first-layer", level: "check", text: "A choice to "
    + "reject was not found on the first layer of the banner." });
  if (a.state.banner && a.pressed === null) out.push({
    code: "no-accept-found", level: "note", text: "No accept control "
    + "could be pressed, so what fires after consent is not measured." });
  if (r === null && a.state.banner && firsts.includes("reject")
    && a.pressed !== null) out.push({ code: "reject-not-run",
    level: "note", text: "The reject path was not visited." });
  return out;
}

function tagIssues(rows: TagRow[], a: Run): Issue[] {
  const out: Issue[] = [];
  for (const x of rows) {
    const n = NAMES[x.vendor];
    if (x.beforeChoice) out.push({ code: "fires-before-choice",
      level: "fix", text: `${n} sent an event before any consent `
      + "choice was made." });
    if (x.afterReject === true) out.push({ code: "fires-after-reject",
      level: "fix", text: `${n} sent an event after reject was pressed.` });
    if (x.ids.length > 1) out.push({ code: "several-ids",
      level: "check", text: `${n} shows more than one id: `
      + `${x.ids.join(", ")}.` });
    if (x.vendor === "google" && x.ids.some((i) =>
      googleKind(i) === "universal-analytics")) out.push({
      code: "old-analytics-id", level: "check", text: "An old "
      + "Universal Analytics id is still in use." });
    if (x.vendor === "google" && (x.libraryLoaded || x.ids.length > 0)
      && a.state.mode.default.length === 0) out.push({
      code: "no-consent-mode", level: "check", text: "The Google tag "
      + "loads and no consent-mode default was seen in the data layer." });
  }
  return out;
}

/** The report of one page, from its accept visit and, if run, its
 * reject visit. */
export function buildReport(address: string, a: Run,
  r: Run | null): TagReport {
  const rows = VENDORS.map((v) => rowOf(v, a, r)).filter((x) =>
    x.libraryLoaded || x.ids.length > 0 || x.events.length > 0
    || x.beforeChoice || x.afterAccept === true
    || x.afterReject === true);
  const has = (c: string) => a.state.controls.some((k) => k.choice === c);
  return { address, banner: { present: a.state.banner,
    tool: a.state.tool, firstLayer: { accept: has("accept"),
      reject: has("reject"), manage: has("manage") },
    controls: a.state.controls },
  consentMode: { declared: a.state.mode.default.length > 0,
    defaults: a.state.mode.default },
  tags: rows, issues: [...tagIssues(rows, a), ...moreIssues(rows, a, r)],
  note: NOTE };
}
