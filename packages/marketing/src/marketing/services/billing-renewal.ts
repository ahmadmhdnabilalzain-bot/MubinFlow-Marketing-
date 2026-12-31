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
import { marketingIsMonthly, marketingMonthEnd } from "./month";
import { MarketingRenewalIn } from "./input";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv,
} from "./billing-types";

type In = ReturnType<typeof MarketingRenewalIn.parse>;

/** Once the stated number of days before a paid period's end has
 * come, tells the person who paid it that it ends, and on what day, so
 * they can confirm and pay the next one. It charges nothing, sends
 * once, and says nothing when the next period is already paid. */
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
  const paid = await paidOrders(e, i.client);
  if (!paid) return marketingBillingRefuse("store-failed", "cannot read");
  const at = (key: string) => paid.find((o) =>
    marketingPeriodKey(o.period) === key);
  const now = at(i.period);
  if (at(next.period)) return marketingOk({ sent: false });
  const userId = i.ownerUserId ?? now?.briefYes?.by
    ?? await termsBy(e, i.client);
  if (!userId) return marketingBillingRefuse("no-owner", "no owner to tell");
  return tell(e, i, userId, next.period, now?.service);
}

async function tell(e: MarketingBillingEnv, i: In, userId: string,
  next: string, service: string | undefined,
): Promise<MarketingBillingAnswer<{ sent: boolean }>> {
  const to = { kind: "user", userId, role: "client-owner" } as const;
  const ref = `renewal-${next}`;
  const had = await e.ports.notify.list(i.client, to);
  // an inbox that cannot be read may hold the notice: never send blind
  if (!had.ok) return marketingBillingRefuse("store-failed", had.message);
  if (had.items.some((x) => x.refersTo.includes(ref))) {
    return marketingOk({ sent: false });
  }
  const end = marketingPeriodOf(i.period)!.end;
  await marketingTellUser(e.ports, i.client, to, "to-read",
    ["month-ends", end, ref, ...(service ? [service] : [])]);
  return marketingOk({ sent: true });
}

async function paidOrders(e: MarketingBillingEnv, client: string) {
  const l = await e.ports.store.list(client, "signup-order",
    (o) => o.state === "paid" && o.replacedBy === undefined);
  return l.ok ? l.records.map((r) => r.record) : null;
}

async function termsBy(e: MarketingBillingEnv, client: string) {
  const t = await e.ports.store.list(client, "terms");
  return t.ok ? t.records[0]?.record.by.userId : undefined;
}

const DAY_MS = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** The period after this one. A social service is sold by the month
 * (4uo): its next period is the next month, found from the order that
 * holds the period. Any other keeps its day count (4nr). */
async function nextOf(e: MarketingBillingEnv, i: In) {
  const p = marketingPeriodOf(i.period);
  const l = p ? await e.ports.store.list(i.client, "signup-order") : null;
  const monthly = p !== null && l?.ok === true && l.records.some((r) =>
    r.record.replacedBy === undefined
    && marketingPeriodKey(r.record.period) === i.period
    && marketingIsMonthly(r.record.service));
  if (!p || !monthly) return marketingNextPeriod(i.period);
  const start = iso(Date.parse(`${p.end}T00:00:00Z`) + DAY_MS);
  const end = marketingMonthEnd(start);
  const next = end === null ? null : marketingPeriodFrom(
    start, marketingDaysBetween(start, end) + 1);
  return next ? { ok: true as const, period: marketingPeriodKey(next) }
    : marketingNextPeriod(i.period);
}
