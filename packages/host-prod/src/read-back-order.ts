// The read-back of every paid order (LEDGER 4ty): the runner makes the
// page, sends it on the client's thread at once, and the order starts
// only on the client's own confirmation. With no page to be had (the
// review is held, or a model is not there) the team is told and the
// client is sent nothing they could mistake for made work.
import { marketingClientWords } from "@payroll/marketing/marketing";
import { createHash } from "node:crypto";
import { marketingChatKey, marketingClientLine }
  from "@payroll/contract";
import { clearMatter, freed, FREES, ORDER_READ_BACK, queueClientMessage,
  stoppedMatter, unconfirmed, type OrderReadBack, type PageDraft }
  from "@payroll/marketing-worker-service";
import type { MarketingTalk } from "@payroll/engine/marketing";
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";
import { pgRecords } from "./kv";
import type { OrderMachine } from "./order-machines";
import type { RunnerStep } from "./runner-steps";
import { underOrderFile } from "./order-file-lock";
import { websiteConfirm, websiteInputs, websitePage, type Seat }
  from "./read-back-website";

export type ReadBackAsk = { client: string; order: string;
  facts: unknown; corrections: string[];
  /** The talk of checker and writer so far, the page it is about, and
   * the door that keeps both after every move. */
  talks: MarketingTalk[]; draft?: PageDraft;
  /** The client's own words, whole, for a manager who rules. */
  said: () => Promise<string>;
  keep: (draft: PageDraft) => Promise<void> };
/** The page in both languages; null when nothing could be asked,
 * { refused } when what was asked gave no page that stands. */
export type ReadBackMaker = (o: ReadBackAsk) =>
  Promise<{ en: string; ar: string } | { refused: string } | null>;
/** The writers: `orders` is where website order files are, with the
 * seat that may be asked now (null: none may). */
export type ReadBack = { page: ReadBackMaker;
  orders?: { dir: string; seat: (client: string) => Seat | null } };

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
  if (!chat.ok) return { order: o.record };
  const { floor, sector, sectorWords } = chat.record as
    { floor?: unknown; sector?: string; sectorWords?: string };
  return { order: o.record, answers: floor, sector, sectorWords };
}

/** What a page would be made from now: a change in it, and nothing
 * else, lets a held page be asked again. */
async function inputs(h: ProdHost, make: ReadBack, client: string,
  order: string, corrections: string[]) {
  const site = make.orders && await isWebsite(h, client, order)
    ? websiteInputs(make.orders.dir, client) : undefined;
  const facts = site ? undefined : await factsOf(h, client, order);
  // the order's record moves with its state: only what was answered counts
  const from = site ? { corrections, intake: site.intake,
    said: site.said.filter((a) => a.from !== "read-back") }
    : { corrections, service: facts?.order.service, answers: facts?.answers };
  return { site: site !== undefined, facts,
    print: createHash("sha256").update(JSON.stringify(from)).digest("hex") };
}

/** Asks for the page; a call that fails is filed for the team first. */
async function ask(h: ProdHost, make: ReadBack, a: ReadBackAsk,
  site: boolean) {
  if (!site) return a.facts ? make.page(a) : null;
  const orders = make.orders!;
  return await websitePage({ dir: orders.dir, client: a.client,
    seat: orders.seat(a.client), corrections: a.corrections,
    at: h.time.iso(),
    under: (fn) => underOrderFile(h.db, a.client, fn) }) ?? null;
}

/** True where a person marked the page's row done. The mark is spent
 * before anything is asked, so one mark buys one try (LEDGER 5ef). */
async function askedAgain(env: never, matter: string, client: string,
  at: string) {
  if (!await freed(env, matter, "")) return false;
  await stoppedMatter(env, matter, { client, kind: "read-back-waiting", at,
    reasons: ["no read-back page: asked again after it was marked done"] });
  return true;
}

