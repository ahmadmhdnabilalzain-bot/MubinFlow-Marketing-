import type {
  MarketingCostPartId, MarketingCostTable,
} from "@payroll/contract";
import { MARKETING_COST_PARTS } from "@payroll/contract";
import { marketingUsdToFils } from "./plan-size";

type Row = MarketingCostTable["rows"][number];
/** What has parts: a piece row or a row of work. */
type Parted = { kind?: string; id?: string; parts: Row["parts"] };

/** Days after which a figure of a cost, read or entered, is stale. */
export const MARKETING_COST_STALE_DAYS = 90;

/** What is wrong with a cost row, naming the part. */
export type MarketingCostFault =
  { code: "cost-missing" | "cost-stale" | "cost-unset";
    part: MarketingCostPartId;
    message: string };

const DAY = 86_400_000;

function ageDays(asOf: string, today: string): number {
  return Math.floor((Date.parse(`${today}T00:00:00Z`)
    - Date.parse(`${asOf}T00:00:00Z`)) / DAY);
}

/** The first missing or stale part of a row on a day, or null. A part
 * with no figure is missing; a figure older than the stale limit is
 * stale. Nothing is filled in. */
export function marketingCostFault(row: Parted, today: string,
  sample = false): MarketingCostFault | null {
  for (const id of MARKETING_COST_PARTS) {
    const p = row.parts.find((x) => x.part === id);
    if (p && p.micros !== null && p.basis === "demonstration"
      && !sample) {
      return { code: "cost-unset", part: id, message: `the cost of `
        + `${id} for ${row.kind ?? row.id} is not yet set by the `
        + "operator or measured" };
    }
    if (!p || p.micros === null) {
      return { code: "cost-missing", part: id, message: `the cost of `
        + `${row.kind ?? row.id} has no figure for ${id}: the operator `
        + "enters it" };
    }
    const age = ageDays(p.asOf, today);
    if (!Number.isFinite(age) || age > MARKETING_COST_STALE_DAYS) {
      return { code: "cost-stale", part: id, message: `the ${id} figure `
        + `of ${row.kind ?? row.id} is from ${p.asOf}, more than `
        + `${MARKETING_COST_STALE_DAYS} days before ${today}: renew it` };
    }
  }
  return null;
}

/** A row's cost for one unit: the sum of its parts. Call after
 * `marketingCostFault` found nothing. */
export const marketingPartsTotal = (row: Parted): number =>
  row.parts.reduce((n, p) => n + (p.micros ?? 0), 0);

/** A row's whole cost for `units` of it: each part for each unit, and
 * the part that does not grow with the length (`fixedMicros`) once. */
export const marketingRowCost = (row: Parted, units: number): number =>
  marketingPartsTotal(row) * units
  + row.parts.reduce((n, p) => n + (p.fixedMicros ?? 0), 0);

/** Whether a row is an estimate: every part is read from a provider's
 * price table, measured from runs or entered by the operator, and none
 * is a demonstration. Only an estimate may price a real client. */
export const marketingIsEstimate = (row: Parted): boolean =>
  row.parts.every((p) => p.micros !== null
    && p.basis !== "demonstration");

/** Fils rounded up to the next whole dirham. */
export const marketingCeilDirham = (fils: number): number =>
  Math.ceil(fils / 100) * 100;

/** The price in fils of one finished piece of a row: its whole cost for
 * the units asked (seconds of film; otherwise the row's own length)
 * times the multiplier, at the rate, rounded up to the next whole
 * dirham. Null when it cannot be money. */
export function marketingPiecePriceFils(row: Row, lengthSeconds:
  number | undefined, multiplier: number, rate: bigint): number | null {
  const units = row.per === "second" ? (lengthSeconds ?? row.defaultLength)
    : row.defaultLength;
  const fils = marketingUsdToFils(marketingRowCost(row, units), rate,
    multiplier);
  return fils === null ? null : marketingCeilDirham(fils);
}
