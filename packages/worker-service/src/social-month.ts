// The social month as one thing (LEDGER 4wm, 4ry): queued whole on
// payment, made in parallel inside 24 hours, shown to the client all
// at once (one email with the preview link) so every piece's 48-hour
// review clock starts together, and a piece not approved by its slot
// is not published but moves to the next free slot.
import { openTeamRow } from "@payroll/contract";
import type { Counted } from "./social-package";
import { pieceTurn } from "./social-turn";
import { timedLine } from "./social-film-watch";
import { faceAsked } from "./social-order-held";
import {
  answerOf, booked, heardAt, keepStory, save, tell, tellPromise,
  type Ctx,
} from "./social-order-ctx";
import { socialLine } from "./social-order-lines";
import {
  floorOf, mixOf, nextFreeSlot, planMonth,
} from "./social-calendar";
import { settleFirstDay } from "./social-first-day";
import { progressOf, queueMonth } from "./social-window";
import type { PieceState, SocialFacts } from "./social-order-types";

const HOUR = 3_600_000;

const stamp = (iso: string): string => new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dubai", day: "numeric", month: "short",
  hour: "2-digit", minute: "2-digit", hour12: false }).format(
  new Date(iso)).replace(",", " at");

export const monthLink = (c: Ctx) => `/client/month/${c.order}`;

/** On payment: the whole month queued, the deadline recorded, the
 * first day settled against the real floor, the client told. */
export async function startMaking(c: Ctx, f: Counted) {
  if (c.rec.making) return;
  const paidAt = f.paidAt ?? c.at;
  const mix = mixOf(f.count, f.perPeriod);
  c.rec.making = queueMonth(paidAt, f.count);
  const d = settleFirstDay(f.firstDay, paidAt);
  c.rec.firstDay = d.day;
  c.rec.mix = mix;
  await tellPromise(c, "month/making", socialLine(c.p.makePlan
    ? "month-making-plan" : "month-making", {
    count: f.count, by: stamp(c.rec.making.deadline), first: d.day }));
  if (d.moved) await tell(c, "month/first-day", "stage",
    socialLine("first-day-moved", { first: d.day }));
  await save(c);
}

/** The whole month's days and times, from the chosen first day. */
export function calendarize(c: Ctx, set: PieceState[] | readonly
  { platform: string; kind: string; film?: unknown; motion?: unknown }[]) {
  const first = c.rec.firstDay!;
  const floor = floorOf(c.rec.making!.paidAt);
  return planMonth([...set], first, floor, c.rec.best,
    c.rec.scripts?.videoFrom);
}

/** The hours between the silence window's end and the earliest post. */
const SPARE_HOURS = 6;

/** When the month is shown with what is ready: 24 hours after
 * payment, or, with videos, once the last script's window has closed
 * and the videos have had their 24 hours of making (4xa); never so late
 * that silence could approve the earliest ready post only after it. */
const showBy = (c: Ctx): string => {
  const w = c.rec.scripts;
  const m = c.rec.making!;
  const made = w && Date.parse(w.deadline) + 24 * HOUR > Date.parse(
    m.deadline) ? Date.parse(w.deadline) + 24 * HOUR
    : Date.parse(m.deadline);
  const slots = passed(c).flatMap((p) => p.publishAt
    ? [Date.parse(p.publishAt)
      - ((c.hours ?? 48) + SPARE_HOURS) * HOUR] : []);
  return new Date(Math.min(made, ...slots)).toISOString();
};

/** A stand-in never counts as made: it is neither shown nor told. */
const passed = (c: Ctx) => c.rec.pieces.filter((p) => p.check === "passed"
  && !p.standIn);

/** Counts the made pieces, alerts the owner at 18 hours when any is
 * late, and tells the client honestly once the 24 hours are over. */
export async function watchWindow(c: Ctx) {
  const m = c.rec.making;
  if (!m || m.shownAt) return;
  // a video waits on its script (4xa): the 24 hours and the 18-hour
  // alert are for the pieces that have no script step
  const due = c.rec.pieces.filter((p) => !p.scripting);
  m.made = passed(c).filter((p) => !p.scripting).length;
  m.total = due.length;
  const g = progressOf(m, c.at);
  if (g.alertDue) {
    m.alerted = c.at;
    await openTeamRow(c.e.records, `${c.client}/${c.order}/month/late`,
      { client: c.client, order: c.order, seat: "account-manager",
        kind: "month-late", status: "open", at: c.at,
        reasons: [`${m.total - m.made} of ${m.total} pieces are not made `
          + `18 hours after payment; the deadline is ${m.deadline}`],
        by: { kind: "system", id: "social-order" } });
  }
  if (g.status === "late" && !m.lateTold) {
    m.lateTold = c.at;
    // every post bought is counted, the videos with the rest
    await tell(c, "month/late", "stage", socialLine("month-late",
      { made: passed(c).length, total: c.rec.pieces.length || m.total }));
  }
}

