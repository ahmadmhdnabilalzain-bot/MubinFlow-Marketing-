// Agency margin: what each piece and each client earned over what it
// cost. Source read (2026-12-10): the `cost-control` playbook and the
// `agency-scorecard` template of this repository (margin = price minus
// cost; delivery margin as a percent); money in whole fils as in
// `plan-size.ts`. The cost is the sum of cost entries (their AED
// amounts, already fixed by the rate on each entry); the price is what
// the piece was sold at. Nothing is estimated here.
import type { MarketingCostEntry } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  MARKETING_MAX_FILS, marketingFilsToMoney, marketingMoneyToFils,
  marketingSignedMoney,
} from "./plan-size";

/** What a piece was sold for. */
export type MarketingSale = { piece: string; client: string;
  price: string };

export type MarketingMarginRow = {
  id: string; revenue: string; cost: string; margin: string;
  /** Margin over revenue, percent to one decimal; null with no revenue. */
  marginPercent: number | null;
};

export type MarketingMargins = {
  ok: true; pieces: MarketingMarginRow[]; clients: MarketingMarginRow[];
  /** Cost entries of a piece nobody priced, by client: shown, never
   * hidden in a margin. */
  unpricedCost: { client: string; cost: string }[];
  agency: MarketingMarginRow;
};

type Code = "bad-price" | "bad-cost" | "foreign-entry" | "too-large"
  | "duplicate-sale";

const pct = (m: number, r: number) =>
  r === 0 ? null : Math.round((1000 * m) / r) / 10;

function row(id: string, revenue: number, cost: number): MarketingMarginRow {
  return { id, revenue: marketingFilsToMoney(revenue)!,
    cost: marketingFilsToMoney(cost)!,
    margin: marketingSignedMoney(revenue - cost)!,
    marginPercent: pct(revenue - cost, revenue) };
}

/** Margin per piece, per client and for the agency, from the sales
 * and the cost entries. An entry for a client other than its
 * piece's sale is refused. */
export function marketingMargins(input: {
  sales: readonly MarketingSale[];
  costs: readonly MarketingCostEntry[];
}): MarketingMargins | MarketingRefusal<Code> {
  const sold = new Map<string, { client: string; fils: number }>();
  for (const s of input.sales) {
    const f = marketingMoneyToFils(s.price);
    if (f === null) {
      return marketingRefuse("bad-price",
        `The price of ${s.piece} is not an amount.`);
    }
    if (sold.has(s.piece)) {
      return marketingRefuse("duplicate-sale", `${s.piece} is sold twice.`);
    }
    sold.set(s.piece, { client: s.client, fils: f });
  }
  const cost = new Map<string, number>();
  const loose = new Map<string, number>();
  for (const c of input.costs) {
    const f = marketingMoneyToFils(c.costAed);
    if (f === null) {
      return marketingRefuse("bad-cost", "A cost is not an amount.");
    }
    const s = c.piece === undefined ? undefined : sold.get(c.piece);
    if (s && s.client !== c.client) {
      return marketingRefuse("foreign-entry",
        `A cost for ${c.piece} belongs to another client.`);
    }
    const map = s ? cost : loose;
    const key = s ? c.piece! : c.client;
    map.set(key, (map.get(key) ?? 0) + f);
  }
  return assemble(sold, cost, loose);
}

function assemble(sold: Map<string, { client: string; fils: number }>,
  cost: Map<string, number>, loose: Map<string, number>):
  MarketingMargins | MarketingRefusal<"too-large"> {
  const pieces = [...sold].map(([id, s]) =>
    ({ id, client: s.client, rev: s.fils, cost: cost.get(id) ?? 0 }));
  const byClient = new Map<string, { rev: number; cost: number }>();
  for (const p of pieces) {
    const c = byClient.get(p.client) ?? { rev: 0, cost: 0 };
    byClient.set(p.client, { rev: c.rev + p.rev, cost: c.cost + p.cost });
  }
  for (const [client, fils] of loose) {
    const c = byClient.get(client) ?? { rev: 0, cost: 0 };
    byClient.set(client, { rev: c.rev, cost: c.cost + fils });
  }
  const rev = [...byClient.values()].reduce((s, c) => s + c.rev, 0);
  const all = [...byClient.values()].reduce((s, c) => s + c.cost, 0);
  if (rev > MARKETING_MAX_FILS || all > MARKETING_MAX_FILS) {
    return marketingRefuse("too-large",
      "An amount is too large to add up.");
  }
  return { ok: true,
    pieces: pieces.map((p) => row(p.id, p.rev, p.cost)),
    clients: [...byClient].map(([id, c]) => row(id, c.rev, c.cost)),
    unpricedCost: [...loose].map(([client, f]) =>
      ({ client, cost: marketingFilsToMoney(f)! })),
    agency: row("agency", rev, all) };
}