/** How often a lost call of an unconfirmed talk is taken up before it
 * waits for the team, who were told of it by the talk's name. */
const TRIES = 3;

async function makePage(h: ProdHost, make: ReadBack, client: string,
  order: string, was: OrderReadBack | undefined) {
  const records = pgRecords(h.db, h.time.iso), at = h.time.iso();
  const env = { records } as never, matter = `${client}/read-back/${order}`;
  const corrections = was?.corrections ?? [];
  const version = (was?.version ?? 0) + 1;
  const now = await inputs(h, make, client, order, corrections);
  const open = unconfirmed(was?.talks) !== undefined;
  const same = was?.status === "held" && was.askedFor === now.print;
  const tries = same ? (was.tries ?? 0) + 1 : 0;
  // asked and held: nothing is paid again until something changes or its
  // row is marked done, and a lost call of an open talk is taken up only
  // so often
  if (same && !(open && tries < TRIES)
    && !await askedAgain(env, matter, client, at)) return false;
  const talks = was?.talks ?? [];
  let draft = was?.draft;
  const kept = () => ({ order, version: version - 1, corrections,
    ...(talks.length > 0 ? { talks } : {}),
    ...(draft ? { draft } : {}) });
  const put = (askedFor?: string) => records.put(ORDER_READ_BACK,
    `${client}/${order}`, { ...kept(), status: "held", tries,
      ...(askedFor ? { askedFor } : {}) });
  const held = (why: string, askedFor?: string) => Promise.all([
    stoppedMatter(env, matter, { client, kind: "read-back-waiting", at,
      reasons: [`no read-back page: ${why}`, FREES] }), put(askedFor)]);
  // marked before the call, so a run that dies in it is counted too
  await put(now.print);
  let page;
  try {
    page = await ask(h, make, { client, order, corrections,
      facts: now.facts, talks, ...(draft ? { draft } : {}),
      said: () => marketingClientWords(h.ports.store, client,
        (now.facts as { answers?: object } | null)?.answers),
      keep: async (d) => { draft = d; await put(now.print); } }, now.site);
  } catch (e) {
    await held((e as Error).message, now.print);
    throw e;
  }
  if (!page) {
    await held(!now.site && now.facts === null
      ? "the paid order's record cannot be read"
      : "the review is held");
    return false;
  }
  if ("refused" in page) {
    await held(page.refused, now.print);
    return false;
  }
  await queueClientMessage({ host: { ports: h.ports }, records }, { client,
    key: `order/${order}/read-back/${version}`, kind: "question", at,
    en: marketingClientLine("order.read-back", { page: page.en }).en,
    ar: marketingClientLine("order.read-back", { page: page.ar }).ar });
  await records.put(ORDER_READ_BACK, `${client}/${order}`,
    { order, status: "awaiting-client", version, page, corrections,
      ...(talks.length > 0 ? { talks } : {}) });
  await clearMatter(env, matter);
  return true;
}

/** One paid order: its page made, or, once confirmed, it is queued. */
async function one(h: ProdHost, make: ReadBack, client: string,
  order: string): Promise<string | null> {
  const records = pgRecords(h.db, h.time.iso), key = `${client}/${order}`;
  // held or unpaid money makes no page and starts nothing
  const o = await h.ports.store.get(client, "signup-order", order);
  if (!o.ok && o.code !== "not-found") return null;
  if (o.ok && o.record.state !== "paid") return null;
  const r = await records.get<OrderReadBack>(ORDER_READ_BACK, key);
  if (r?.status === "awaiting-client") return null;
  if (r?.status !== "confirmed") {
    return await makePage(h, make, client, order, r) ? key : null;
  }
  if (r.started) return null;
  if (make.orders && await isWebsite(h, client, order)) {
    await websiteConfirm(make.orders.dir, client, "confirm",
      r.confirmedBy ?? client, (fn) => underOrderFile(h.db, client, fn));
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
