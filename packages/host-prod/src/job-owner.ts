// Whose matter a job folder's row is. A job's name carries its order
// (INT-social-<order>, INT-comments-<order>, INT-<order>) or its client
// (INT-intake-<client> and the like), or is the job record's number. An
// owner not found is never our own client by default (LEDGER 5ef).
import type { ProdHost } from "./build";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const OF_CLIENT = ["intake", "team", "read-back", "mail"];
const OF_ORDER = ["", "social-", "comments-"];

/** The job names that can stand for one order. */
const named = (order: string) => OF_ORDER.map((k) =>
  `int-${k}${norm(order)}`);

async function read<T>(got: Promise<{ ok: true; records: { record: T }[] }
  | { ok: false; message: string }>): Promise<T[]> {
  const r = await got;
  if (!r.ok) throw new Error(r.message);
  return r.records.map((x) => x.record);
}

/** True where `job` is one of this client's: by its own name, a signup
 * order, or a job record and that job's order. */
async function holds(h: ProdHost, client: string, job: string) {
  const name = norm(job);
  if (OF_CLIENT.some((k) => name === `int-${k}-${norm(client)}`)) {
    return true;
  }
  const orders = await read(h.ports.store.list(client, "signup-order"));
  if (orders.some((o) => named(o.id).includes(name))) return true;
  const jobs = await read(h.ports.store.list(client, "job"));
  return jobs.some((j) => j.number === job
    || (j.order !== undefined && named(j.order).includes(name)));
}

/** The one client whose job this is; undefined where none, or more than
 * one, can be it. */
export async function ownerOfJob(h: ProdHost, job: string):
  Promise<string | undefined> {
  const all = await h.ports.store.operatorViewClientIds();
  if (!all.ok) throw new Error("the clients could not be listed");
  const found: string[] = [];
  for (const client of all.clients) {
    if (await holds(h, client, job)) found.push(client);
  }
  return found.length === 1 ? found[0] : undefined;
}
