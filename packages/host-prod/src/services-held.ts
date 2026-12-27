// The packs of a run cannot be built from what the client bought or
// planned: one stored row at once, closed by the run that can.
import {
  marketingHeldAlarm, marketingHeldOver, type MarketingStore,
} from "@payroll/marketing/marketing";
import { storedServices } from "@payroll/marketing-runner";

type Services = ReturnType<typeof storedServices>;

export function servicesOrRow(store: MarketingStore,
  iso: () => string): Services {
  const of = storedServices(store);
  return async (t) => {
    const subject = `services ${t.id}`;
    try {
      const got = await of(t);
      await marketingHeldOver(store, t.client, subject, "built", iso());
      return got;
    } catch (e) {
      await marketingHeldAlarm(store, t.client, subject, "your work",
        `Task ${t.id} cannot run: ${String((e as Error).message ?? e)}`,
        iso(), "run", undefined, undefined, undefined, undefined,
        t.jobNumber);
      throw e;
    }
  };
}
