// What follows a reading: the standing on each chosen target, the
// alarms of the day, and the judgement of a post at 72 hours.
import type { MarketingTargetRow } from "@payroll/contract";
import {
  MARKETING_GRANT_WARNING_DAYS, marketingJudgePost, marketingNotReadRunning,
  marketingStanding, marketingWeekBehind,
} from "@payroll/engine/marketing";
import {
  marketingCauseStands, marketingExpectedForPost, marketingPostsJob,
} from "@payroll/marketing/marketing";
import { escalateAlarms, raiseAlarm } from "./figures-alarm";
import type { FigureDeps } from "./figures-deps";
import { createOnce, dailyReadings, upsert } from "./figures-store";
import { dayPlus, isoWeekOf, weekDaysOf } from "./figures-time";

/** The rows of the newest targets of a client. */
export async function chosenRows(d: FigureDeps, client: string):
  Promise<{ rows: MarketingTargetRow[]; startsOn: string } | undefined> {
  const l = await d.store.list(client, "targets");
  if (!l.ok) return undefined;
  const t = l.records.map((r) => r.record)
    .sort((a, b) => a.period < b.period ? 1 : -1)[0];
  return t ? { rows: t.rows, startsOn: t.startsOn } : undefined;
}

/** After a day was read or failed: standing, alarms, escalation. */
export async function afterDay(d: FigureDeps, client: string,
  platform: string, day: string): Promise<void> {
  const days = await dailyReadings(d.store, client, platform,
    dayPlus(day, -120), day);
  const t = await chosenRows(d, client);
  for (const row of (t?.rows ?? []).filter((r) => r.platform === platform)) {
    const s = marketingStanding(row, t!.startsOn, day, days);
    await upsert(d.store, client, "standing",
      `${platform}/${row.measure}`, { client, platform: row.platform,
        measure: row.measure, day, standing: s.standing,
        actual: s.actual, pathLow: s.pathLow, pathHigh: s.pathHigh,
        reason: s.reason });
    await weekAlarm(d, client, row, t!.startsOn, day, days);
  }
  await notReadAlarm(d, client, platform, day);
  await lapseAlarm(d, client, platform, day);
  await closeGone(d, client);
  await escalateAlarms(d, client);
}

/** A figures row whose cause has gone closes by itself. */
async function closeGone(d: FigureDeps, client: string) {
  const open = await d.store.list(client, "alarm", (a) =>
    (a.kind === "week-behind" || a.kind === "grant-lapse")
    && a.closedAt === undefined);
  if (!open.ok) return;
  const at = await d.now();
  for (const { record: a, version } of open.records) {
    if (await marketingCauseStands(d.store, a, at) !== null) continue;
    await d.store.replace(client, "alarm",
      { ...a, closedAt: at, closedWhy: "its cause went away" }, version);
  }
}

async function weekAlarm(d: FigureDeps, client: string,
  row: MarketingTargetRow, startsOn: string, day: string,
  days: Parameters<typeof marketingWeekBehind>[3]) {
  const last = dayPlus(day, -((new Date(`${day}T00:00:00Z`).getUTCDay()
    + 6) % 7) - 1);
  const w = marketingWeekBehind(row, startsOn, weekDaysOf(last), days);
  if (w.behind !== true) return;
  await raiseAlarm(d, client, "week-behind",
    `${row.platform}/${row.measure}/${isoWeekOf(last)}`,
    `${row.measure} on ${row.platform}, week ${isoWeekOf(last)}: `
    + w.figures, `${row.measure} on ${row.platform}`,
    await marketingPostsJob(d.store, client, (p) =>
      p.platform === row.platform && p.publishedAt !== undefined
      && isoWeekOf(p.publishedAt.slice(0, 10)) === isoWeekOf(last)));
}

