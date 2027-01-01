// Steps 14 to 18: thirty days of figures with a post a day, a post
// judged behind, an alarm answered, a learning note, the next period's
// calendar, the next period's invoice.
import { expect } from "vitest";
import {
  asAgent, drain, enterTargets, oneDay, openService,
} from "./figures";
import {
  marketingOrderPlanKey, marketingPeriodShift,
} from "@payroll/contract";
import { enterPiece } from "./pieces";
import { WORDS, type Road } from "./road";
import { onlyLostDays, waitingSlots } from "./days-proof";
import { monthPeriod } from "@payroll/marketing-signup";
import { orderMonth, payOnPage, sayYes, walk } from "./steps-study";

/** The next period the client can order: thirty days from today in
 * Dubai, since a day that is over is never ordered. */
const nextPeriod = (at: string) => `${new Date(Date.parse(at)
  + 4 * 3_600_000).toISOString().slice(0, 10)}-30d`;

/** One more picture post, asked of the client and released at once. */
async function dailyPost(r: Road, k: number) {
  const { w, client, session } = r;
  const p = await enterPiece(w, client, { n: 21 + k, platform:
    "instagram", kind: "image", media: [r.refs.picture], words: WORDS[k]!,
  dueAt: new Date(w.time.ms() + 3_600_000).toISOString(),
  slot: `slot-d${k}` });
  const q: any = await w.services.queue.list({ session, client });
  const e = q.entries.find((x: any) => x.id === p.action.id);
  const rel: any = await w.services.queue.release({ session, client,
    shown: [{ action: p.action.id, hash: e.prepared.payload.hash }] });
  expect(rel.ok, JSON.stringify(rel)).toBe(true);
  return p;
}

const WHY = "Reach fell for a week while the shop was shut for the "
  + "holiday: posting goes back to normal hours.";

/** The account manager answers each alarm about a post the day it is
 * raised, through the tool host; the week's alarm is left, to show it
 * going up. */
async function answerFresh(r: Road) {
  const { w, client } = r;
  const al: any = await w.ports.store.list(client, "alarm", (a: any) =>
    !a.answer && !a.escalatedAt && a.kind === "post-behind");
  for (const x of al.records) {
    const am = await asAgent(w, client, "account-manager", "client-report",
      r.period);
    const a: any = await am.call("alarm_answer", { client,
      kind: x.record.kind, subject: x.record.subject,
      answer: { kind: "reason", words: WHY } });
    expect(a.ok, JSON.stringify(a)).toBe(true);
    r.answered.push(`${x.record.kind}/${x.record.subject}`);
  }
}

export async function thirtyDays(r: Road) {
  const { w, client } = r;
  const svc = openService(w);
  await enterTargets(w, client, r.period, "2026-12-07");
  // the service ticked twice for silence: those days were read then
  const early: any = await w.ports.store.list(client, "daily-reading");
  const pre = (p: string) => early.records.filter((x: any) =>
    x.record.platform === p).length;
  const first = w.time.iso();
  for (let d = 0; d < 30; d += 1) {
    if (d < WORDS.length) await dailyPost(r, d);
    r.clock.metaMs = w.time.ms() + 24 * 3_600_000;
    r.clock.followers += 3;
    await oneDay(w, svc);
    await answerFresh(r);
  }
  await drain(w);
  const day: any = await w.ports.store.list(client, "daily-reading");
  const by: Record<string, Record<string, number>> = {};
  for (const x of day.records) {
    const k = x.record.platform;
    (by[k] ??= {})[x.record.state] = (by[k]?.[x.record.state] ?? 0) + 1;
  }
  for (const p of ["instagram", "tiktok", "x"]) {
    expect(by[p]).toEqual({ read: pre(p) + 30 });
  }
  await onlyLostDays(r, day.records);
  const acts: any = await w.ports.store.list(client, "action");
  expect(acts.records.filter((a: any) => a.record.outcome === "expired"))
    .toEqual([]);
  const posts: any = await w.ports.store.list(client, "post",
    (p: any) => p.platform === "instagram");
  const pub = posts.records.filter((p: any) => p.record.state
    === "public");
  expect(pub.length).toBe(1 + WORDS.length);
  r.acct.add("Thirty days", "The service ticked a day at a time from "
    + `${first.slice(0, 10)}; each day's reading was a unit of the queue; `
    + "a picture a day was released by the client and published by the "
    + "worker through Meta. TikTok and X give totals, so a day of theirs "
    + "is the difference of two readings, marked as derived.",
  { readings: by, published: pub.length });
}

