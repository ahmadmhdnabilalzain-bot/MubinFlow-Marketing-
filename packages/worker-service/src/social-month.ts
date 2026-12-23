// The social month as one thing (LEDGER 4wm, 4ry): queued whole on
// payment, made in parallel inside 24 hours, shown to the client all
// at once (one email with the preview link) so every piece's 48-hour
// review clock starts together, and a piece not approved by its slot
// is not published but moves to the next free slot.
import { WINDOW, keepStory, save, tell, type Ctx }
  from "./social-order-ctx";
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

const passed = (c: Ctx) => c.rec.pieces.filter((p) => p.check === "passed");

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
  const ready = passed(c);
  // a blocked piece is not waited for: the others go to the client
  const all = ready.length === c.rec.pieces.filter((p) => !p.blocked)
    .length;
  if (ready.length === 0 || (!all && Date.parse(c.at)
    < Date.parse(showBy(c)))) return;
  for (const p of ready) {
    p.status = "waiting"; p.shownAt = c.at; p.reminded = false;
    keepStory(c.rec, p);
  }
  m.shownAt = c.at; m.made = ready.length;
  await tell(c, "month/preview", "preview", socialLine("month-ready",
    { count: ready.length, hours: WINDOW }), monthLink(c));
  await save(c);
}

/** One reminder for the month, one note when silence approved it. */
export async function monthSilence(c: Ctx, due: {
  remind: PieceState[]; approved: PieceState[] }) {
  const at = c.rec.making?.shownAt;
  const batch = (p: PieceState) => p.shownAt === at && p.stage === "first";
  const r = due.remind.filter(batch);
  if (r.length > 0) await tell(c, "month/reminder", "reminder",
    socialLine("month-reminder", { count: r.length, left: Math.max(1,
      Math.round(WINDOW - (Date.parse(c.at) - Date.parse(at!)) / HOUR)) }),
    monthLink(c));
  const a = due.approved.filter(batch);
  if (a.length > 0) await tell(c, "month/silence", "stage",
    socialLine("month-silence", { count: a.length, hours: WINDOW }));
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

/** A piece not approved by its slot is not published: it moves to the
 * next free slot and the client is told. */
export async function moveLate(c: Ctx) {
  for (const p of c.rec.pieces) {
    if (p.status === "approved" || !p.publishAt
      || Date.parse(p.publishAt) > Date.parse(c.at)) continue;
    const was = p.day;
    const s = nextFreeSlot(p, c.rec.pieces, c.at, c.rec.best);
    p.moved = (p.moved ?? 0) + 1;
    Object.assign(p, s, { storyAt: new Date(Date.parse(s.publishAt)
      + 120 * 60_000).toISOString() });
    keepStory(c.rec, p);
    await tell(c, `${p.id}/moved/${p.moved}`, "stage", socialLine(
      "slot-moved", { day: was, platform: p.platform, to: s.day,
        time: s.time }), monthLink(c));
  }
}
