// The build bar's live facts (LEDGER 4xm): the step the website order
// job filed, its start and the measured minutes left. Loaded as Node
// loads it (never bundled), by job-delivery.ts; it only reads.
import {
  orderClockOf, type OrderClock, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { serviceRecords } from "./social-view-node";

export type { OrderClock };

/** The clock of the client's open website order; null when the order
 * job keeps no record here (no service folder, or no order yet). */
export async function orderClockFor(client: string, now: string,
  records?: ServiceRecords): Promise<OrderClock | null> {
  const r = records ?? serviceRecords();
  return r ? orderClockOf(r, client, now) : null;
}
