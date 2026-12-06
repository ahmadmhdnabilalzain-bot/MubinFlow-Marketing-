// The renewal notice: the next plan awaits approval. It charges
// nothing; money moves only on the client owner's approval.
import { marketingOk } from "../ports";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv,
} from "./billing-types";

/** Which period is ending and how many days ahead to say so. */
export type MarketingRenewalInput = {
  client: string; period: string; daysBefore: number;
  /** The client owner to tell; defaults to the last approver. */
  ownerUserId?: string;
};

/** The last day of a `YYYY-MM` period, as a date. */
function lastDay(period: string): number {
  const [y, m] = period.split("-").map((x) => parseInt(x, 10));
  return Date.UTC(y!, m!, 0);
}

function nextPeriod(period: string): string {
  const [y, m] = period.split("-").map((x) => parseInt(x, 10));
  const d = new Date(Date.UTC(y!, m!, 1));
  return d.toISOString().slice(0, 7);
}

/** Puts the notice in the owner's inbox once the stated number of
 * days before the period's end has come, and not before. */
export async function marketingRenewalNotice(
  e: MarketingBillingEnv, i: MarketingRenewalInput,
): Promise<MarketingBillingAnswer<{ sent: boolean }>> {
  const { ports } = e;
  const day = await ports.clock.localDate();
  if (!day.ok || !/^\d{4}-\d{2}$/.test(i.period)
    || !Number.isInteger(i.daysBefore) || i.daysBefore < 0) {
    return marketingBillingRefuse("bad-input", "period or days");
  }
  const left = Math.round((lastDay(i.period) - Date.parse(day.date))
    / 86_400_000);
  if (left > i.daysBefore) return marketingOk({ sent: false });
  const to = await owner(e, i);
  if (!to) return marketingBillingRefuse("no-owner", "no owner to tell");
  const ref = `renewal-${nextPeriod(i.period)}`;
  const had = await ports.notify.list(i.client, to);
  if (had.ok && had.items.some((x) => x.kind === "renewal-due"
    && x.refersTo.includes(ref))) return marketingOk({ sent: false });
  const put = await ports.notify.put(i.client, { to,
    kind: "renewal-due", refersTo: [ref] });
  return put.ok ? marketingOk({ sent: true })
    : marketingBillingRefuse("store-failed", put.message);
}

async function owner(e: MarketingBillingEnv, i: MarketingRenewalInput) {
  if (i.ownerUserId) return { kind: "user", userId: i.ownerUserId } as const;
  const l = await e.ports.store.list(i.client, "plan-approval");
  const last = l.ok ? l.records.map((r) => r.record)
    .sort((a, b) => a.approvedAt.localeCompare(b.approvedAt)).pop() : null;
  return last ? { kind: "user", userId: last.approvedBy.userId } as const
    : null;
}
