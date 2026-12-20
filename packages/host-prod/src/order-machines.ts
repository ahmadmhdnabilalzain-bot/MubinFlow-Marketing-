// Every order machine of the host, joined at one door (LEDGER 4rp, 4re,
// 4rr, 4sy): a verified payment puts a `website-order-start` unit, and
// the unit's handler is the starter made here. The starter reads which
// service the order is (the sign-up order's own record) and hands the
// verified payment to that service's machine, which marks the order paid
// and takes it to its first made step in the same call; the runner's
// ticks carry it on. A machine that is not joined yet answers "not
// connected" (the unit ends done with that note, never as a failure):
// the logo order's hook is `RunnerWiring.logo`.
import {
  newSearchOrder as newOrder, runJobs, tickSearchOrder as tick,
  type SearchRules as Rules, type SearchOrder, type SearchPorts,
  type ServiceRecords,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { applyPayments, recordVerifiedPayment } from "./runner-orders";
import type { RunnerWiring } from "./runner-steps";
import { jobsEnv } from "./runner-steps";

/** What a machine says of a verified payment. */
export type Started = { ok: boolean; first?: string; message?: string };
export type Paid = { client: string; order: string;
  event: { id: string; amountFils: number }; at: string };

/** One order machine: it says whether an order is its own (by the
 * records it keeps, or the service the sign-up order names), and takes a
 * paid order to its first made step. */
export interface OrderMachine {
  id: string;
  owns(client: string, order: string, service: string):
  boolean | Promise<boolean>;
  paid(p: Paid): Promise<Started>;
}

/** The search order's doors: what the host knows of the order, the
 * machine's own ports and the approval rules. */
export type SearchWiring = { ports: SearchPorts; rules: Rules;
  /** The orders of a client not yet whole, and when each began to
   * wait (the scheduler's reminders and close read them). */
  open?(client: string): Promise<{ order: string; since: string }[]>;
  facts(client: string, order: string): Promise<{ site: string;
    monthly: boolean; briefDone: boolean; readbackDone: boolean } | null> };

const COLLECTION = "search-order";

async function searchMachine(h: ProdHost, s: SearchWiring,
  records: ServiceRecords): Promise<OrderMachine> {
  return { id: "search",
    owns: async (c, o) => await s.facts(c, o) !== null,
    async paid(p) {
      const key = `${p.client}/${p.order}`;
      const f = await s.facts(p.client, p.order);
      if (!f) return { ok: true, message: "search: no order facts yet" };
      const o = await records.get<SearchOrder>(COLLECTION, key)
        ?? newOrder(p.order, p.client, f.site, f.monthly);
      for (const [id, done] of [["brief", f.briefDone],
        ["readback", f.readbackDone]] as const) {
        if (done && !o.done.includes(id)) o.done.push(id);
      }
      if (!o.done.includes("payment")) {
        if (!o.done.includes("brief") || !o.done.includes("readback")) {
          return { ok: true, message: "search: brief or read-back not "
            + "done; the payment waits" };
        }
        o.done.push("payment"); o.paid = true;
      }
      const r = await tick(o, s.ports, p.at, s.rules);
      await records.put(COLLECTION, key, o);
      return { ok: true, ...(r.ran[0] ? { first: r.ran[0] } : {}) };
    } };
}

/** Takes every search order forward as far as it goes. */
export async function searchTick(h: ProdHost, s: SearchWiring):
Promise<string[]> {
  const records = pgRecords(h.db, h.time.iso), out: string[] = [];
  for (const { key, value } of await records.list<SearchOrder>(
    COLLECTION)) {
    if (value.stuck || value.closed || !value.paid) continue;
    const r = await tick(value, s.ports, h.time.iso(), s.rules);
    await records.put(COLLECTION, key, value);
    out.push(...r.ran.map((x) => `${key}:${x}`));
  }
  return out;
}

/** The machines of this host. */
export async function machinesOf(h: ProdHost, w: RunnerWiring,
  owner: string): Promise<OrderMachine[]> {
  const out: OrderMachine[] = [];
  const records = pgRecords(h.db, h.time.iso);
  const run = async (client: string, at: string) => (await runJobs(
    jobsEnv(h, w, owner), client, at)).map((x: { slot: string }) =>
    x.slot);
  if (w.order) out.push({ id: "website",
    owns: (_c, _o, v) => v.startsWith("web"),
    async paid(p) {
      await recordVerifiedPayment(h.db, p);
      await applyPayments(h.db, w.order!.files);
      const ran = await run(p.client, p.at);
      return { ok: true, ...(ran[0] ? { first: ran[0] } : {}) };
    } });
  if (w.social) out.push({ id: "social",
    owns: async (c, o) => (await w.social!.orders(c)).includes(o),
    async paid(p) {
      const ran = await run(p.client, p.at);
      return { ok: true, ...(ran[0] ? { first: ran[0] } : {}) };
    } });
  if (w.search) out.push(await searchMachine(h, w.search, records));
  if (w.logo) out.push(w.logo);
  return out;
}

/** The production caller of `useStartOrder`: the unit's handler. Each
 * machine is asked whether the order is its own; the first that says yes
 * takes the verified payment. */
export function orderStarter(h: ProdHost, machines: OrderMachine[]) {
  return async (client: string, order: string): Promise<Started> => {
    const o = await h.ports.store.get(client, "signup-order", order);
    const service = o.ok ? o.record.service ?? "" : "";
    // only the verified event the call-back settled counts (4qx): its
    // record is the one `signup-payment`; with none, nothing is paid
    const pays = await h.ports.store.list(client, "signup-payment",
      (x) => x.order === order && x.kind === "paid");
    const ev = pays.ok ? pays.records[0]?.record : undefined;
    for (const m of machines) {
      if (!await m.owns(client, order, service)) continue;
      if (!ev) return { ok: true, message: "no verified payment event "
        + "is on record for this order: nothing is paid" };
      const r = await m.paid({ client, order, at: h.time.iso(),
        event: { id: ev.id, amountFils: ev.amountFils } });
      return r.ok ? { ok: true, ...(r.message ? { message: r.message }
        : {}) } : { ok: false, message: r.message ?? "not started" };
    }
    return { ok: true, message: `${service || order}: no order machine `
      + "is joined for it on this host" };
  };
}