export async function judgementsAndAlarms(r: Road) {
  const { w, client } = r;
  const pr: any = await w.ports.store.list(client, "post-reading");
  const marks = (plat: string) => pr.records.filter((x: any) =>
    x.record.platform === plat && x.record.state === "read").length;
  expect(marks("instagram")).toBeGreaterThanOrEqual(40);
  expect(marks("tiktok")).toBe(0);
  const pj: any = await w.ports.store.list(client, "post-judgement");
  const verdicts: Record<string, number> = {};
  for (const x of pj.records) {
    verdicts[x.record.verdict] = (verdicts[x.record.verdict] ?? 0) + 1;
  }
  const poor = pj.records.find((x: any) => x.record.actual === 30);
  expect(poor.record).toMatchObject({ verdict: "behind", median: 100 });
  const al: any = await w.ports.store.list(client, "alarm");
  const kinds: Record<string, number> = {};
  for (const a of al.records) kinds[a.record.kind] = (kinds[a.record.kind]
    ?? 0) + 1;
  expect(kinds["week-behind"]).toBe(1);
  expect(kinds["post-behind"]).toBe(1);
  r.acct.add("Judged and alarmed", "Each Instagram post was read at 1, "
    + "24, 72 hours and 7 days; the ninth, whose reach was 30 against a "
    + "median of 100, was judged behind and raised an alarm once; the "
    + "week of low reach raised one more.", { verdicts, alarms: kinds },
  undefined);
  // every platform was read: no run of days missed, so no such alarm
  expect(kinds["days-not-read"]).toBeUndefined();
}

export async function answerAlarm(r: Road) {
  const { w, client } = r;
  expect(r.answered).toHaveLength(1);
  const al: any = await w.ports.store.list(client, "alarm");
  const rec = (k: string) => al.records.find((a: any) =>
    `${a.record.kind}/${a.record.subject}` === k).record;
  for (const k of r.answered) {
    expect(rec(k).answer).toMatchObject({ by: "account-manager",
      kind: "reason" });
  }
  // the alarms nobody answered went up to the operations manager, once
  const open = al.records.filter((a: any) => !a.record.answer);
  const up = open.filter((a: any) => a.record.escalatedTo
    === "operations-manager");
  const waits = await waitingSlots(r, ["rim_202612_001",
    "rim_202612_005"]);
  expect(waits.map((x) => x.slot).sort()).toEqual(
    [2, 3, 4, 6, 7].map((n) => `rim_202612_00${n}`));
  const week = up.filter((a: any) => a.record.kind === "week-behind");
  expect(week).toHaveLength(1);
  expect(up.map((a: any) => `${a.record.kind}/${a.record.subject}`).sort())
    .toEqual([`week-behind/${week[0].record.subject}`,
      ...waits.map((x) => x.subject)].sort());
  const om = await asAgent(w, client, "operations-manager",
    "client-report", r.period);
  const x = week[0].record;
  const a: any = await om.call("alarm_answer", { client, kind: x.kind,
    subject: x.subject, answer: { kind: "reason", words: "The week ran low "
      + "while the shop was shut for the holiday; no change to the plan." } });
  expect(a.ok, JSON.stringify(a)).toBe(true);
  r.acct.add("Alarms answered", "The account manager answered the alarm "
    + "about a post the day it was raised; the week's alarm nobody "
    + "answered went up to the operations manager, once, who answered it.",
  { answeredByAccountManager: r.answered, sentUp: up.length,
    stillOpen: open.length });
}

