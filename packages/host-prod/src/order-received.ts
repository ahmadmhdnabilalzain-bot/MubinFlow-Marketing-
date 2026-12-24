// What a paid order of any service is told at once: the payment is here,
// work has started, nothing is due. Once per order, on the client's
// thread; it says nothing is ready, so it holds while a maker is paused.
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

export async function tellReceived(h: ProdHost, client: string,
  order: string): Promise<void> {
  await queueClientMessage({ host: { ports: h.ports },
    records: pgRecords(h.db, h.time.iso) }, { client,
    key: `order/${order}/received`, kind: "stage", at: h.time.iso(),
    ...marketingClientLine("order.received") });
}
