// LEDGER 5dp/5dq: a payment page lives only as long as what it was made
// for, and money that lands while something is owed starts no work.
import { describe, expect, it } from "vitest";
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import {
  createFlow, finishPaid, handleCallback, maySpend, pageKey, priceKeyOf,
  storeListMissing, storeTiers,
} from "../src";
import { PERIOD, signedUp, supplier, world } from "./kit";
import { giveList } from "./list-kit";

const URLS = { success: "https://x.test/ok", cancel: "https://x.test/no" };
const A = "search-optimisation", B = "website";
const PRICES = Object.fromEntries([...MARKETING_SIGNUP_SERVICES,
  ...([1, 2] as const).map((n) => priceKeyOf({ service: "organic-social",
    package: n })!)].map((s) => [s, 100_000]));

async function setup() {
  const w = world();
  const { client } = await signedUp(w);
  const started: string[] = [], told: string[] = [];
  const stuck = { expire: false };
  const pay = { ...w.pay.port, expire: async (s: string) => stuck.expire
    ? { ok: false as const, code: "timeout" as const, message: "no" }
    : w.pay.port.expire!(s) };
  const onPaid = async (o: { service?: string | undefined }) => {
    started.push(String(o.service)); };
  const deps = { book: w.book, pay, supplier, now: w.now, onPaid,
    listMissing: storeListMissing(w.host.ports.store),
    owed: async (_: unknown, why: string) => { told.push(why); } };
  const flow = createFlow({ ...deps, proof: w.proof.port, texts: w.texts,
    tiers: storeTiers(w.host.ports.store, w.now),
    studyFee: async () => null, prices: PRICES });
  const order = async (id: string) => (await w.book.order(client, id))!;
  const pick = async (service: string) => flow.choose(client, "standard",
    { start: "2027-03-01", days: PERIOD.days }, service);
  const chosen = async (service: string) => {
    const o = await pick(service);
    if (!o.ok) throw new Error(o.message);
    return o.order.id;
  };
  const give = (id: string, s: string, without: string[] = []) =>
    giveList(w.host.ports.store, client, id, s, without);
  const page = async (id: string) => {
    const r = await flow.pay(client, id, URLS);
    if (!r.ok) throw new Error(r.message);
    return (await order(id)).session!;
  };
  /** The provider's signed word that this page was paid. */
  const paid = async (id: string, session: string, ev = `e-${session}`) => {
    const o = await order(id);
    const c = w.pay.call({ id: ev, kind: "paid", session, client,
      period: o.id, amount: o.grossFils - o.creditFils, currency: "AED" });
    const r = await handleCallback(deps, c.body, c.signature);
    if (!r.ok) throw new Error(r.code);
    return order(id);
  };
  return { w, client, flow, deps, started, told, stuck, order, pick,
    chosen, give, page, paid };
}

/** A search order, its list whole and its page made. */
async function withPage() {
  const d = await setup();
  const id = await d.chosen(A);
  await d.give(id, A);
  return { d, id, session: await d.page(id) };
}