async function lapseAlarm(d: FigureDeps, client: string, platform: string,
  day: string) {
  const c = await d.store.get(client, "connection", platform);
  const on = c.ok ? c.record.lapsesOn : undefined;
  if (!on || on > dayPlus(day, MARKETING_GRANT_WARNING_DAYS)
    || on < day) return;
  await raiseAlarm(d, client, "grant-lapse", `${platform}/${on}`,
    `the access to ${platform} ends on ${on}`, platform);
}

/** After a post was read at 72 hours: its judgement, and an alarm if it
 * is behind. */
export async function afterPost72(d: FigureDeps, client: string,
  post: string): Promise<void> {
  const mine = await d.store.get(client, "post-reading", `${post}/72h`);
  if (!mine.ok || mine.record.state !== "read") return;
  const m = mine.record;
  const all = await d.store.list(client, "post-reading", (r) =>
    r.mark === "72h" && r.state === "read" && r.post !== post
    && r.platform === m.platform && r.kind === m.kind
    && r.postedAt < m.postedAt);
  const peers = (all.ok ? all.records.map((x) => x.record) : [])
    .sort((a, b) => a.postedAt < b.postedAt ? 1 : -1).slice(0, 10)
    .map((r) => ({ id: r.post, figures: r.figures ?? {} }));
  const of = await d.store.get(client, "post", post);
  const expected = await marketingExpectedForPost(d.store, client,
    { platform: m.platform, kind: m.kind, id: post,
      ...(of.ok && of.record.jobNumber
        ? { jobNumber: of.record.jobNumber } : {}) });
  const j = marketingJudgePost({ id: post, figures: m.figures ?? {} },
    peers, expected);
  await createOnce(d.store, client, "post-judgement", { client, post,
    platform: m.platform, kind: m.kind, judgedAt: await d.now(),
    verdict: j.verdict, measure: j.measure, actual: j.actual,
    median: j.median, peers: j.peers,
    ...(j.expected ? { expected: j.expected } : {}), reason: j.reason });
  if (j.verdict === "behind") {
    await raiseAlarm(d, client, "post-behind", post, j.reason,
      `a ${m.kind} on ${m.platform}`,
      await marketingPostsJob(d.store, client, (p) => p.id === post),
      post);
  }
}

/** The days-not-read alarm of a platform: one for the run of days missed,
 * keyed by its first missed day, made when three days running were not
 * read, kept up to date as the run grows, and closed when a day is
 * read. A platform never read has its first day tried as the start. */
async function notReadAlarm(d: FigureDeps, client: string, platform: string,
  day: string) {
  const all = await dailyReadings(d.store, client, platform,
    dayPlus(day, -400), day);
  const ok = new Set(all.filter((x) => x.state === "read")
    .map((x) => x.day));
  const first = all.map((x) => x.day).sort()[0] ?? day;
  let start = day;
  while (start > first && !ok.has(dayPlus(start, -1))) {
    start = dayPlus(start, -1);
  }
  const running = !ok.has(day) && marketingNotReadRunning(all, day);
  const mine = await d.store.list(client, "alarm", (a) =>
    a.kind === "days-not-read" && a.subject.startsWith(`${platform}/`)
    && a.closedAt === undefined);
  const subject = `${platform}/${start}`;
  const now = await d.now();
  for (const { record: a, version } of mine.ok ? mine.records : []) {
    if (running && a.subject === subject) continue;
    await d.store.replace(client, "alarm", { ...a, closedAt: now },
      version);
  }
  if (!running) return;
  const missed = (Date.parse(`${day}T00:00:00Z`)
    - Date.parse(`${start}T00:00:00Z`)) / 86_400_000 + 1;
  const figures = `${missed} days of ${platform} not read, from `
    + `${start} to ${day}`;
  const created = await raiseAlarm(d, client, "days-not-read", subject,
    figures, platform);
  if (created) return;
  const held = mine.ok ? mine.records.find((x) => x.record.subject
    === subject) : undefined;
  if (held && held.record.figures !== figures) {
    await d.store.replace(client, "alarm", { ...held.record, figures },
      held.version);
  }
}
