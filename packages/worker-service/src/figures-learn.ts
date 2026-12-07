// What is learned and when to post: the week's learning note, written
// from the 72-hour judgements and held to its evidence; and the hour,
// answered from the best of four sources.
import {
  marketingNoteFindings, marketingNoteProblems, marketingPostHour,
  type HourAnswer, type NotePost,
} from "@payroll/engine/marketing";
import type { FigureDeps } from "./figures-deps";
import { createOnce } from "./figures-store";
import { gulfDay, gulfHour, isoWeekOf } from "./figures-time";

const words = (s: string | undefined) => (s ?? "").trim().split(/\s+/)
  .filter(Boolean);
const lengthOf = (n: number) => n === 0 ? "no words"
  : n <= 12 ? "short" : n <= 40 ? "medium" : "long";
const windowOf = (h: number) => `${String(h - (h % 3)).padStart(2, "0")}:00`
  + ` to ${String(h - (h % 3) + 2).padStart(2, "0")}:59`;

/** Writes the note of a week from the judgements of the posts that went
 * out in it. Returns the findings written, or why none were. */
export async function writeLearningNote(d: FigureDeps, client: string,
  week: string): Promise<{ ok: true; findings: number } | { ok: false;
  why: string }> {
  const j = await d.store.list(client, "post-judgement");
  const posts = await d.store.list(client, "post");
  if (!j.ok || !posts.ok) return { ok: false, why: "records unreadable" };
  const by = new Map(posts.records.map((p) => [p.record.id, p.record]));
  const rows: NotePost[] = [];
  for (const { record: x } of j.records) {
    const p = by.get(x.post);
    if (!p || isoWeekOf(gulfDay(p.dueAt)) !== week) continue;
    const w = words(p.words);
    rows.push({ id: x.post, hook: w.slice(0, 3).join(" ").toLowerCase()
      || "no words", kind: p.kind, length: lengthOf(w.length),
    hour: windowOf(gulfHour(p.dueAt)),
    ratio: x.verdict === "too-few-to-judge" || !x.median || x.actual === null
      ? null : x.actual / x.median });
  }
  const findings = marketingNoteFindings(rows);
  if (findings.length === 0) return { ok: false,
    why: "no group of posts did better or worse than usual" };
  const note = { client, week, findings, signedBy: "marketing-analyst" as
    const, signedAt: await d.now() };
  const bad = marketingNoteProblems(note, j.records.map((x) => x.record.post));
  if (bad.length > 0) return { ok: false, why: bad.join("; ") };
  return await createOnce(d.store, client, "learning-note", note)
    ? { ok: true, findings: findings.length }
    : { ok: false, why: "the note of this week exists" };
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
    [p.record.id, p.record.dueAt]));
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
