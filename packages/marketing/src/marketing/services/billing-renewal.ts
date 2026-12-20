// The renewal notice: the next plan awaits approval. It charges
// nothing; money moves only on the client owner's approval.
import {
  marketingDaysBetween, marketingPeriodFrom, marketingPeriodKey,
  marketingPeriodOf,
} from "@payroll/contract";
import {
  marketingDaysLeft, marketingNextPeriod, marketingRenewalDue,
} from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { marketingDoor, marketingTellUser } from "./common";
import { MarketingRenewalIn } from "./input";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv,
} from "./billing-types";

type In = ReturnType<typeof MarketingRenewalIn.parse>;

/** Puts the notice in the owner's inbox once the stated number of
 * days before the period's end has come, and not before. */
export async function marketingRenewalNotice(
  e: MarketingBillingEnv, input: unknown,
): Promise<MarketingBillingAnswer<{ sent: boolean }>> {
  const door = marketingDoor(MarketingRenewalIn, input);
  if (!door.ok) return door;
  const i = door.value;
  const day = await e.ports.clock.localDate();
  if (!day.ok) return marketingBillingRefuse("no-clock", day.message);
  const left = marketingDaysLeft({ date: day.date, period: i.period });
  if (!left.ok) return marketingBillingRefuse("bad-input", left.message);
  if (!marketingRenewalDue({ daysLeft: left.days,
    daysBefore: i.daysBefore })) return marketingOk({ sent: false });
  const next = await nextOf(e, i);
  if (!next.ok) return marketingBillingRefuse("bad-input", next.message);
  const userId = await owner(e, i);
  if (!userId) return marketingBillingRefuse("no-owner", "no owner to tell");
  const ref = `renewal-${next.period}`;
  const had = await e.ports.notify.list(i.client,
    { kind: "user", userId, role: "client-owner" });
  if (had.ok && had.items.some((x) => x.refersTo.includes(ref))) {
    return marketingOk({ sent: false });
  }
  await marketingTellUser(e.ports, i.client,
    { userId, role: "client-owner" }, "to-approve", [ref]);
  return marketingOk({ sent: true });
}

async function owner(e: MarketingBillingEnv, i: In) {
  if (i.ownerUserId) return i.ownerUserId;
  const l = await e.ports.store.list(i.client, "plan-approval");
  const last = l.ok ? l.records.map((r) => r.record)
    .sort((a, b) => a.approvedAt.localeCompare(b.approvedAt)).pop() : null;
  return last ? last.approvedBy.userId : null;
}

const MONTHLY = ["organic-social", "paid-social"];
const DAY_MS = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** The last day of the month that starts on a day: the day before
 * the same day of the next month, or the next month's last day when
 * it has no such day. */
function monthEnd(start: string): string {
  const [y, m, d] = start.split("-").map(Number) as [number, number, number];
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  if (d > last) return iso(Date.UTC(y, m, last));
  return iso(Date.UTC(y, m, d) - DAY_MS);
}

/** The period after this one. A social service is sold by the month
 * (4uo): its next period is the next month, found from the order that
 * holds the period. Any other keeps its day count (4nr). */
async function nextOf(e: MarketingBillingEnv, i: In) {
  const p = marketingPeriodOf(i.period);
  const l = p ? await e.ports.store.list(i.client, "signup-order") : null;
  const monthly = p !== null && l?.ok === true && l.records.some((r) =>
    marketingPeriodKey(r.record.period) === i.period
    && MONTHLY.includes(r.record.service ?? ""));
  if (!p || !monthly) return marketingNextPeriod(i.period);
  const start = iso(Date.parse(`${p.end}T00:00:00Z`) + DAY_MS);
  const days = marketingDaysBetween(start, monthEnd(start)) + 1;
  const next = marketingPeriodFrom(start, days);
  return next ? { ok: true as const, period: marketingPeriodKey(next) }
    : marketingNextPeriod(i.period);
}
