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
  recordLogoPayment, recordSearchStep, runJobs,
  type SearchRules as Rules, type SearchPorts, type ServiceRecords,
  markSocialPaid, openScheduling, socialOrderOpen, adsOrderJobs,
  openAdsOrder, type AdsPorts, type JobEnv,
} from "@payroll/marketing-worker-service";
import { paymentRecord } from "@payroll/marketing-signup";
import { marketingRecordPaidYes } from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { tellReceived } from "./order-received";
import { applyPayments, recordVerifiedPayment } from "./runner-orders";
import type { RunnerWiring } from "./runner-steps";
import { openLater } from "./order-retry";
<<<<<<< HEAD
import { openedAtLast, tellUnopened } from "./paid-not-started";
import {
  OTHER_ORDER, openWebsiteOrder, otherOrderStands, standingOrder,
  tellOtherOrder,
} from "./website-open";
||||||| merged common ancestors
import { openWebsiteOrder } from "./website-open";
=======
import { ownerSiteGate } from "./owner-site";
import { lockedOut } from "./stopped";
import { openWebsiteOrder } from "./website-open";
>>>>>>> origin/claude/w-fourth-join
import { readSocialForm } from "./social-form";
import { socialBookPorts } from "./social-ports";
import { jobsEnv } from "./runner-steps";

/** What a machine says of a verified payment. */
export type Started = { ok: boolean; first?: string; message?: string;
  /** Not opened: queue the order again, later. */
  retry?: boolean };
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
  /** Why a paid order cannot be started here, told to our team by the
   * call: then the client is told of no next step. */
  held?(client: string, order: string):
  Promise<{ why: string; again: boolean } | null>;
}

/** The search order's doors: the ports the jobs table's search order
 * calls (the audits, the seats), and the approval rules. The order is
 * filed by the chat's hand-over; the clock is the jobs table's. */
export type SearchWiring = { ports: SearchPorts; rules: Rules;
  /** The orders of a client not yet whole, and when each began to
   * wait (the scheduler's reminders and close read them). */
  open?(client: string): Promise<{ order: string; since: string }[]> };

const COLLECTION = "search-order";

/** The search order's machine: it owns an order the chat filed, takes
 * the verified payment onto it as the order's own `payment` step, and
 * runs the jobs table at once, so the first audit is made now. */
function searchMachine(records: ServiceRecords,
  run: (client: string, at: string) => Promise<string[]>): OrderMachine {
  return { id: "search",
    owns: async (c, o) => await records.get(COLLECTION, `${c}/${o}`)
      !== undefined,
    async paid(p) {
      const r = await recordSearchStep(records, p.client, p.order,
        "payment", p.event.id);
      if (!r.ok) return { ok: true, message: `search: ${r.why}` };
      const ran = await run(p.client, p.at);
      return { ok: true, ...(ran[0] ? { first: ran[0] } : {}) };
    } };
}

/** The logo order's machine (LEDGER 4rp, 4qx): it owns an order of the
 * logo service, takes the verified payment onto it as its `paid` event
 * (once per payment event) and runs the jobs table at once. The making
 * itself is the jobs table's logo ports, which the host joins only when
 * visual making is open (LEDGER 4tr): with none, the order is paid and
 * waits, and the machine says so. */
function logoMachine(records: ServiceRecords, joined: boolean,
  run: (client: string, at: string) => Promise<string[]>): OrderMachine {
  return { id: "logo",
    owns: (_c, _o, service) => service === "logo-identity",
    async paid(p) {
      await recordLogoPayment(records, p.client, p.order, p.event.id,
        p.at);
      if (!joined) return { ok: true, message: "logo: the order is paid; "
        + "making waits for the owner to open visual making (4tr)" };
      const ran = await run(p.client, p.at);
      return { ok: true, ...(ran[0] ? { first: ran[0] } : {}) };
    } };
}

/** The ads management order's machine (LEDGER 4un, 5di): it owns the
 * orders of the ads service (`paid-social`); the verified payment opens
 * the order once, and its machine takes it as far as it goes at once:
 * with no form record that is a named hold, and with no payment
 * nothing starts (the order does not exist before it). */
