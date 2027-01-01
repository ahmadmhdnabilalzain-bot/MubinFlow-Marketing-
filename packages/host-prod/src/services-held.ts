// The packs of a run cannot be built from what the client bought or
// planned: one stored row at once, closed by the run that can, or by the
// end of its task.
import { HELD_TO } from "../../../tools/lib/held-to.mjs";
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
        iso(), "run", HELD_TO, undefined, undefined, undefined,
        t.jobNumber);
      throw e;
    }
  };
}

/** A task in one of these has no run to come. */
const ENDED = ["signed-off", "delivered", "cancelled"];
const ROW = "services ";

/** Closes the rows of tasks that ended without their packs being built. */
export async function servicesRowsOver(store: MarketingStore,
  client: string, at: string): Promise<void> {
  const open = await store.list(client, "alarm", (a) =>
    a.closedAt === undefined && a.subject.startsWith(ROW));
  if (!open.ok) throw new Error(`the alarms cannot be read: ${open.code}`);
  for (const { record: a } of open.records) {
    const task = await store.get(client, "task",
      a.subject.slice(ROW.length));
    if (task.ok ? ENDED.includes(task.record.state)
      : task.code === "not-found") {
      await marketingHeldOver(store, client, a.subject,
        "its task ended", at);
    }
  }
}
