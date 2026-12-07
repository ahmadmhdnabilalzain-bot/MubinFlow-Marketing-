// Steps 14 to 18: thirty days of figures with a post a day, a post
// judged behind, an alarm answered, a learning note, the next month's
// calendar, the next month's invoice.
import { expect } from "vitest";
import {
  asAgent, drain, enterTargets, oneDay, openService,
} from "./figures";
import { enterPiece } from "./pieces";
import { WORDS, type Road } from "./road";
import { walk } from "./steps-study";

const periodOf = (iso: string) => iso.slice(0, 7);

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

/** The account manager answers each alarm about the client's own
 * figures the day it is raised, through the tool host. */
async function answerFresh(r: Road) {
  const { w, client } = r;
  const al: any = await w.ports.store.list(client, "alarm", (a: any) =>
    !a.answer && !a.escalatedAt && a.kind !== "days-not-read");
  for (const x of al.records) {
    const am = await asAgent(w, client, "account-manager", "client-report",
      "2026-12");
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
  await enterTargets(w, client, "2026-12", "2026-12-07");
  // the service ticked twice for silence: those days were read then
  const early: any = await w.ports.store.list(client, "daily-reading");
  const pre = early.records.filter((x: any) => x.record.platform
    === "instagram").length;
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
  expect(by["instagram"]).toEqual({ read: pre + 30 });
  const posts: any = await w.ports.store.list(client, "post",
    (p: any) => p.platform === "instagram");
  const pub = posts.records.filter((p: any) => p.record.state
    === "public");
  expect(pub.length).toBe(1 + WORDS.length);
  r.acct.add("Thirty days", "The service ticked a day at a time from "
    + `${first.slice(0, 10)}; each day's reading was a unit of the queue; `
    + "a picture a day was released by the client and published by the "
    + "worker through Meta.", { readings: by, published: pub.length },
  "connect-tiktok and connect-x (their results answer holds account "
    + "totals and a list of videos or nothing, never `days[]` and "
    + "`posts[].figures`) and the figures jobs (read `days[]` and "
    + "`posts[]`, which only Meta's connector gives): every TikTok and X "
    + "day and post fails to read");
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
  kinds["days-not-read"] ? "figures jobs (raise `days-not-read` under a "
    + "subject that moves each day: the run's start, found by looking "
    + "back up to 60 days) and a platform never read (TikTok, X): "
    + `${kinds["days-not-read"]} alarms in 30 days instead of one each`
    : undefined);
}

export async function answerAlarm(r: Road) {
  const { w, client } = r;
  expect(r.answered).toHaveLength(2);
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
  expect(up.length).toBeGreaterThan(0);
  const om = await asAgent(w, client, "operations-manager",
    "client-report", "2026-12");
  const x = up[0].record;
  const a: any = await om.call("alarm_answer", { client, kind: x.kind,
    subject: x.subject, answer: { kind: "reason", words: "TikTok and X "
      + "give no figures by day; the connectors are being read again." } });
  expect(a.ok, JSON.stringify(a)).toBe(true);
  r.acct.add("Alarms answered", "The account manager answered the two "
    + "alarms about the client's own figures the day they were raised; "
    + "the alarms nobody answered went up to the operations manager, "
    + "who answered one.", { answeredByAccountManager: r.answered,
    sentUp: up.length, stillOpen: open.length });
}

export async function learningNote(r: Road) {
  const { w, client } = r;
  const an = await asAgent(w, client, "marketing-analyst",
    "performance-report", "2026-12");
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

export async function nextCalendar(r: Road) {
  const { w, client } = r;
  r.period = periodOf(w.time.iso());
  expect(r.period).toBe("2027-01");
  const budget = await w.services.setup.saveBudgets({ session: r.session,
    client, contentCreating: "800.00", boostingAndOthers: "400.00",
    days: 31 });
  expect(budget, JSON.stringify(budget)).toMatchObject({ ok: true });
  const before = w.said.length;
  await walk(r);
  const mine = w.said.slice(before).map((x) => x.text);
  // the calendar is held for ignoring the signed note; the agent cites
  // it as the refusal asks; the document a client reads may not name
  // the tool, and the marker is the tool's name
  const held = mine.filter((x) => /learning note of 2026-W51 is not cited/
    .test(x));
  const names = mine.filter((x) => /a client reads this document and it/
    .test(x) && /learning_note/.test(x));
  expect(held.length).toBeGreaterThan(0);
  expect(names.length).toBeGreaterThan(0);
  const cal: any = await w.ports.store.list(client, "document", (d: any) =>
    d.envelope.artifact === "content-calendar" && d.period === r.period);
  expect(cal.records).toHaveLength(0);
  const tasks: any = await w.ports.store.list(client, "task", (x: any) =>
    x.artifact === "content-calendar" && x.period === r.period);
  expect(tasks.records.map((x: any) => x.record.state)).toEqual(
    ["blocked"]);
  const esc: any = await w.ports.store.list(client, "task", (x: any) =>
    x.artifact === "escalation");
  r.acct.add("The next calendar", "In January the calendar for the new "
    + "month was held because it ignored the signed note of week 51; the "
    + "agent cited the note as the refusal asked, and the document was "
    + "refused again: a client reads it, and the note's marker names "
    + "the tool. No calendar was made, so the month's plan could not be "
    + "put to the client.", { calendarTask: "blocked",
    escalationTasksBlocked: esc.records.length },
  "engine (a calendar must carry the line `learning-note/<week>`) and "
    + "contract (a document a client reads may not name a tool; "
    + "`learning-note` and even `learning note` are read as the tool "
    + "`learning_note`): no calendar can both cite and be released");
}

export async function nextInvoice(r: Road) {
  const { s, w } = r;
  const month = r.period;
  const c = await s.flow.choose(r.client, "standard");
  if (!c.ok) throw new Error(`${c.code}: ${c.message}`);
  expect(c.order.month).toBe(month);
  const p: any = await s.flow.pay(r.client, c.order.id, {
    success: "https://x.test/ok", cancel: "https://x.test/no" });
  expect(p.ok, JSON.stringify(p)).toBe(true);
  const placed = await s.book.order(r.client, c.order.id);
  const ev = r.stripe.event({ session: placed!.session!, client: r.client,
    period: c.order.id, amount: c.order.grossFils, id: "evt_road_2" },
  w.time.ms());
  const u = await w.h.queue.enqueue({ client: r.client, kind:
    "payment-callback", key: "evt_road_2", payload: ev });
  expect((await w.waitUnit(u.unit.id)).state).toBe("done");
  const invs = await s.book.invoices(r.client);
  expect(invs.map((i: any) => i.number)).toEqual([
    "INV-operator-own-2026-00001", "INV-operator-own-2027-00001"]
    .slice(0, invs.length));
  expect(invs).toHaveLength(2);
  r.acct.add("The month is invoiced", "The January order was paid and "
    + "numbered; the year of the invoice follows its date.", {
    invoices: invs.map((i: any) => i.number) });
}
