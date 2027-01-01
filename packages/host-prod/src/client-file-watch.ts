// An order whose still waits for the client's own file: the scheduler's
// order rules remind of it by name once a day and close the order on
// the day of every other wait (LEDGER 4rg). No second way.
import {
  marketingAwaitedFiles, marketingClosedAt,
  type MarketingAwaitedFile, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import {
  keptOrderWatch, owesFile, type KeptOrder, type OrderWatch,
} from "@payroll/marketing-site-deploy";

/** The awaiting orders of a client, one for each job. */
async function waiting(store: Pick<MarketingStoreOps, "list">,
  client: string): Promise<KeptOrder[]> {
  const got = await marketingAwaitedFiles(store, client);
  if (got.files.length === 0) return [];
  const jobs = await store.list(client, "job");
  const history = await store.list(client, "job-history");
  if (!jobs.ok || !history.ok) throw new Error("the jobs could not be read");
  const events = history.records.map((r) => r.record);
  const open = jobs.records.map((r) => r.record).filter((j) =>
    !marketingClosedAt(events.filter((e) => e.jobNumber === j.number)));
  const out: KeptOrder[] = [];
  for (const job of open) {
    // a plan that names no job can only be the one job's
    const mine: MarketingAwaitedFile[] = got.files.filter((f) =>
      f.jobNumber === job.number
      || (!f.jobNumber && open.length === 1));
    if (mine.length === 0) continue;
    const since = mine.map((f) => f.since).sort()[0]!;
    out.push({ order: job.order ?? job.number, job: job.number, paid: true,
      since, waiting: true,
      owes: owesFile([...new Set(mine.map((f) => f.file))].join(", ")),
      ...(got.lastSent && got.lastSent > since
        ? { lastClientActionAt: got.lastSent } : {}) });
  }
  return out;
}

export function clientFileWatch(
  store: Pick<MarketingStoreOps, "list">): OrderWatch {
  return keptOrderWatch({
    list: (client) => waiting(store, client),
    // the rules close the job itself; there is no record of our own
    async close() {},
  });
}
