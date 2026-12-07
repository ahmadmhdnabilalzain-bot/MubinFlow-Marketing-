// Steps 14 to 18: thirty days of figures with a post a day, a post
// judged behind, an alarm answered, a learning note, the next month's
// calendar, the next month's invoice.
import { expect } from "vitest";
import { drain, enterTargets, oneDay, openService } from "./figures";
import { bindRelease, enterPiece } from "./pieces";
import { WORDS, type Road } from "./road";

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
  await bindRelease(w, client, p.action.id);
  return p;
}

export async function thirtyDays(r: Road) {
  const { w, client } = r;
  const svc = openService(w);
  await enterTargets(w, client, "2026-12", "2026-12-07");
  const first = w.time.iso();
  for (let d = 0; d < 30; d += 1) {
    if (d < WORDS.length) await dailyPost(r, d);
    r.clock.metaMs = w.time.ms() + 24 * 3_600_000;
    r.clock.followers += 3;
    await oneDay(w, svc);
  }
  await drain(w);
  const day: any = await w.ports.store.list(client, "daily-reading");
  const by: Record<string, Record<string, number>> = {};
  for (const x of day.records) {
    const k = x.record.platform;
    (by[k] ??= {})[x.record.state] = (by[k]?.[x.record.state] ?? 0) + 1;
  }
  expect(by["instagram"]).toEqual({ read: 30 });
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
  expect(pr.records.filter((x: any) => x.record.platform === "tiktok"
    && x.record.state === "read")).toHaveLength(0);
  const pj: any = await w.ports.store.list(client, "post-judgement");
  const verdicts: Record<string, number> = {};
  for (const x of pj.records) {
    verdicts[x.record.verdict] = (verdicts[x.record.verdict] ?? 0) + 1;
  }
  const poor = pj.records.find((x: any) => x.record.actual === 30);
  console.log("VERDICTS", JSON.stringify(verdicts), JSON.stringify(
    poor?.record));
  const al: any = await w.ports.store.list(client, "alarm");
  const kinds: Record<string, number> = {};
  for (const a of al.records) kinds[a.record.kind] = (kinds[a.record.kind]
    ?? 0) + 1;
  console.log("ALARMKINDS", JSON.stringify(kinds));
  r.acct.add("Judged and alarmed", "figures", { verdicts, alarms: kinds });
}
