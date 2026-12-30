// Whether an order's work waits for the client's answer: a website waits
// for the read-back of what they ordered (no other kind of work does, and
// work that runs or is late on our side is never silenced), and any work
// for a question of its own, in the account manager's words. An unread
// store says there is none.
import { marketingAsks } from "@payroll/marketing/marketing";
import type { JobEnv } from "./jobs";
import { ORDER_READ_BACK, type OrderReadBack } from "./order-read-back";

/** A job of an order is named by the order or by its job number. */
async function namesOrder(e: JobEnv, client: string, paid: string,
  order: string): Promise<boolean> {
  if (paid === order) return true;
  const jobs = await e.host.ports.store.list(client, "job" as never)
    .catch(() => undefined);
  return jobs?.ok === true && jobs.records.some((x) => {
    const j = x.record as { number?: string; order?: string };
    return j.number === order && j.order === paid;
  });
}

export async function askOpen(e: JobEnv, client: string, job: string):
  Promise<boolean> {
  const [kind, order] = job.split(":");
  if (!order) return false;
  const pages = kind === "website-order" ? await e.records
    .list<OrderReadBack>(ORDER_READ_BACK, `${client}/`) : [];
  for (const { value: r } of pages) {
    if (r.status === "awaiting-client"
      && await namesOrder(e, client, r.order, order)) return true;
  }
  const asks = await marketingAsks(e.host.ports.store, client)
    .catch(() => []);
  return asks.some((a) => a.to === "client" && a.job === order);
}