describe("the page lives as long as what it was made for", () => {
  it("another service at the same price closes it; money on the old "
    + "page opens nothing", async () => {
    const { d, id, session } = await withPage();
    expect(await d.chosen(B)).toBe(id);
    expect((await d.order(id)).session).toBeUndefined();
    const o = await d.paid(id, session);
    expect(o.state).toBe("awaiting-payment");
    expect(o.differs).toHaveLength(1);
    expect(d.started).toEqual([]);
  });
  it("every pair of services drops the page; the same one keeps it",
    async () => {
      for (const from of MARKETING_SIGNUP_SERVICES) {
        for (const to of MARKETING_SIGNUP_SERVICES) {
          const d = await setup();
          const id = await d.chosen(from);
          await d.give(id, from);
          await d.flow.stampPackage(d.client, id, 1);
          const session = await d.page(id);
          const next = await d.chosen(to);
          // a monthly service has its own order: the other stays whole
          const same = next === id;
          // a social order is priced again from the tier until its
          // package is read at payment, so its page closes even so
          const kept = !same || (from === to && from !== "organic-social");
          expect((await d.order(id)).session, `${from} to ${to}`)
            .toBe(kept ? session : undefined);
          if (!same) expect((await d.order(next)).session).toBeUndefined();
        }
      }
    }, 120_000);
  it("closes the page of a payment that failed before the change",
    async () => {
      const { d, id, session } = await withPage();
      await d.w.book.amend(d.client, id, () => ({ state: "payment-failed" }));
      await d.chosen(B);
      expect((await d.order(id)).closedPages).toContain(session);
    });
  it("keeps the choice when the page cannot be closed", async () => {
    const { d, id, session } = await withPage();
    d.stuck.expire = true;
    expect(await d.pick(B)).toMatchObject({ ok: false,
      code: "payment-page-open" });
    expect(await d.order(id)).toMatchObject({ service: A, session });
  });
  it("a reopened list closes the page, or is refused", async () => {
    const { d, id, session } = await withPage();
    d.stuck.expire = true;
    expect(await d.flow.closePages(d.client, A)).toMatchObject({ ok: false });
    expect((await d.order(id)).session).toBe(session);
    d.stuck.expire = false;
    expect(await d.flow.closePages(d.client, B)).toEqual({ ok: true });
    expect((await d.order(id)).session).toBe(session);
    expect(await d.flow.closePages(d.client, A)).toEqual({ ok: true });
    expect((await d.order(id)).closedPages).toEqual([session]);
  });
  it("another content package closes it", async () => {
    const d = await setup();
    const id = await d.chosen("organic-social");
    await d.give(id, "organic-social");
    expect(await d.flow.stampPackage(d.client, id, 1)).toEqual({ ok: true });
    const session = await d.page(id);
    await d.flow.stampPackage(d.client, id, 1);
    expect((await d.order(id)).session).toBe(session);
    await d.flow.stampPackage(d.client, id, 2);
    expect(await d.order(id)).toMatchObject({ package: 2,
      closedPages: [session] });
  });
});

describe("money while something is owed", () => {
  it("is kept, starts nothing, says why once and opens when whole",
    async () => {
      const { d, id, session } = await withPage();
      // paid in the second between the list turning short and the close
      await d.give(id, A, ["approver"]);
      const o = await d.paid(id, session);
      expect(o.state).toBe("paid");
      expect(o.held).toBeDefined();
      expect(o.notices.at(-1)!.text).toMatch(/starts once you give.*appro/i);
      expect(d.started).toEqual([]);
      expect(await maySpend(d.w.book, d.client, "2027-03-01-45d"))
        .toMatchObject({ ok: false, code: "on-hold" });
      // the same event again, a second event and the runner's passes
      await d.paid(id, session);
      await d.paid(id, session, "e-again");
      await finishPaid(d.deps, d.client, id);
      expect(d.told).toHaveLength(1);
      expect(await d.order(id)).not.toHaveProperty("differs.0");
      await d.give(id, A);
      await finishPaid(d.deps, d.client, id);
      await finishPaid(d.deps, d.client, id);
      expect(d.started).toEqual([A]);
      expect((await d.order(id)).held).toBeUndefined();
      expect((await d.order(id)).notices.at(-1)!.text).toMatch(/opened/);
    });
  it("starts nothing for a service other than the page's", async () => {
    const { d, id, session } = await withPage();
    await d.give(id, B);
    await d.w.book.amend(d.client, id, () => ({ service: B }));
    const o = await d.paid(id, session);
    expect(o).toMatchObject({ state: "paid", pageFor: pageKey({ ...o,
      service: A }) });
    expect(o.held).toBeDefined();
    expect(d.started).toEqual([]);
  });
  it("a second page's money is noted once and never counted twice",
    async () => {
      const { d, id, session } = await withPage();
      await d.paid(id, session);
      await d.paid(id, "another-page", "e-2");
      await d.paid(id, "another-page", "e-3");
      expect((await d.order(id)).differs).toHaveLength(1);
      expect(d.started).toEqual([A]);
    });
});
