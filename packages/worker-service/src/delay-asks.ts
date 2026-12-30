// Whether an order's work waits for the client's answer: a question of its
// own, in the account manager's words. Work that runs or is late on our
// side is never silenced. An unread store says there is none.
import { marketingAsks } from "@payroll/marketing/marketing";
import type { JobEnv } from "./jobs";

export async function askOpen(e: JobEnv, client: string, job: string):
  Promise<boolean> {
  const order = job.split(":")[1];
  if (!order) return false;
  const asks = await marketingAsks(e.host.ports.store, client)
    .catch(() => []);
  return asks.some((a) => a.to === "client" && a.job === order);
}
