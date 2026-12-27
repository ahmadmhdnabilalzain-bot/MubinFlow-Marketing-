// Whose matter a job folder's row is. A job's name carries its order
// (INT-social-<order>, INT-comments-<order>, INT-<order>) or its client
// (INT-intake-<client> and the like), or is the job record's number. An
// owner not found is never our own client by default (LEDGER 5ef).
import { apart } from "./each-record";
import { jobNorm, orderJobNames }
  from "@payroll/marketing-worker-service";
import { ownOrderClient }
  from "@payroll/marketing-worker-service/own-order";
import { MarketingClientId } from "@payroll/contract";
import type { ProdHost } from "./build";

const OF_CLIENT = ["intake", "team", "read-back", "mail"];

async function read<T>(got: Promise<{ ok: true; records: { record: T }[] }
  | { ok: false; message: string }>): Promise<T[]> {
  const r = await got;
  if (!r.ok) throw new Error(r.message);
  return r.records.map((x) => x.record);
}

/** True where `job` is one of this client's: by its own name, a signup
 * order, or a job record and that job's order. */
async function holds(h: ProdHost, client: string, job: string) {
  const name = jobNorm(job);
  if (OF_CLIENT.some((k) => name === `int-${k}-${jobNorm(client)}`)) {
    return true;
  }
  const orders = await read(h.ports.store.list(client, "signup-order"));
  if (orders.some((o) => orderJobNames(o.id).includes(name))) return true;
  const jobs = await read(h.ports.store.list(client, "job"));
  return jobs.some((j) => j.number === job
    || (j.order !== undefined && orderJobNames(j.order).includes(name)));
}

/** The client a folder is named for: by id, or by the client's number (a
 * job's folder is `clients/C-0001/...`). Undefined where it is neither. */
export async function clientNamed(h: ProdHost, name: string):
  Promise<string | undefined> {
  if (!/^C-\d{4,}$/.test(name)) {
    return MarketingClientId.safeParse(name).data;
  }
  const all = await h.ports.store.operatorViewClientIds();
  if (!all.ok) throw new Error("the clients could not be listed");
  let named: string | undefined;
  for (const client of all.clients) {
    await apart(h, client, { kind: "client-file", id: client }, async () => {
      const file = await h.ports.store.get(client, "client-file", client);
      if (file.ok && file.record.number === name) named = client;
    });
    if (named) break;
  }
  return named;
}

/** The one client whose job this is; undefined where none, or more than
 * one, can be it. */
export async function ownerOfJob(h: ProdHost, job: string):
  Promise<string | undefined> {
  const own = ownOrderClient(job);
  if (own) return own;
  const all = await h.ports.store.operatorViewClientIds();
  if (!all.ok) throw new Error("the clients could not be listed");
  const found: string[] = [];
  for (const client of all.clients) {
    await apart(h, client, { kind: "job-owner", id: client }, async () => {
      if (await holds(h, client, job)) found.push(client);
    });
  }
  return found.length === 1 ? found[0] : undefined;
}
