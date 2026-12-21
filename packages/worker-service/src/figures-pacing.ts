// The pacing watch's read side: what the plan needs when a figure is
// behind the previous period at the same day. The computation is the
// engine's (`marketingPacingRecords`); this reads the days, the chosen
// targets' start and the judged posts from the store, and nothing more.
import {
  MARKETING_DAY_FIGURES, type MarketingDailyReading,
} from "@payroll/contract";
import {
  marketingChannelFigures, marketingPacingCycle, marketingPacingRecords,
  type ChannelFigures, type PeriodPacingRecord,
} from "@payroll/engine/marketing";
import type { FigureDeps } from "./figures-deps";
import { dailyReadings } from "./figures-store";
import { dayPlus } from "./figures-time";

export type PacingRead = { records: PeriodPacingRecord[];
  channels: ChannelFigures[] };

/** The corrective records due for a client on `today`, and the
 * channels' figures of the last two cycles for the client's record
 * (read from the same days). The ads cap is not read here: a boost is
 * held and said so (adsCapLeft null). */
export async function pacingFor(d: FigureDeps, client: string,
  today: string): Promise<PacingRead> {
  const t = await d.store.list(client, "targets");
  const chosen = t.ok ? t.records.map((r) => r.record).filter((g) =>
    g.chosen).sort((a, b) => a.period < b.period ? 1 : -1)[0] : undefined;
  if (!chosen) return { records: [], channels: [] };
  const linked = await d.store.list(client, "connection",
    (c) => c.state === "linked");
  const days = new Map<string, MarketingDailyReading[]>();
  for (const x of linked.ok ? linked.records : []) {
    days.set(x.record.platform, await dailyReadings(d.store, client,
      x.record.platform, dayPlus(today, -90), today));
  }
  const marks = await d.store.list(client, "post-reading");
  const judged = await d.store.list(client, "post-judgement");
  const kind = new Map((marks.ok ? marks.records : []).map((m) =>
    [m.record.post, m.record.kind]));
  const posts = (judged.ok ? judged.records : []).flatMap((j) =>
    kind.has(j.record.post) ? [{ kind: kind.get(j.record.post)!,
      verdict: j.record.verdict }] : []);
  const start = marketingPacingCycle(chosen.startsOn, today);
  return { records: marketingPacingRecords({ days,
    startsOn: chosen.startsOn, today, posts, adsCapLeft: null,
    figures: MARKETING_DAY_FIGURES }),
  channels: start === null ? [] : marketingChannelFigures(days,
    MARKETING_DAY_FIGURES, start) };
}
