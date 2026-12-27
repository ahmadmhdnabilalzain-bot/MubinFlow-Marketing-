// The social month as one thing (LEDGER 4wm, 4ry): queued whole on
// payment, made in parallel inside 24 hours, shown to the client all
// at once (one email with the preview link) so every piece's 48-hour
// review clock starts together, and a piece not approved by its slot
// is not published but moves to the next free slot.
import { faceAsked } from "./social-order-held";
import {
  answerOf, heardAt, keepStory, lineFor, save, tell, type Ctx,
} from "./social-order-ctx";
import { socialLine } from "./social-order-lines";
import {
  addDays, type Best, floorOf, gulfDay, gulfInstant, mixOf, planMonth,
  WINDOWS,
} from "./social-calendar";
import { settleFirstDay } from "./social-first-day";
import { progressOf, queueMonth } from "./social-window";
import type { PieceState, SocialFacts } from "./social-order-types";

const QUEUE = "senior-queue";
const HOUR = 3_600_000;

const stamp = (iso: string): string => new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dubai", day: "numeric", month: "short",
  hour: "2-digit", minute: "2-digit", hour12: false }).format(
  new Date(iso)).replace(",", " at");

export const monthLink = (c: Ctx) => `/client/month/${c.order}`;

/** On payment: the whole month queued, the deadline recorded, the
 * first day settled against the real floor, the client told. */
export async function startMaking(c: Ctx, f: SocialFacts) {
  if (c.rec.making) return;
  const paidAt = f.paidAt ?? c.at;
  const mix = mixOf(f.count, f.perPeriod);
  c.rec.making = queueMonth(paidAt, f.count);
  const d = settleFirstDay(f.firstDay, paidAt);
  c.rec.firstDay = d.day;
  c.rec.mix = mix;
  await tell(c, "month/making", "stage", socialLine(c.p.makePlan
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

/** When the month is shown with what is ready: 24 hours after
 * payment, or, with videos, once the last script's window has closed
 * and the videos have had their 24 hours of making (4xa). */
const showBy = (c: Ctx): string => {
  const w = c.rec.scripts;
  const m = c.rec.making!;
  return w && Date.parse(w.deadline) + 24 * HOUR > Date.parse(m.deadline)
    ? new Date(Date.parse(w.deadline) + 24 * HOUR).toISOString()
    : m.deadline;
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
    await c.e.records.put(QUEUE, `${c.client}/${c.order}/month/late`,
      { client: c.client, order: c.order, seat: "account-manager",
        kind: "month-late", status: "open", at: c.at,
        reasons: [`${m.total - m.made} of ${m.total} pieces are not made `
          + `18 hours after payment; the deadline is ${m.deadline}`],
        by: { kind: "system", id: "social-order" } });
  }
  if (g.status === "late" && !m.lateTold) {
    m.lateTold = c.at;
    await tell(c, "month/late", "stage", socialLine("month-late",
      { made: m.made, total: m.total }));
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
    p.status = "waiting"; p.shownAt = c.at; p.reminded = false;
    keepStory(c.rec, p);
  }
  m.shownAt = c.at; m.made = ready.length;
  await tellMonth(c, ready.length);
  await save(c);
}

/** The one mail that shows the month; queued once. */
async function tellMonth(c: Ctx, count: number) {
  if (c.unread) return;
  if (!await tell(c, "month/preview", "preview",
    lineFor(answerOf(c), "month-ready", { count }), monthLink(c))) return;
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
    const n = c.rec.pieces.filter((p) => p.status === "waiting"
      && p.shownAt === at && p.stage === "first").length;
    if (n > 0) await tellMonth(c, n);
    return;
  }
  const hours = due.hours ?? answerOf(c);
  const r = due.remind.length;
  if (r > 0) await tell(c, "month/reminder", "reminder", hours === null
    ? lineFor(null, "month-reminder", { count: r })
    : socialLine("month-reminder", { count: r, left: Math.max(1,
      Math.round(hours - (Date.parse(c.at) - Date.parse(due.since))
        / HOUR)) }), monthLink(c));
  const a = due.approved.length;
  if (a > 0) await tell(c, "month/silence", "stage",
    socialLine("month-silence", { count: a, hours: due.window }));
}

/** The next free slot for a piece after `now`: a window of its
 * platform on a day when that platform has no other post. */
export function nextFreeSlot(p: PieceState, all: readonly PieceState[],
  now: string, best?: Best): { day: string; time: string;
    publishAt: string } {
  const b = best?.[p.platform];
  const w = b && b.length >= 2 ? b : WINDOWS[p.platform]
    ?? WINDOWS["instagram"]!;
  const used = (d: string) => all.some((x) => x.id !== p.id
    && x.platform === p.platform && x.day === d);
  for (let n = 0; n < 60; n++) {
    const day = addDays(gulfDay(now), n);
    const t = w.find((x) => Date.parse(gulfInstant(day, x))
      > Date.parse(now) + HOUR);
    if (t && !used(day)) return { day, time: t,
      publishAt: gulfInstant(day, t) };
  }
  throw new Error("no free slot in 60 days");
}

/** A piece past its slot moves to the next free one. One the client had
 * in hand was not approved in time; one we still hold is ours: it is
 * said so, once, and nothing is counted against the client. */
export async function moveLate(c: Ctx) {
  for (const p of c.rec.pieces) {
    if (p.status === "approved" || !p.publishAt
      || Date.parse(p.publishAt) > Date.parse(c.at)) continue;
    // a video whose script waits for the client is their turn too
    const was = p.day, theirs = p.status === "waiting"
      || p.check === "script" && p.scripting?.status === "open";
    const s = nextFreeSlot(p, c.rec.pieces, c.at, c.rec.best);
    if (theirs) p.moved = (p.moved ?? 0) + 1;
    Object.assign(p, s, { storyAt: new Date(Date.parse(s.publishAt)
      + 120 * 60_000).toISOString() });
    keepStory(c.rec, p);
    if (!theirs) {
      await tell(c, `${p.id}/held-late`, "stage", socialLine(
        "slot-held", { day: was, platform: p.platform }), monthLink(c));
      continue;
    }
    await tell(c, `${p.id}/moved/${p.moved}`, "stage", socialLine(
      "slot-moved", { day: was, platform: p.platform, to: s.day,
        time: s.time }), monthLink(c));
  }
}
