// The operator's cost screen: the cost table by kind and craft, each
// part's setting beside what was observed and which of the two is in
// use, and what the work that makes no piece costs for each client.
// Only the operator reads it. Dollar costs are millionths of a dollar.
import {
  marketingSpreadByCost, type MarketingSpreadLine,
} from "@payroll/engine/marketing";
import {
  marketingAccountCosts, marketingObservedCost,
  type MarketingObservedCost,
} from "@payroll/marketing/records";
import type { MarketingCostTable } from "@payroll/contract";
import { kit } from "../host";
import type { HostKit } from "../kit";
import type { Seat } from "../seat";
import { no, yes, type Result } from "./common";

type Row = MarketingCostTable["rows"][number];
const OBSERVED = ["generation", "finishing", "agents"] as const;

export type PartView = {
  part: string; micros: number | null;
  /** price-table, setting or demonstration. */
  basis: string; asOf: string; source: string;
  /** What was observed for this part, and how many pieces stand behind
   * it; null where nothing is measured for the part. */
  observed: number | null; pieces: number;
  used: "observed" | "setting" | "demonstration";
};
export type CostRowView = { kind: string; craft: string; per: string;
  total: number; parts: PartView[] };
export type WorkView = { id: string; service: string; name: string;
  total: number; parts: PartView[] };
export type ClientCosts = {
  client: string; name: string; studyMicros: number;
  studyByDocument: { document: string; micros: number }[];
  months: { period: string; micros: number }[];
  unlinked: number;
  /** The latest month spread over the standard tier's lines, in
   * proportion to each line's own cost: the operator's, never shown to
   * the client. */
  spread: { line: string; micros: number }[];
};
export type CostsView = { rows: CostRowView[]; works: WorkView[];
  clients: ClientCosts[]; tableOf: string | null };

function partsOf(row: { parts: Row["parts"] }, kind: string,
  seen: MarketingObservedCost | undefined, per: string): PartView[] {
  return row.parts.map((p) => {
    const o = (OBSERVED as readonly string[]).includes(p.part) && seen
      && seen.finished > 0 && per === "piece"
      ? seen.byCraft[p.part as (typeof OBSERVED)[number]] : null;
    const use = !!seen?.replaces && o !== null && o > 0;
    return { part: p.part, micros: p.micros, basis: p.basis,
      asOf: p.asOf, source: p.source, observed: o,
      pieces: o === null ? 0 : seen!.finished,
      used: use ? "observed"
        : p.basis === "demonstration" ? "demonstration" : "setting" };
  });
}

const total = (r: { parts: Row["parts"] }) =>
  r.parts.reduce((n, p) => n + (p.micros ?? 0), 0);

async function latestTable(k: HostKit, ids: string[]) {
  for (const c of ids) {
    const l = await k.ports.store.list(c, "cost-table");
    if (l.ok && l.records.length > 0) {
      return { client: c, table: l.records.map((r) => r.record)
        .sort((a, b) => b.version - a.version)[0]! };
    }
  }
  return null;
}

async function linesOf(k: HostKit, client: string,
  table: MarketingCostTable): Promise<MarketingSpreadLine[]> {
  const d = await k.ports.store.list(client, "document",
    (x) => x.envelope.artifact === "agency-recommendation");
  const doc = d.ok ? d.records.map((r) => r.record)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0] : null;
  const tiers = (doc?.body as { tiers?: { tier: string; plan: {
    kind: string; perWeek: number; lengthSeconds?: number;
    presents: string }[]; services?: { workId: string }[] }[] })?.tiers;
  const t = tiers?.find((x) => x.tier === "standard");
  const lines: MarketingSpreadLine[] = [];
  for (const p of t?.plan ?? []) {
    const row = table.rows.find((r) => r.kind === p.kind);
    if (!row) continue;
    const units = row.per === "second" ? (p.lengthSeconds
      ?? row.defaultLength) : row.defaultLength;
    lines.push({ id: `${p.presents} ${p.perWeek} a week`,
      cost: Math.round(total(row) * units * p.perWeek * 30 / 7) });
  }
  for (const s of t?.services ?? []) {
    const w = table.works?.find((x) => x.id === s.workId);
    if (w) lines.push({ id: w.name, cost: total(w) });
  }
  return lines;
}

async function clientCosts(k: HostKit, client: string,
  table: MarketingCostTable | null): Promise<ClientCosts> {
  const s = k.ports.store;
  const [a, pr] = await Promise.all([marketingAccountCosts(s, client),
    s.get(client, "profile", client)]);
  const last = a.months.at(-1);
  const lines = table ? await linesOf(k, client, table) : [];
  return { client, name: pr.ok ? pr.record.names.en : client,
    studyMicros: a.study.total,
    studyByDocument: Object.entries(a.study.byDocument)
      .map(([document, micros]) => ({ document, micros }))
      .sort((x, y) => y.micros - x.micros),
    months: a.months.map((m) => ({ period: m.period, micros: m.total })),
    unlinked: a.unlinked,
    spread: last ? marketingSpreadByCost(last.total, lines)
      .map((x) => ({ line: x.id, micros: x.share })) : [] };
}

/** The screen's facts, from a host's kit. */
export async function costsOf(k: HostKit): Promise<Result<CostsView>> {
  const ids = await k.ports.store.operatorViewClientIds();
  if (!ids.ok) return no(ids.code, ids.message);
  const found = await latestTable(k, ids.clients);
  const table = found?.table ?? null;
  const rows: CostRowView[] = [];
  for (const r of table?.rows ?? []) {
    const seen = await marketingObservedCost(k.ports.store,
      r.kind as never);
    rows.push({ kind: r.kind, craft: r.craft, per: r.per,
      total: total(r), parts: partsOf(r, r.kind, seen, r.per) });
  }
  const works = (table?.works ?? []).map((w) => ({ id: w.id,
    service: w.service, name: w.name, total: total(w),
    parts: partsOf(w, w.id, undefined, "job") }));
  const clients = await Promise.all(ids.clients.map((c) =>
    clientCosts(k, c, table)));
  return yes({ rows, works, clients, tableOf: found?.client ?? null });
}

/** The cost screen. Operator only. */
export async function costsView(seat: Seat): Promise<Result<CostsView>> {
  if (seat.reader !== "operator") {
    return no("wrong-role", "Only the operator reads the costs.");
  }
  return costsOf(await kit());
}