/** Shows the month: every piece that passed is shown at once, one
 * email with the preview link, every review clock starting now. The
 * month is shown when every piece passed, or at the deadline with
 * what is ready; a late piece is shown by itself when it passes. */
export async function showMonth(c: Ctx) {
  const m = c.rec.making;
  if (!m || m.shownAt || c.rec.pieces.length === 0) return;
  if (faceAsked(c.rec.pieces)) return;
  const ready = passed(c);
  const all = ready.length === c.rec.pieces.length;
  if (ready.length === 0 || (!all && Date.parse(c.at)
    < Date.parse(showBy(c)))) return;
  for (const p of ready) {
    booked(c, p);
    p.status = "waiting"; p.shownAt = c.at; p.reminded = false;
    keepStory(c.rec, p);
  }
  m.shownAt = c.at; m.made = ready.length;
  await tellMonth(c, ready);
  await save(c);
}

/** The one mail that shows the month; queued once. */
async function tellMonth(c: Ctx, shown: readonly PieceState[]) {
  if (c.unread) return;
  if (!await tell(c, "month/preview", "preview", await timedLine(c,
    "month-ready", shown, { count: shown.length }), monthLink(c))) return;
  for (const p of c.rec.pieces) {
    if (p.shownAt === c.rec.making?.shownAt) p.told = answerOf(c);
  }
}

/** One reminder for the month, one note when silence approved it. A
 * month whose mail did not go is told again. */
export async function monthSilence(c: Ctx, due: {
  remind: PieceState[]; approved: PieceState[]; since: string;
  window: number; hours: number | undefined }) {
  const at = c.rec.making?.shownAt;
  if (!at) return;
  if (await heardAt(c, "month/preview") === null) {
    const shown = c.rec.pieces.filter((p) => p.status === "waiting"
      && p.shownAt === at && p.stage === "first");
    if (shown.length > 0) await tellMonth(c, shown);
    return;
  }
  const hours = due.hours ?? answerOf(c);
  const r = due.remind.length;
  const left = hours === null ? 0 : Math.max(1, Math.round(hours
    - (Date.parse(c.at) - Date.parse(due.since)) / HOUR));
  if (r > 0) await tell(c, "month/reminder", "reminder", await timedLine(c,
    "month-reminder", due.remind, { count: r, left }, hours), monthLink(c));
  const a = due.approved.length;
  if (a > 0) await tell(c, "month/silence", "stage",
    socialLine("month-silence", { count: a, hours: due.window }));
}

/** A yes that comes after the post's time: the next free day of the
 * plan, given once. */
export function lateYes(c: Ctx, p: PieceState) {
  if (!p.publishAt || Date.parse(p.publishAt) > Date.parse(c.at)) return;
  Object.assign(p, nextFreeSlot(p, c.rec.pieces, c.at, c.rec.best));
  p.moved = (p.moved ?? 0) + 1;
  keepStory(c.rec, p);
}

/** A post or script still waiting for a yes when its time passes: one
 * line for it, and no new date before the answer. */
export async function tellWaiting(c: Ctx) {
  for (const p of c.rec.pieces) {
    const script = p.scripting?.status === "open";
    // the date we showed is met, or the client is told that day
    if (p.lookAwaited && p.status === "waiting" && p.publishAt
      && Date.parse(p.publishAt) <= Date.parse(c.at)) {
      await tell(c, `${p.id}/video-late`, "stage", socialLine("video-late",
        { day: p.day, platform: p.platform }), monthLink(c));
    }
    // a film waiting for our own look waits for no yes
    if (!(script || p.status === "waiting" && !p.lookAwaited)
      || !p.publishAt
      || Date.parse(p.publishAt) > Date.parse(c.at)) continue;
    await tell(c, `${p.id}/waits`, "stage", socialLine(script
      ? "slot-script-waits" : "slot-waits", { day: p.day,
      platform: p.platform }), monthLink(c));
  }
}
