// The job the release gate's seats work in (LEDGER 4sk). A gate judges
// finished work: a piece of a job or an order is read there, under the
// order's services, order file and signed brief. Only a piece with
// neither is read in the client's intake job.
import path from "node:path";
import type { MarketingStore } from "@payroll/marketing/marketing";
import { asIntake } from "@payroll/marketing-runner";
import { withOrderFile } from "../../../tools/lib/sector-bar-door.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { ensureJobFolder } from "./job-usage";

export type Judged = { client: string; job?: string | undefined;
  order?: string | undefined };

const SEAT = { step: "release-gate", role: "quality-reviewer" };

/** The job and the order as the records have them, each from the other
 * where only one is said. */
async function placeOf(store: MarketingStore, p: Judged) {
  const got = p.job ? await store.get(p.client, "job", p.job) : null;
  let job = got?.ok ? got.record : undefined;
  if (!p.job && p.order) {
    const all = await store.list(p.client, "job",
      (j) => j.order === p.order);
    job = all.ok ? all.records[0]?.record : undefined;
  }
  return { job: p.job ?? job?.number, order: p.order ?? job?.order };
}

async function servicesOf(store: MarketingStore, client: string,
  order: string | undefined) {
  if (!order) return undefined;
  const o = await store.get(client, "signup-order", order);
  if (!o.ok) return undefined;
  const { service, orderedServices } = o.record;
  return service ? [service] : orderedServices;
}

export const gateSeat = (store: MarketingStore) =>
  async <T>(p: Judged, work: () => Promise<T>): Promise<T> => {
    if (!p.job && !p.order) {
      return asIntake({ client: p.client, ...SEAT }, work);
    }
    const { job, order } = await placeOf(store, p);
    const root = process.env["MF_JOBS_ROOT"];
    if (job && root) {
      const made = await ensureJobFolder(store, root, p.client, job);
      if (!made.ok) throw new Error(made.message);
    }
    // nothing known is nothing named, and the door says so
    const services = await servicesOf(store, p.client, order);
    const call = () => withUsage({ ...SEAT, ...(job ? { job } : {}),
      ...(order ? { order } : {}),
      ...(services ? { services } : {}) }, work);
    const dir = process.env["MARKETING_ORDERS_DIR"];
    return dir && services?.includes("website")
      ? withOrderFile(path.resolve(dir, p.client, "order.json"), call)
      : call();
  };
