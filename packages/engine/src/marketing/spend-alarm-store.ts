// Spend watcher: keeping the alarms. The host supplies the store; an
// alarm already open for the same kind and subject is not stored again.
import type { SpendAlarm } from "./spend-watch-types";

/** The host's store of spend alarms. */
export interface SpendAlarmStore {
  /** Keys ("kind/subject") of this client's alarms still open. */
  openKeys(client: string): Promise<readonly string[]>;
  /** Keeps new alarms; the host decides how and where. */
  save(alarms: readonly SpendAlarm[]): Promise<void>;
}

export const spendAlarmKey = (a: Pick<SpendAlarm, "kind" | "subject">) =>
  `${a.kind}/${a.subject}`;

/** Drops alarms whose key is open or repeated inside `alarms`. */
export function newSpendAlarms(alarms: readonly SpendAlarm[],
  open: readonly string[]): SpendAlarm[] {
  const seen = new Set(open);
  return alarms.filter((a) => {
    const k = spendAlarmKey(a);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Stores only the alarms not already open; returns those stored. */
export async function storeSpendAlarms(store: SpendAlarmStore,
  client: string, alarms: readonly SpendAlarm[]): Promise<SpendAlarm[]> {
  const fresh = newSpendAlarms(alarms, await store.openKeys(client));
  if (fresh.length > 0) await store.save(fresh);
  return fresh;
}
