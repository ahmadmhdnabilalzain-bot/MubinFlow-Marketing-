// The runner's look at money: what Stripe says is paid is held against
// our orders, so a call-back that never came loses no payment; a paid
// order whose work was not handed over is handed over; and every sum
// that differs from what was asked is put before our team, once.
import { secondsOf } from "@payroll/marketing-signup";
import type { Order } from "@payroll/marketing-signup";
import type { ProdHost } from "./build";
import { tellOnce } from "./build-record";
import { eachClient } from "./each-client";
import { queueTeamAlert } from "./runner-outbox";
import type { RunnerStep } from "./runner-steps";
import { signupOf, type SignupOptions, type SignupWorld } from "./signup";

const MIN = 60_000;
/** A delayed payment method may complete days after its page. */
const LOOK_BACK_MS = 7 * 24 * 60 * MIN;

async function tell(h: ProdHost, client: string, order: string,
  mark: string, line: string): Promise<void> {
  await tellOnce(h, client, `money:${mark}`,
    ["money-to-settle", order.toLowerCase()], line);
  const to = process.env["MARKETING_OPERATIONS_EMAIL"];
  if (to) {
    await queueTeamAlert(h.db, { id: `money:${mark}`, to,
      subject: "A payment needs our team", text: line }, h.time.iso());
  }
}

/** Every page Stripe says is paid, taken as its call-back would be. */
async function fromProvider(h: ProdHost, w: SignupWorld) {
  if (!w.paidSince) return { read: 0, taken: 0 };
  const r = await w.paidSince(h.time.ms() - LOOK_BACK_MS);
  if (!r.ok) throw new Error(`payments not read: ${r.code}`);
  let taken = 0;
  await eachClient(r.events.map((e) => e.session), async (session) => {
    const e = r.events.find((x) => x.session === session)!;
    const got = await w.applyPaid(e);
    if (got.ok) { if (got.applied) taken++; return; }
    await tell(h, e.client, e.period, e.session, `money taken and matched `
      + `to no order: client ${e.client}, order ${e.period}, page `
      + `${e.session}, ${e.amount} fils ${e.currency} (${got.code})`);
  });
  return { read: r.events.length, taken };
}

async function overOrders(h: ProdHost, w: SignupWorld, client: string) {
  for (const o of await w.book.orders(client)) {
    if (o.state === "paid" && o.service !== undefined && !o.startedAt) {
      await w.finishPaid(client, o.id);
    }
    if (o.held) {
      await w.finishPaid(client, o.id);
      const still = await w.book.order(client, o.id);
      if (still?.held) await w.onHeld(still);
      // held money that will never start by itself also reaches our team
      if (still?.held && !still.held.missing) {
        await tell(h, client, o.id, still.held.session, `money held: `
          + `client ${client}, order ${o.id}, ${still.held.amountFils} fils `
          + `on page ${still.held.session}, the order asks `
          + `${still.grossFils - still.creditFils}; nothing was opened`);
      }
    }
    if (secondsOf(o).length > 0) await w.onHeld(o);
    for (const d of o.differs ?? []) {
      await tell(h, client, o.id, d.session, lineOf(o, d));
    }
  }
}

function lineOf(o: Order, d: NonNullable<Order["differs"]>[number]) {
  return `paid twice: client ${o.client}, order ${o.id}, a second `
    + `${d.paidFils} fils on page ${d.session}`;
}

export function paymentsStep(h: ProdHost, o: SignupOptions = {}):
RunnerStep {
  let world: Promise<SignupWorld> | undefined;
  return { id: "payments", agent: "account-manager",
    everyMs: 10 * MIN, run: async () => {
    const w = await (world ??= signupOf(h, o));
    const out = await fromProvider(h, w);
    const ids = await h.ports.store.operatorViewClientIds();
    await eachClient(ids.ok ? ids.clients : [],
      (c) => overOrders(h, w, c));
    return out;
  } };
}
