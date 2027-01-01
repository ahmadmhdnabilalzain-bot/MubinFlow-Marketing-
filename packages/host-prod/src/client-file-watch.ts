// An order whose still waits for the client's own file: the scheduler's
// order rules remind of it by name once a day and close the order on
// the day of every other wait (LEDGER 4rg). While a file of theirs is
// unread the wait is ours: nothing is said and nothing counts.
import {
  marketingAwaitedFiles, marketingClientFiles, marketingClosedAt,
  marketingLastClientTurn, type MarketingAwaitedFile,
  type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import {
  keptOrderWatch, owesFile, owesMissing, type KeptOrder,
  type OrderWatch,
} from "@payroll/marketing-site-deploy";
import { lastClientAct } from "./talks-wake-step";

type Store = MarketingStoreOps;

/** The client's last message or file, on any chat or order of theirs. */
async function lastWord(store: Store, client: string) {
  return [await lastClientAct({ ports: { store: store as never } },
    client), await marketingLastClientTurn(store, client),
  ...(await marketingClientFiles(store, client)).map((f) => f.at)]
    .filter((x): x is string => !!x)
    .sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
}

function owes(mine: readonly MarketingAwaitedFile[]) {
  const names = [...new Set(mine.map((f) => f.file))];
  if (!mine.some((f) => f.missing)) return owesFile(names.join(", "));
  return owesMissing([...new Set(mine.map((f) =>
    f.missing ?? `your file ${f.file}`))].join("; "));
}

/** The awaiting orders of a client, one for each job. */
async function waiting(store: Store, client: string): Promise<KeptOrder[]> {
  const got = await marketingAwaitedFiles(store, client);
  if (got.files.length === 0) return [];
  const jobs = await store.list(client, "job");
  const history = await store.list(client, "job-history");
  if (!jobs.ok || !history.ok) throw new Error("the jobs could not be read");
  const events = history.records.map((r) => r.record);
  const open = jobs.records.map((r) => r.record).filter((j) =>
    !marketingClosedAt(events.filter((e) => e.jobNumber === j.number)));
  const last = await lastWord(store, client);
  const out: KeptOrder[] = [];
  for (const job of open) {
    // a plan that names no job can only be the one job's
    const mine = got.files.filter((f) => f.jobNumber === job.number
      || (!f.jobNumber && open.length === 1));
    if (mine.length === 0 || mine.some((f) => f.unread > 0)) continue;
    const since = mine.map((f) => f.since).sort()[0]!;
    out.push({ order: job.order ?? job.number, job: job.number, paid: true,
      since, waiting: true, owes: owes(mine),
      ...(last && Date.parse(last) > Date.parse(since)
        ? { lastClientActionAt: last } : {}) });
  }
  return out;
}

export function clientFileWatch(store: Store): OrderWatch {
  return keptOrderWatch({
    list: (client) => waiting(store, client),
    // the rules close the job itself; there is no record of our own
    async close() {},
  });
}
