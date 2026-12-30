// The client's steps of the search order (LEDGER 5di, 4ry, 4rx, 4sy):
// the same as every other service. The change set is shown to the
// client as a preview they can read, mailed at once; one reminder goes
// after 24 hours; 48 hours of silence approve it (a regulated client's
// never); two revision rounds; then the delivery zip with the set-up
// guide. The windows and the revision rule are the engine's own
// (marketingSilenceVerdict's constants, decideRevision), not a second
// reading. Pure over the order and the `tell` door.
import { marketingClientLine } from "@payroll/contract";
import {
  classifyByRules, decideRevision, marketingSilenceVerdict,
  MARKETING_FIRST_WINDOW_HOURS, MARKETING_REMINDER_HOURS, roundsOf,
} from "@payroll/engine/marketing";
import { marketingGuideFiles, marketingZip }
  from "@payroll/marketing/marketing";
import type { SearchOrder, SearchPorts } from "./search-order";

/** What the client steps need of the doors: the outbox. */
export type Outbox = Pick<SearchPorts, "tell" | "heard" | "nudge">;

export const WINDOW_HOURS = MARKETING_FIRST_WINDOW_HOURS;
/** The id-free path of the change set's preview (sign-in is needed). */
export const searchPreviewLink = (o: SearchOrder) =>
  `/client/messages?piece=${encodeURIComponent(`search/${o.id}`)}`;

/** Where the client opens the month's report, on their own page. */
export const searchReportLink = (o: SearchOrder) =>
  `/client/messages/report/${encodeURIComponent(o.id)}`;

const HOUR = 3_600_000;
const hoursSince = (from: string, now: string) =>
  (Date.parse(now) - Date.parse(from)) / 3_600_000;

type Line = "preview" | "reminder" | "silence" | "revising"
  | "revision-used" | "delivery" | "report";
export const searchLine = (id: Line, vars = {}) =>
  marketingClientLine(`search.msg.${id}`, vars);

/** Says a line once (the key keeps it from being said twice). */
export async function say(o: SearchOrder, p: Outbox, key: string,
  kind: string, id: Line, at: string, link?: string) {
  await p.tell?.(o, `search/${o.id}/${key}`, kind, searchLine(id,
    { hours: WINDOW_HOURS }), at, link);
}

/** The key's mark for a later round, so each round's line is said. */
const roundMark = (o: SearchOrder) => roundsOf(o.revised) > 1
  ? `-${roundsOf(o.revised)}` : "";

/** The change set goes in front of the client. */
export async function show(o: SearchOrder, p: Outbox, at: string) {
  o.shownAt = at; o.reminded = false;
  await say(o, p, `preview/${o.stage}${roundMark(o)}`, "preview", "preview",
    at, searchPreviewLink(o));
}

const waiting = (o: SearchOrder) => o.done.includes("preview")
  && !o.done.includes("client-approval") && !o.closed && !o.stuck;

/** The client approves what they were shown. */
export function clientApprove(o: SearchOrder):
  { ok: true } | { ok: false; why: string } {
  if (!waiting(o)) return { ok: false, why: "nothing waits for approval" };
  o.approvedBy = "client";
  o.done.push("client-approval");
  return { ok: true };
}

export type CommentAnswer = { ok: true; kind: "minor" | "full" }
  | { ok: false; message: string };

/** The client's comments: a revision round of the change set, of
 * either kind; two rounds (4qr), a third is declined and a new set
 * offered. The
 * set goes back to be written again, judged again and shown again. */
export async function clientComment(o: SearchOrder, p: Outbox,
  request: string, at: string): Promise<CommentAnswer> {
  if (!waiting(o)) return { ok: false, message: "nothing waits for you" };
  const kind = classifyByRules(request) === "full" ? "full" : "minor";
  const d = decideRevision({ pieces: 1, used: Array.from(
    { length: roundsOf(o.revised) }, () => ({ piece: "change-set",
      kind: "minor" as const })) }, "change-set", kind);
  if (!d.ok) {
    await say(o, p, "revision-used", "stage", "revision-used", at);
    return { ok: false, message: d.message };
  }
  o.revised = roundsOf(o.revised) + 1; o.request = request; o.stage = "final";
  o.done = o.done.filter((x) => !["change-set", "approval", "preview"]
    .includes(x));
  await say(o, p, `revising${roundMark(o)}`, "stage", "revising", at);
  return { ok: true, kind: d.kind };
}

/** The reminder after 24 hours, and approval by silence after 48 (the
 * engine decides; a regulated client's is never approved). */
export async function watchSilence(o: SearchOrder, p: Outbox,
  at: string, regulated = false) {
  if (!waiting(o) || o.shownAt === undefined) return;
  // the engine's own verdict: one source for the window and for who
  // silence never approves (a regulated client's pieces); it is asked
  // only once the client was really told (client-told.ts)
  const heard = await p.heard?.(o,
    `search/${o.id}/preview/${o.stage}${roundMark(o)}`, o.shownAt, at);
  const v = heard && marketingSilenceVerdict({ artifact: "seo-change-set",
    step: "client-approve", shownAt: heard.since, now: at, regulated,
    window: heard.window, stage: o.stage });
  const base = `search/${o.id}/${o.stage}${roundMark(o)}`;
  if (v?.approved) {
    if (!await p.nudge?.reminded(o, base,
      Date.parse(heard!.since) + heard!.window * HOUR, at)) return;
    o.approvedBy = "silence"; o.done.push("client-approval");
    await say(o, p, `silence/${o.stage}${roundMark(o)}`, "stage",
      "silence", at);
  } else if (!o.reminded && hoursSince(o.shownAt, at)
    >= MARKETING_REMINDER_HOURS) {
    o.reminded = true;
    const key = `reminder/${o.stage}${roundMark(o)}`;
    await say(o, p, key, "reminder", "reminder", at, searchPreviewLink(o));
    const since = Date.parse(heard?.since ?? o.shownAt);
    if (heard) await p.nudge?.sent(o, base, { key: `search/${o.id}/${key}`, at,
      until: new Date(since + (heard?.window ?? WINDOW_HOURS) * HOUR)
        .toISOString() });
  } else if (heard && !regulated) {
    await p.nudge?.reminded(o, base,
      Date.parse(heard.since) + heard.window * HOUR, at);
  }
}

/** The delivery zip: the pack's files and the set-up guide folder (the
 * registrar and host guides every zip carries, LEDGER 4rx). */
export async function deliveryZip(pack: Record<string, string>,
  languages: readonly ("en" | "ar")[]) {
  const own = Object.entries(pack).map(([path, text]) => ({ path,
    bytes: Buffer.from(text, "utf8") }));
  const files = [...own, ...await marketingGuideFiles({ languages })];
  return { name: "search-pack.zip", bytes: marketingZip(files),
    paths: files.map((f) => f.path) };
}
