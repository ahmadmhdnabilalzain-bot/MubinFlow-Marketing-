// What a finished piece cost, from its attempts, its finishing acts and
// its run records, by craft; and what a kind of piece costs once at
// least five have finished. Dollar costs are millionths of a dollar.
import type {
  MarketingContentKind, MarketingCostTable,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingMachineRates } from "./machine-rates";

/** Machine rates by device: millionths of a dollar for one hour. */
export type MarketingMachineRates = Record<string, number>;

/** Pieces needed before the observed cost replaces the setting. */
export const MARKETING_OBSERVED_MIN = 5;

/** The states of a piece that is finished. */
const FINISHED = ["ready", "approved", "scheduled", "published",
  "settled"];

export type MarketingPieceCost = {
  byCraft: { generation: number; finishing: number; agents: number;
    other: number };
  machineMs: number;
  /** Devices that did work but have no rate: their time is counted in
   * `machineMs` and costs nothing here. */
  unrated: string[];
  total: number;
};

async function rows(ops: MarketingStoreOps, client: string, piece: string) {
  const [at, ac, ce] = await Promise.all([
    ops.list(client, "media-attempt", (r) => r.piece === piece),
    ops.list(client, "finishing-act", (r) => r.piece === piece),
    ops.list(client, "cost-entry", (r) => r.piece === piece),
  ]);
  const pick = <T>(l: { ok: boolean; records?: { record: T }[] }) =>
    l.ok ? (l.records ?? []).map((x) => x.record) : [];
  return { attempts: pick(at as never) as any[],
    acts: pick(ac as never) as any[], entries: pick(ce as never) as any[] };
}

/** One piece's cost by craft. A cost entry of a job counts as
 * generation only where the piece has no attempt records. */
export async function marketingPieceCost(ops: MarketingStoreOps,
  client: string, piece: string, rates?: MarketingMachineRates):
  Promise<MarketingPieceCost> {
  rates ??= marketingMachineRates(new Date().toISOString().slice(0, 10))
    .rates;
  const { attempts, acts, entries } = await rows(ops, client, piece);
  const sum = (xs: { cost: number }[]) =>
    xs.reduce((n, x) => n + x.cost, 0);
  const jobs = entries.filter((e) => e.source.type === "job");
  const generation = attempts.length > 0 ? sum(attempts) : sum(jobs);
  const agents = sum(entries.filter((e) => e.source.type === "run"));
  const other = sum(entries.filter((e) =>
    e.source.type !== "run" && e.source.type !== "job"));
  const unrated = new Set<string>();
  let finishing = 0;
  for (const a of acts) {
    const rate = rates[a.device] ?? rates[Object.keys(rates).find((k) =>
      k.toLowerCase() === String(a.device).toLowerCase()) ?? ""];
    if (rate === undefined) { if (a.machineMs > 0) unrated.add(a.device); }
    else finishing += Math.round((a.machineMs / 3_600_000) * rate);
  }
  const machineMs = acts.reduce((n, a) => n + a.machineMs, 0);
  return { byCraft: { generation, finishing, agents, other }, machineMs,
    unrated: [...unrated].sort(),
    total: generation + finishing + agents + other };
}

export type MarketingObservedCost = {
  kind: MarketingContentKind; finished: number; perPiece: number;
  byCraft: MarketingPieceCost["byCraft"]; replaces: boolean;
};

/** The mean cost of the finished pieces of a kind across the clients
 * named (all clients if none). `replaces` is true from five pieces. */
export async function marketingObservedCost(store: {
  operatorViewClientIds(): Promise<{ ok: boolean; clients?: string[] }>;
} & MarketingStoreOps, kind: MarketingContentKind,
  rates?: MarketingMachineRates, clients?: string[]):
  Promise<MarketingObservedCost> {
  const names = clients ?? ((await store.operatorViewClientIds())
    .clients ?? []);
  const craft = { generation: 0, finishing: 0, agents: 0, other: 0 };
  let finished = 0; let total = 0;
  for (const c of names) {
    const l = await store.list(c, "piece",
      (p) => p.kind === kind && FINISHED.includes(p.state));
    if (!l.ok) continue;
    for (const { record: p } of l.records) {
      const x = await marketingPieceCost(store, c, p.id, rates);
      finished++; total += x.total;
      for (const k of Object.keys(craft) as (keyof typeof craft)[]) {
        craft[k] += x.byCraft[k];
      }
    }
  }
  const mean = (n: number) => (finished ? Math.round(n / finished) : 0);
  return { kind, finished, perPiece: mean(total),
    byCraft: { generation: mean(craft.generation),
      finishing: mean(craft.finishing), agents: mean(craft.agents),
      other: mean(craft.other) },
    replaces: finished >= MARKETING_OBSERVED_MIN };
}

export type MarketingCostShown = {
  kind: MarketingContentKind; per: string; setting: number;
  observed?: { finished: number; perPiece: number };
  /** Where `value` comes from: the setting, or the observed cost. */
  used: "setting" | "observed"; value: number;
};

/** The cost table beside what was observed. An observed cost replaces
 * a row only from five finished pieces, and only for a row counted per
 * piece; otherwise the setting stands and the observed cost is shown
 * beside it. */
export function marketingCostShown(table: MarketingCostTable,
  observed: MarketingObservedCost[]): MarketingCostShown[] {
  return table.rows.map((r) => {
    const o = observed.find((x) => x.kind === r.kind);
    const shown = o && o.finished > 0
      ? { observed: { finished: o.finished, perPiece: o.perPiece } } : {};
    const use = !!o && o.replaces && r.per === "piece";
    return { kind: r.kind, per: r.per, setting: r.typicalCost, ...shown,
      used: use ? "observed" : "setting",
      value: use ? o.perPiece : r.typicalCost };
  });
}
