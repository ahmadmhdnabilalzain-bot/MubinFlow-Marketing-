// The read-back of every paid order (LEDGER 4ty): the runner makes the
// page, sends it on the client's thread at once, and the order starts
// only on the client's own confirmation. With no page to be had (the
// review is held, or a model is not there) the team is told and the
// client is sent nothing they could mistake for made work.
import { marketingChatKey, marketingClientLine }
  from "@payroll/contract";
import { clearMatter, fileMatter, ORDER_READ_BACK, queueClientMessage,
  type OrderReadBack } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";
import { pgRecords } from "./kv";
import type { OrderMachine } from "./order-machines";
import type { RunnerStep } from "./runner-steps";
import { websiteConfirm, websitePage, type Seat }
  from "./read-back-website";

export type ReadBackAsk = { client: string; order: string;
  facts: unknown; corrections: string[] };
/** The page in both languages; null when none can be made now. */
export type ReadBackMaker = (o: ReadBackAsk) =>
  Promise<{ en: string; ar: string } | null>;
/** The writers: `orders` is where website order files are, with the
 * seat that may be asked now (null: none may). */
export type ReadBack = { page: ReadBackMaker;
  orders?: { dir: string; seat: () => Seat | null } };

async function isWebsite(h: ProdHost, client: string, order: string) {
  const o = await h.ports.store.get(client, "signup-order", order);
  return o.ok && o.record.service === "website";
}

/** What the client has told us of the order, for the writer. */
async function factsOf(h: ProdHost, client: string, order: string) {
  const o = await h.ports.store.get(client, "signup-order", order);
  if (!o.ok || !o.record.service) return null;
  const chat = await h.ports.store.get(client, "intake-chat",
    marketingChatKey(client, o.record.service));
  return { order: o.record, ...(chat.ok
    ? { answers: (chat.record as { floor?: unknown }).floor } : {}) };
}

async function makePage(h: ProdHost, make: ReadBack, client: string,
  order: string, was: OrderReadBack | undefined) {
  const records = pgRecords(h.db, h.time.iso), at = h.time.iso();
  const env = { records } as never, matter = `${client}/read-back/${order}`;
  const corrections = was?.corrections ?? [];
  const version = (was?.version ?? 0) + 1;
  const site = make.orders && await isWebsite(h, client, order)
    ? await websitePage(make.orders.dir, client, make.orders.seat())
    : undefined;
  const facts = site === undefined
    ? await factsOf(h, client, order) : undefined;
  const page = site !== undefined ? site : facts
    ? await make.page({ client, order, corrections, facts }) : null;
  if (!page) {
    await fileMatter(env, matter, { client, kind: "read-back-waiting", at,
      reasons: [facts === null
        ? "no read-back page: the paid order's record cannot be read"
        : "no read-back page can be made: the review is held"] });
    await records.put(ORDER_READ_BACK, `${client}/${order}`,
      { order, status: "held", version: version - 1, corrections });
    return false;
  }
  await queueClientMessage({ host: { ports: h.ports }, records }, { client,
    key: `order/${order}/read-back/${version}`, kind: "question", at,
    en: marketingClientLine("order.read-back", { page: page.en }).en,
    ar: marketingClientLine("order.read-back", { page: page.ar }).ar });
  await records.put(ORDER_READ_BACK, `${client}/${order}`,
    { order, status: "awaiting-client", version, page, corrections });
  await clearMatter(env, matter);
  return true;
}

/** One paid order: its page made, or, once confirmed, it is queued. */
async function one(h: ProdHost, make: ReadBack, client: string,
  order: string): Promise<string | null> {
  const records = pgRecords(h.db, h.time.iso), key = `${client}/${order}`;
  const r = await records.get<OrderReadBack>(ORDER_READ_BACK, key);
  if (r?.status === "awaiting-client") return null;
  if (r?.status !== "confirmed") {
    return await makePage(h, make, client, order, r) ? key : null;
  }
  if (r.started) return null;
  if (make.orders && await isWebsite(h, client, order)) {
    await websiteConfirm(make.orders.dir, client, "confirm",
      r.confirmedBy ?? client);
  }
  await h.queue.enqueue({ client, kind: "website-order-start",
    key: `order:${order}:confirmed`, payload: { order } });
  await records.put(ORDER_READ_BACK, key, { ...r, started: true });
  return key;
}

export function readBackStep(h: ProdHost, make: ReadBack):
RunnerStep {
  return { id: "read-back", everyMs: 60_000, run: async () => {
    const done: unknown[] = [];
    const ids = await h.ports.store.operatorViewClientIds();
    // one client's fault never stops the next client's order
    await eachClient(ids.ok ? ids.clients : [], async (client) => {
      const paid = await h.ports.store.list(client, "signup-payment",
        (x) => x.kind === "paid");
      const orders = new Set((paid.ok ? paid.records : [])
        .map((x) => x.record.order));
      for (const order of orders) {
        const did = await one(h, make, client, order);
        if (did) done.push(did);
      }
    });
    return done;
  } };
}

/** A machine that starts only what its client has confirmed. */
export function afterReadBack(h: ProdHost, m: OrderMachine):
OrderMachine {
  return { ...m, paid: async (p) => {
    const r = await pgRecords(h.db, h.time.iso).get<OrderReadBack>(
      ORDER_READ_BACK, `${p.client}/${p.order}`);
    return r?.status === "confirmed" ? m.paid(p) : { ok: true,
      message: "waits for the client to confirm the read-back" };
  } };
}
