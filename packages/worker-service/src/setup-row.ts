// A client who paid and has not done the set-up: one row says exactly
// that, and closes by itself once the records are there.
import {
  marketingHeldAlarm, marketingHeldOver, type MarketingStore,
  type MarketingView,
} from "@payroll/marketing/marketing";

export async function setupRow(store: MarketingStore, client: string,
  view: MarketingView, at: string): Promise<void> {
  const subject = `setup ${client}`;
  if (!view.setupMissing) {
    await marketingHeldOver(store, client, subject, "the set-up is done", at);
  } else if (view.orders.some((o) => o.paid)) {
    await marketingHeldAlarm(store, client, subject, "your set-up",
      "The set-up is missing: this client has paid, and no month is "
      + "planned until it is done.", at, "run");
  }
}
