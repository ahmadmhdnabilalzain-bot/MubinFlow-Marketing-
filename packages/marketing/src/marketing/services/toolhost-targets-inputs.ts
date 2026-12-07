// What `targets_project` reads for itself, never from the agent: the
// client's own results from its linked platform (a baseline, the reach
// of its posts of each kind), the leaders' stored public readings
// where the client has none, and the operator's published figures.
import type {
  MarketingGrowthTargets, MarketingPlatformReadInput,
} from "@payroll/contract";
import {
  marketingSummary, targetPublished, type BaselineReading, type Ranged,
} from "@payroll/engine/marketing";
import type { MarketingToolEnv } from "./toolhost-types";

type Json = Record<string, any>;
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v)
  && v >= 0 ? v : undefined;
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** What the client's own platform gave for the 28 days before today. */
export type Own = { baselines: { unpaidReach?: BaselineReading;
  visits?: BaselineReading }; visitRatio?: Ranged;
  posts: { kind: string; reach: number }[]; span: string;
  said: string };

/** The client's own results, or why there are none. */
export async function ownReading(env: MarketingToolEnv, platform: string,
  today: string): Promise<Own | { said: string }> {
  const { run, ports } = env;
  const link = await ports.store.get(run.client, "connection", platform);
  if (!link.ok || link.record.state !== "linked") {
    return { said: `${platform} is not linked: no reading of the client's` };
  }
  const to = iso(Date.parse(`${today}T00:00:00Z`) - DAY);
  const from = iso(Date.parse(`${to}T00:00:00Z`) - 27 * DAY);
  const r = await ports.connector.read(run.client, { client: run.client,
    platform, question: "results", from, to } as MarketingPlatformReadInput);
  if (!r.ok) return { said: `the platform said (${r.code}): ${r.message}` };
  const d = (r.answer.data ?? {}) as Json;
  const days: Json[] = Array.isArray(d.days) ? d.days : [];
  const span = `${from} to ${to}`;
  const sum = (k: string) => {
    const v = days.map((x) => num(x?.figures?.[k]));
    return v.length === 28 && v.every((x) => x !== undefined)
      ? (v as number[]).reduce((a, b) => a + b, 0) : undefined;
  };
  const reach = sum("reach");
  const visits = sum("profile_views");
  const reading = (k: string) => `account ${k} by day, 28 days ${span}, `
    + "scaled to 30 days (x30/28)";
  const scaled = (v: number) => Math.round(v * 30 / 28);
  const posts = (Array.isArray(d.posts) ? d.posts : []).flatMap((p: Json) =>
    typeof p?.kind === "string" && num(p?.figures?.reach) !== undefined
      ? [{ kind: p.kind as string, reach: p.figures.reach as number }]
      : []);
  return { span, posts, said: `own results, ${span}`,
    baselines: {
      ...(reach === undefined ? {} : { unpaidReach: { value: scaled(reach),
        spanDays: 28 as const, reading: reading("reach") } }),
      ...(visits === undefined ? {} : { visits: { value: scaled(visits),
        spanDays: 28 as const, reading: reading("profile views") } }) },
    ...(reach && visits !== undefined ? { visitRatio: { low: visits / reach,
      high: visits / reach, source: { kind: "own-reading" as const,
        note: `profile views over reach, ${span}` } } } : {}) };
}

/** The median to the best of own posts of a kind, with its count. */
export function ownReach(own: Own, kind: string): Ranged | undefined {
  const s = marketingSummary(own.posts.filter((p) => p.kind === kind)
    .map((p) => p.reach));
  if (s.median === null || s.best === null) return undefined;
  return { low: s.median, high: s.best, source: { kind: "own-reading",
    note: `${s.count} own ${kind} posts, reach, ${own.span}${s.note
      ? ` (${s.note})` : ""}` } };
}

/** The leaders' views for a kind, from stored public readings. Views
 * stand for reach: a public account shows no reach. */
export async function leadersReach(env: MarketingToolEnv, platform: string,
  handles: readonly string[], kind: string): Promise<Ranged | undefined> {
  if (handles.length === 0) return undefined;
  const l = await env.ports.store.list(env.run.client, "public-post", (r) =>
    r.platform === platform && handles.includes(r.handle)
    && r.kind === kind && r.views !== undefined);
  const s = marketingSummary(l.ok ? l.records.map((x) => x.record.views)
    : []);
  if (s.median === null || s.best === null) return undefined;
  return { low: s.median, high: s.best, source: { kind: "leaders-median",
    // No handle: the rows reach the client, who is never told whom the
    // agency studied (LEDGER 4ba).
    note: `${s.count} stored ${kind} posts of the field's leaders, `
      + `views${s.note ? ` (${s.note})` : ""}` } };
}

/** The cost for a thousand people reached, or undefined where no
 * figure is held or the one held is stale. */
export async function costOfThousand(env: MarketingToolEnv,
  platform: string, today: string): Promise<Ranged | undefined> {
  const l = await env.ports.store.list(env.run.client, "published-figures");
  const rows = l.ok ? l.records.map((x) => x.record) : [];
  const latest = rows.sort((a, b) => b.version - a.version)[0];
  return targetPublished(latest, "cost for a thousand reached",
    platform as never, today);
}

export type Held = { record: MarketingGrowthTargets; version: number };
