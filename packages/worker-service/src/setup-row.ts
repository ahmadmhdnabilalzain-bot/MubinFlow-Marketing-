// A client without their records: paid and not set up yet, or set up and
// a record gone. One row says which, and closes by itself.
import {
  marketingHeldAlarm, marketingHeldOver, type MarketingStore,
  type MarketingView,
} from "@payroll/marketing/marketing";

export async function setupRow(store: MarketingStore, client: string,
  view: MarketingView, at: string): Promise<void> {
  const rows = [[`setup ${client}`, "The set-up is missing: this client has "
    + "paid, and no month is planned until it is done.",
  !view.setupLost && !!view.setupMissing && view.orders.some((o) => o.paid)],
  [`lost ${client}`, "Records of this client are gone: nothing is planned "
    + "until they are restored.", !!view.setupLost]] as const;
  for (const [subject, text, holds] of rows) {
    if (holds) {
      await marketingHeldAlarm(store, client, subject, "your set-up", text,
        at, "run");
    } else await marketingHeldOver(store, client, subject, "resolved", at);
  }
}
