// The renewal notice: the next plan awaits approval. It charges
// nothing; money moves only on the client owner's approval.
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
  const next = marketingNextPeriod(i.period);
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
