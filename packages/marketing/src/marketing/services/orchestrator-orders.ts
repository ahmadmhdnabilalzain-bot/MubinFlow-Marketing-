// A paid order nothing has begun: an earlier order of the client already
// has the documents, so no step of the walk starts by itself, and no
// machine of its own has run. It is never silent: one row to the account
// manager, closed when a step or a run of the order begins.
import type { MarketingStore } from "../ports";
import { marketingStandingRow } from "./standing-row";

const subjectOf = (job: string) => `no-step ${job}`;

/** How long an order with a machine of its own may take to begin. */
const MACHINE_GRACE_MS = 3_600_000;

/** The job numbers that a task or a document names. */
async function started(store: MarketingStore, client: string) {
  const [t, d] = await Promise.all([store.list(client, "task"),
    store.list(client, "document")]);
  if (!t.ok || !d.ok) return null;
  return new Set([...t.records, ...d.records]
    .flatMap((x) => x.record.jobNumber ?? []));
}

async function close(store: MarketingStore, client: string, job: string,
  now: string) {
  const got = await store.get(client, "alarm",
    `talk-held/${subjectOf(job)}`);
  if (!got.ok || got.record.closedAt !== undefined) return;
  await store.replace(client, "alarm",
    { ...got.record, closedAt: now }, got.version);
}

/** True where the order's own machine has a run that names it. */
export type MarketingBegun = (order: string) => Promise<boolean>;

export async function marketingOrdersUnstarted(store: MarketingStore,
  client: string, now: string, begun: MarketingBegun = async () => false):
  Promise<void> {
  const jobs = await store.list(client, "job");
  const named = await started(store, client);
  if (!jobs.ok || named === null) return;
  for (const { record: job } of jobs.records) {
    if (named.has(job.number)
      || (job.order !== undefined && await begun(job.order))) {
      await close(store, client, job.number, now);
      continue;
    }
    const earlier = jobs.records.some((o) => o.record.n < job.n
      && named.has(o.record.number));
    if (!earlier || job.order === undefined) continue;
    const order = await store.get(client, "signup-order", job.order);
    if (!order.ok || order.record.state !== "paid") continue;
    // every service sold at sign-up has its own machine: not cried early
    const { service, paidAt } = order.record;
    if (service !== undefined && paidAt !== undefined
      && Date.parse(now) - Date.parse(paidAt) < MACHINE_GRACE_MS) continue;
    const head = `order ${job.number} of this client`;
    if (await marketingStandingRow(store, client, { what: head,
      head: `${head}:`,
      subject: subjectOf(job.number), why: "no step starts by itself",
      order: job.order },
    now) === "failed") {
      throw new Error(`no row could be raised for ${job.number}`);
    }
  }
}
