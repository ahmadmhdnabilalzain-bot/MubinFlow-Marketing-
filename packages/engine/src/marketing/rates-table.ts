// The rate table: holds dated UAE rate rows and answers a lookup with
// the range and its source, or refuses with "not known" and who is
// asked. It never invents a figure and never reads a clock: the day
// is passed in. Basis rules from
// skills/ppc-specialist/playbooks/media-flowchart.md (2026-12-10).
import { MARKETING_RUNAWAY_ITEMS } from "@payroll/contract";
import { z } from "zod";
import { MarketingRateRow, rateRefuse } from "./rates-types";
import type { MarketingRate, MarketingRateRefusal } from "./rates-types";
import {
  MARKETING_RATE_METRICS, MARKETING_RATE_PLATFORMS,
} from "./rates-types";

const Query = z.strictObject({
  platform: z.enum(MARKETING_RATE_PLATFORMS),
  metric: z.enum(MARKETING_RATE_METRICS),
  segment: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS).optional(),
  /** Today, YYYY-MM-DD. */
  asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Older than this many days since the read is stale. */
  maxAgeDays: z.number().int().positive().max(730).default(180),
});
/** A rate lookup, as written. */
export type MarketingRateQuery = z.input<typeof Query>;

/** A rate found, with the reading the buyer must see beside it. */
export type MarketingRateFound = {
  ok: true; rate: MarketingRate; marked: string;
};

/** A table of dated rate rows. */
export type MarketingRateTable = {
  rows: readonly MarketingRate[];
  lookup(query: unknown): MarketingRateFound | MarketingRateRefusal;
};

const dayNumber = (s: string): number => Date.parse(`${s}T00:00:00Z`) / 864e5;

/** Builds a table, or refuses the first row that does not fit or a
 * repeated id. */
export function marketingRateTable(rows: unknown):
  { ok: true; table: MarketingRateTable } | MarketingRateRefusal {
  const parsed = z.array(MarketingRateRow).max(MARKETING_RUNAWAY_ITEMS)
    .safeParse(rows);
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    const where = i ? i.path.map(String).join(".") : "(rows)";
    return rateRefuse("invalid-request",
      `${where}: ${i?.message ?? "the rows do not fit"}`.slice(0, 200));
  }
  const ids = new Set<string>();
  for (const r of parsed.data) {
    if (ids.has(r.id)) {
      return rateRefuse("duplicate", `the row id ${r.id} is used twice`);
    }
    ids.add(r.id);
  }
  const list = parsed.data;
  return { ok: true, table: { rows: list,
    lookup: (q) => lookupRate(list, q) } };
}

function lookupRate(rows: readonly MarketingRate[], query: unknown):
  MarketingRateFound | MarketingRateRefusal {
  const q = Query.safeParse(query);
  if (!q.success) {
    return rateRefuse("invalid-request", `the lookup does not fit: `
      + (q.error.issues[0]?.message ?? "unreadable"));
  }
  const { platform, metric, segment, asOf, maxAgeDays } = q.data;
  const today = dayNumber(asOf);
  if (Number.isNaN(today)) {
    return rateRefuse("invalid-request", "asOf is not a calendar date");
  }
  const hits = rows.filter((r) => r.platform === platform
    && r.metric === metric && (segment === undefined
      ? r.segment === undefined : r.segment === segment));
  if (hits.length === 0) {
    return rateRefuse("not-known", `Not known: no ${metric} row for `
      + `${platform}${segment ? ` (${segment})` : ""}; ask the media rep `
      + "or read the client's own export, and name who is asked and by "
      + "when. No figure is written from memory.");
  }
  const best = [...hits].sort((a, b) =>
    dayNumber(b.dateRead) - dayNumber(a.dateRead))[0];
  if (!best) return rateRefuse("not-known", "Not known: no row");
  return judge(best, today, maxAgeDays);
}

function judge(r: MarketingRate, today: number, maxAge: number):
  MarketingRateFound | MarketingRateRefusal {
  const age = today - dayNumber(r.dateRead);
  if (age < 0) {
    return rateRefuse("invalid-request",
      `row ${r.id} is dated after the day asked about`);
  }
  const lapsed = r.validUntil !== undefined && today > dayNumber(r.validUntil);
  if (lapsed || age > maxAge) {
    return rateRefuse("stale", `row ${r.id} was read ${r.dateRead} `
      + `(${Math.round(age)} days ago)${lapsed ? " and its quote has "
        + "lapsed" : ""}: read it again before it is used`);
  }
  const tag = r.basis === "assumption" ? "[assumption] " : "";
  return { ok: true, rate: r, marked: `${tag}AED ${r.low} to ${r.high}, `
    + `planning ${r.planning} (${r.basis}; ${r.source}; ${r.dateRead})` };
}
