// A model call about one job (LEDGER 4sk, 5af): it names the job, the
// services of the job's own order, and runs under the order's file.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { serviceOfJob } from "../../../../tools/lib/usage.mjs";
import { logError } from "@payroll/marketing-worker-service/error-log";
import { kit } from "./host";
import { withUsage } from "./usage-context";

/** The order's file gives the call its sector bar: with no orders
 * folder or file the call is refused at the door. */
export async function withOrder<T>(client: string,
  fn: () => Promise<T>) {
  const at = (name: string) => path.join(process.cwd(), "..", "..",
    "tools", "lib", name);
  const door = await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */ pathToFileURL(at(
      "sector-bar-door.mjs")).href) as
    typeof import("../../../../tools/lib/sector-bar-door.mjs");
  const dir = process.env["MARKETING_ORDERS_DIR"];
  return dir ? door.withOrderFile(path.resolve(dir, client, "order.json"),
    fn) as Promise<T> : fn();
}

/** What the job's sign-up order holds, when no run has recorded it yet;
 * nothing known is nothing named, and the door says so. */
async function orderServices(client: string, job: string) {
  const store = (await kit().catch((e: unknown) => {
    logError(e, { route: "job-call", job });
    return null;
  }))?.ports.store;
  if (!store) return undefined;
  const j = await store.get(client, "job", job);
  if (!j.ok || !j.record.order) return undefined;
  const o = await store.get(client, "signup-order", j.record.order);
  if (!o.ok) return undefined;
  const { service, orderedServices } = o.record;
  return service ? [service] : orderedServices;
}

export async function asJobCall<T>(client: string, job: string,
  seat: { step: string; role: string }, fn: () => Promise<T>) {
  const recorded = serviceOfJob(process.env["MF_JOBS_ROOT"], job);
  const services = recorded ? [recorded].flat()
    : await orderServices(client, job);
  return withOrder(client, () => withUsage({ job, ...seat,
    ...(services ? { services } : {}) }, fn));
}