export async function learningNote(r: Road) {
  const { w, client } = r;
  const an = await asAgent(w, client, "marketing-analyst",
    "performance-report", r.period);
  const a: any = await an.call("learning_note", { client,
    week: "2026-W51" });
  expect(a.ok, JSON.stringify(a)).toBe(true);
  const n: any = await w.ports.store.list(client, "learning-note");
  expect(n.records).toHaveLength(1);
  const note = n.records[0].record;
  expect(note.week).toBe("2026-W51");
  expect(note.findings.length).toBeGreaterThan(0);
  r.acct.add("Learning note", "The analyst had the note of week 51 "
    + "written from the 72-hour judgements of its posts; every finding "
    + "names its posts.", { findings: note.findings.map((f: any) =>
    `${f.about} "${f.label}" ${f.direction} (${f.strength}, ${
      f.posts.length} posts)`) });
}

const calendars = async (r: Road) => {
  const l: any = await r.w.ports.store.list(r.client, "document",
    (d: any) => d.envelope.artifact === "content-calendar"
      && d.period === r.period);
  return l.records;
};

/** The next month: ordered, said yes to and paid before any of its work
 * is made. Social is sold by the month; the order keeps the period
 * entered with the budgets as the key of its plan. */
export async function nextOrder(r: Road) {
  const { s, w, client } = r;
  const first = r.period;
  r.period = nextPeriod(w.time.iso());
  const start = r.period.slice(0, 10);
  // not before the first period has run its thirty days
  expect(start >= marketingPeriodShift(first, 1)!.slice(0, 10)).toBe(true);
  const budget = await w.services.setup.saveBudgets({ session: r.session,
    client, contentCreating: "800.00", boostingAndOthers: "400.00",
    start, days: 30 });
  expect(budget, JSON.stringify(budget)).toMatchObject({ ok: true });
  const order = await orderMonth(r, start);
  expect(order.period).toEqual(monthPeriod(start));
  expect(marketingOrderPlanKey(order)).toBe(r.period);
  await sayYes(r);
  await walk(r);
  expect(await calendars(r)).toHaveLength(0);
  r.mark = w.said.length;
  await payOnPage(r, "evt_road_2");
  const invs = await s.book.invoices(r.client);
  expect(invs.map((i: any) => i.number)).toEqual([
    "INV-operator-own-2026-00001", "INV-operator-own-2027-00001"]);
  r.acct.add("The next month is invoiced", "The January order was said yes "
    + "to and paid, and numbered; the year of the invoice follows its date.",
  { invoices: invs.map((i: any) => i.number) });
}

export async function nextCalendar(r: Road) {
  const { w, client } = r;
  await walk(r);
  const mine = w.said.slice(r.mark).map((x) => x.text);
  // the calendar is held for ignoring the signed note; the agent cites
  // it in the header's own field, as the refusal asks, and it is kept
  const held = mine.filter((x) => /learning note of 2026-W51 is not cited/
    .test(x));
  const names = mine.filter((x) => /a client reads this document and it/
    .test(x));
  expect(held.length).toBeGreaterThan(0);
  expect(names).toHaveLength(0);
  const cal = await calendars(r);
  expect(cal.length).toBeGreaterThan(0);
  const cited = cal[0].record.body.calendarHeader.learningNote;
  expect(cited).toMatchObject({ week: "2026-W51", applied: true });
  const tasks: any = await w.ports.store.list(client, "task", (x: any) =>
    x.artifact === "content-calendar" && x.period === r.period);
  expect(tasks.records.map((x: any) => x.record.state)).not.toContain(
    "blocked");
  r.acct.add("The next calendar", "In January the calendar for the next period "
    + "was held because it ignored the signed note of week 51; the "
    + "agent cited the note in the header's own field, with the week and "
    + "what changed because of it, and the calendar was kept.",
  { held: held.length, cited });
}
