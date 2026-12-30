// A record that cannot be read goes straight to the team's page, for a
// person: never up the agents' chain. A payment is money: grave.
import { clearMatter, fileMatter, type ServiceRecords }
  from "@payroll/marketing-worker-service";
import type { MarketingUnreadRows } from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

const keyOf = (client: string, kind: string, id: string) =>
  `${client}/cannot-read/${kind}/${id}`;

export function unreadRows(records: ServiceRecords,
  now: () => string): MarketingUnreadRows {
  const env = { records } as never;
  return {
    file: (client, r, why) => fileMatter(env, keyOf(client, r.kind, r.id), {
      seat: "operations-manager", client, kind: "record-unreadable", at: now(),
      reasons: [`a ${r.kind} record can't be read (${r.id}): ${why}`],
      ...r.kind === "payment" ? { grave: true } : {} }),
    clear: (client, r) => clearMatter(env, keyOf(client, r.kind, r.id)),
  };
}

/** The paid sweep's record: its job is named on the team's page. */
export const paidUnread = (h: ProdHost) => (_at: string, key: string,
  file: string, faults: readonly string[]) => {
  const rows = unreadRows(pgRecords(h.db, h.time.iso), h.time.iso);
  const job = /\/(C-[\w-]+|INT-[\w-]+)\//.exec(file)?.[1] ?? h.config.holder;
  const record = { kind: "paid-record", id: key };
  return faults.length ? rows.file(job, record, faults.join("; "))
    : rows.clear(job, record);
};
