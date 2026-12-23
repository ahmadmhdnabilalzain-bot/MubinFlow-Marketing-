// The process's notification store: in the host's database when the
// host is the production one (the runner shares it), else in memory
// or in MARKETING_PUSH_FILE.
import { lazyStore, notifyStore, pgNotifyStore, type NotifyStore }
  from "@payroll/marketing-notify";
import { kit } from "./host";

export * from "@payroll/marketing-notify";
export { lazyStore };

type Slot = { __mubinNotify?: NotifyStore };
export function theNotifyStore(): NotifyStore {
  const g = globalThis as unknown as Slot;
  return (g.__mubinNotify ??= lazyStore(async () => {
    const k = await kit();
    return k.prod ? pgNotifyStore(k.prod.db, k.prod.time.iso)
      : notifyStore(process.env.MARKETING_PUSH_FILE);
  }));
}
