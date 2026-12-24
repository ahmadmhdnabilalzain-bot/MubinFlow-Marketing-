// What a paid order of any service is told at once, in fixed words: we
// have it, and the page of what we understood comes next for their word.
// Once per order, on the client's thread.
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

export async function tellReceived(h: ProdHost, client: string,
  order: string): Promise<void> {
  // a host with no database keeps no thread
  if (!h.db) return;
  await queueClientMessage({ host: { ports: h.ports },
    records: pgRecords(h.db, h.time.iso) }, { client,
    key: `order/${order}/received`, kind: "stage", at: h.time.iso(),
    ...marketingClientLine("order.received") });
}
