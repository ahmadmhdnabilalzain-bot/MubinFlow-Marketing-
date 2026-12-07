// What is learned and when to post: the week's learning note, written
// from the 72-hour judgements and held to its evidence; and the hour,
// answered from the best of four sources.
import { marketingPostHour, type HourAnswer }
  from "@payroll/engine/marketing";
import { marketingWriteLearningNote } from "@payroll/marketing/marketing";
import type { FigureDeps } from "./figures-deps";
import { gulfHour } from "./figures-time";

/** Writes the note of a week from the judgements of its posts. */
export async function writeLearningNote(d: FigureDeps, client: string,
  week: string): Promise<{ ok: true; findings: number } | { ok: false;
  why: string }> {
  return marketingWriteLearningNote(d.store, client, week, await d.now());
}

/** The hours to post on for a platform, with the route used. */
export async function hourToPost(d: FigureDeps, client: string,
  platform: string): Promise<HourAnswer> {
  const a = await d.read(client, { client, platform, question: "audiences" });
  const online = a.ok ? ((a.answer.data as { audience?: {
    onlineFollowers?: Record<string, number> } } | null)?.audience
    ?.onlineFollowers) : undefined;
  // The platform's hour keys are read as UTC hours: shifted to Gulf time.
  const audience = online ? Object.entries(online).map(([h, v]) => ({
    hour: (Number(h) + 4) % 24, active: v })) : [];
  const posts = await d.store.list(client, "post",
    (p) => p.platform === platform && p.state === "public");
  const readings = await d.store.list(client, "post-reading",
    (r) => r.platform === platform && r.mark === "72h"
      && r.state === "read");
  const when = new Map((posts.ok ? posts.records : []).map((p) =>
    [p.record.id, p.record.publishedAt ?? p.record.dueAt]));
  const own = (readings.ok ? readings.records : []).flatMap((r) => {
    const at = when.get(r.record.post);
    const v = r.record.figures?.reach;
    return at ? [{ hour: gulfHour(at),
      result: typeof v === "number" ? v : null }] : [];
  });
  const pub = await d.store.list(client, "public-post",
    (p) => p.platform === platform);
  const leaders = (pub.ok ? pub.records : []).map((p) => ({
    hour: gulfHour(p.record.postedAt),
    result: p.record.views ?? p.record.likes ?? null }));
  return marketingPostHour({ platform, audience, own, leaders });
}