export function adsMachine(ports: AdsPorts, env: () => JobEnv):
OrderMachine {
  return { id: "ads", owns: (_c, _o, service) => service === "paid-social",
    async paid(p) {
      await openAdsOrder(env(), { client: p.client, order: p.order,
        at: p.at, event: p.event });
      const ran = await adsOrderJobs(env(), ports, p.client, p.at);
      return { ok: true, ...(ran[0] ? { first: ran[0].slot } : {}) };
    } };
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
    async held(client, order) {
      const dir = w.env?.MARKETING_ORDERS_DIR;
      if (!dir || !otherOrderStands(dir, client, order)) return null;
      await tellOtherOrder(h, client, order, standingOrder(dir, client));
      return { why: `website: ${OTHER_ORDER}`, again: true };
    },
    async paid(p) {
      // the paid order's file is opened from its signed intake first
      // (WL-1); the payment is kept either way (WL-2)
      const dir = w.env?.MARKETING_ORDERS_DIR;
      await recordVerifiedPayment(h.db, p);
      const open = dir ? await openWebsiteOrder(h, w.order!, dir, p)
        : undefined;
      await applyPayments(h, w.order!.files);
      // not opened: the order stays open and is tried again
      if (open && !open.ok) {
        // another order's file has its own row, told above
        if (open.code !== "other-order") {
          await tellUnopened(h, p.client, p.order, open.code, open.message);
        }
        return { ok: true, retry: true, message: `website: ${open.message}` };
      }
      if (open) await openedAtLast(h, p.client, p.order);
      const ran = await run(p.client, p.at);
      return { ok: true, ...(ran[0] ? { first: ran[0] } : {}) };
    } });
  const book = socialBookPorts(h, w.social);
  out.push({ id: "social",
    owns: async (c, o) => (await book.orders(c)).includes(o)
      || (await w.social?.orders(c) ?? []).includes(o),
    async paid(p) {
      // the verified payment pays the order (LEDGER 4qx), then the job
      // runs at once: the first set is made in minutes (4rp)
      if (await socialOrderOpen(records, p.client, p.order)) {
        await markSocialPaid(records, p.client, p.order,
          paymentRecord(p.order, p.event, p.at));
      }
      // the page study spends page reads and model calls: it is
      // queued only now the order is paid, and when its form is filed
      // (a form filed later queues it itself, the order being paid)
      if (await readSocialForm(records, p.client, p.order)) {
        await h.queue.enqueue({ client: p.client, kind: "profile-study",
          key: `study:${p.order}`, payload: { order: p.order } });
      }
      // the package includes scheduling (4ul): its record starts here,
      // over the order's own period (start and its days, 4uo)
      const so = await h.ports.store.get(p.client, "signup-order", p.order);
      await openScheduling(jobsEnv(h, w, owner), { ...p, ...(so.ok
        ? { period: { start: so.record.period.start,
          days: so.record.period.days } } : {}) }, w.schedule !== undefined);
      const ran = await run(p.client, p.at);
      return { ok: true, ...(ran[0] ? { first: ran[0] } : {}) };
    } });
  if (w.search) out.push(searchMachine(records, run));
  out.push(w.logo ?? logoMachine(records, w.jobs?.logoOrders !== undefined,
    run));
  // the ads management service (4un) has its own form and machine,
  // joined by the host's wiring (ads-doors.ts); it is asked first
  if (w.campaigns) out.unshift(w.campaigns);
  return out;
}

/** The production caller of `useStartOrder`: the unit's handler. Each
 * machine is asked whether the order is its own; the first that says yes
 * takes the verified payment. */
export function orderStarter(h: ProdHost, machines: OrderMachine[]) {
  return async (client: string, order: string): Promise<Started> => {
    const o = await h.ports.store.get(client, "signup-order", order);
    // the order first: held or unpaid money starts nothing
    if (!o.ok && o.code !== "not-found") {
      return { ok: false, message: "the order could not be read" };
    }
    if (o.ok && o.record.state !== "paid") {
      return { ok: true, message: "the order is not paid: nothing starts" };
    }
    const service = o.ok ? o.record.service ?? "" : "";
    // only the verified events the call-back settled count (4qx): the
    // record is `signup-payment`; with none, nothing is paid. An order
    // may be paid in more than one event (a part, then the rest): each
    // distinct event is applied, once, by its id.
    const pays = await h.ports.store.list(client, "signup-payment",
      (x) => x.order === order && x.kind === "paid");
    const seen = new Set<string>();
    const events = (pays.ok ? pays.records : []).map((r) => r.record)
      .filter((e) => !seen.has(e.id) && !!seen.add(e.id));
    // the launch lock (4cg): a paid order reaches no machine while it
    // stands, and it is said
    const lock = ownerSiteGate(client, h.launch);
    if (events.length > 0 && !lock.ok) {
      await lockedOut(h, client);
      return { ok: true, message: lock.message };
    }
    for (const m of machines) {
      if (!await m.owns(client, order, service)) continue;
      if (events.length === 0) return { ok: true, message: "no verified "
        + "payment event is on record for this order: nothing is paid" };
<<<<<<< HEAD
      // an order that cannot start: nothing is applied or promised
      const held = await m.held?.(client, order);
      // queued again by the clock while nobody has acted
      if (held) {
        return { ok: true, message: held.again ? `${held.why}; `
          + await openLater(h, client, order, held.why) : held.why };
      }
      // said at payment, whatever the work or the read-back does next
||||||| merged common ancestors
      // said at payment, whatever the work or the read-back does next
=======
      // said at payment, whatever the work does next
>>>>>>> origin/claude/w-fourth-join
      await tellReceived(h, client, order);
      // paid and said yes to: level 1, before any work is run
      await marketingRecordPaidYes(h.ports.store,
        { client, order, at: h.time.iso() });
      let first: string | undefined, again = false;
      const said: string[] = [];
      for (const ev of events) {
        const r = await m.paid({ client, order, at: h.time.iso(),
          event: { id: ev.id, amountFils: ev.amountFils } });
        if (!r.ok) return { ok: false, message: r.message ?? "not started" };
        first ??= r.first;
        if (r.message) said.push(r.message);
        again ||= r.retry === true;
      }
      if (again) said.push(await openLater(h, client, order, said[0]!));
      return { ok: true, ...(first ? { first } : {}),
        ...(said.length ? { message: said.join("; ") } : {}) };
    }
    // paid is received, whatever this host can start
    if (events.length > 0) await tellReceived(h, client, order);
    return { ok: true, message: `${service || order}: no order machine `
      + "is joined for it on this host" };
  };
}
