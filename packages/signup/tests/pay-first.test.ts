import { describe, expect, it } from "vitest";
import {
  createFlow, handleCallback, marketingPayAsk, marketingPriceOf,
  marketingPriceTableOf,
  MARKETING_PRICE_TABLE, loadPriceTable, storeListMissing, storeTiers,
} from "../src";
import { PERIOD, payByEvent, signedUp, supplier, world } from "./kit";
import { giveList } from "./list-kit";
import path from "node:path";
import { fileURLToPath } from "node:url";

// LEDGER 4re, 4qq, 4qs, 4qx: the client pays the full amount, once the
// brief is confirmed and before any concept; the amount is the owner's
// price; the order waits at payment while payments are off or no price
// is set; only the signed provider event makes it paid.
const PRICES = marketingPriceTableOf({ website: "2500.00" });
const here = path.dirname(fileURLToPath(import.meta.url));
const pay = (w: ReturnType<typeof world>, c: string, id: string) =>
  w.flow.pay(c, id, { success: "/ok", cancel: "/no" });

describe("4re: payment is asked only on a full intake list", () => {
  it("refuses while the list is short, and makes no page",
    async () => {
      const w = world({ prices: PRICES, brief: { confirmed: false } });
      const { client, order } = await signedUp(w, "website");
      const r = await pay(w, client, order.id);
      expect(r).toMatchObject({ ok: false, code: "list-not-complete" });
      expect(w.pay.pending.size).toBe(0);
    });
  it("refuses while the brief is not confirmed", async () => {
    const w = world({ prices: PRICES });
    const { client } = await signedUp(w);
    const flow = createFlow({ book: w.book, proof: w.proof.port,
      pay: w.pay.port, supplier, texts: w.texts, now: w.now,
      tiers: storeTiers(w.host.ports.store, w.now), prices: PRICES,
      studyFee: async () => null,
      listMissing: storeListMissing(w.host.ports.store) });
    const o = await flow.choose(client, "standard",
      { start: "2027-03-01", days: PERIOD.days }, "website");
    if (!o.ok) throw new Error(o.message);
    const give = (yes: boolean) => giveList(w.host.ports.store, client,
      o.order.id, "website", [], [], yes);
    await give(false);
    const r = await flow.pay(client, o.order.id,
      { success: "https://x.test/ok", cancel: "https://x.test/no" });
    expect(r).toMatchObject({ ok: false, code: "list-not-complete" });
    expect((r as { message: string }).message).toContain("confirmation");
    expect(w.pay.pending.size).toBe(0);
    await give(true);
    expect(await flow.payState(client, o.order.id)).toEqual({ ok: true });
  });
  it("asks once the list is full, for the full price at once",
    async () => {
      const w = world({ prices: PRICES });
      const { client, order } = await signedUp(w, "website");
      w.brief.confirmed = true;
      expect((await pay(w, client, order.id)).ok).toBe(true);
      const page = [...w.pay.pending.values()][0]!;
      expect(page.amount).toBe(250_000);
      expect(page.lines).toHaveLength(1);
      const kept = await w.book.order(client, order.id);
      expect(kept?.grossFils).toBe(250_000);
      expect(kept?.state).toBe("awaiting-payment");
    });
  it("the list is named first, before payments off or a price", async () => {
    const w = world({ paymentsOn: false, brief: { confirmed: false } });
    const { client, order } = await signedUp(w, "website");
    expect(await w.flow.payState(client, order.id))
      .toMatchObject({ ok: false, code: "list-not-complete" });
  });
});

describe("4gg: the revision is on the agency", () => {
  it("an order carries no revision line", async () => {
    const w = world();
    const { order } = await signedUp(w);
    expect(order.lines.length).toBeGreaterThan(1);
    expect(JSON.stringify(order.lines)).not.toMatch(/revision/i);
  });
});

describe("4qq 4qs 4vf: only the two social packages have a price",
() => {
  // the figures are frozen test prices (4vf); the real table holds
  // none (5ca)
  it("the table of the product holds no price of its own", () => {
    expect(Object.keys(MARKETING_PRICE_TABLE)).toEqual([]);
    expect(marketingPriceOf(MARKETING_PRICE_TABLE, "website")).toBeNull();
  });
  it("the owner's table holds no price yet (5ca)", () => {
    expect(loadPriceTable(path.join(here, "..", "..", "..", "org",
      "prices.json"))).toEqual({});
  });
  it("the frozen file holds the two package prices and no other", () => {
    const t = loadPriceTable(path.join(here, "fixtures",
      "prices.json"));
    expect(Object.keys(t).sort()).toEqual(
      ["organic-social-1", "organic-social-2"]);
    expect(t["organic-social-1"]).toBe(500_000);
    expect(t["organic-social-2"]).toBe(800_000);
    for (const s of ["website", "logo-identity", "search-optimisation",
      "paid-social", "organic-social"]) {
      expect(marketingPriceOf(t, s)).toBeNull();
    }
  });
  it("waits at payment with no price, brief confirmed or not", async () => {
    const w = world();
    const { client, order } = await signedUp(w, "website");
    w.brief.confirmed = true;
    expect(await pay(w, client, order.id))
      .toMatchObject({ ok: false, code: "no-price" });
    expect(w.pay.pending.size).toBe(0);
  });
  it("waits at payment while payments are off, price set", async () => {
    const w = world({ prices: PRICES, paymentsOn: false });
    const { client, order } = await signedUp(w, "website");
    w.brief.confirmed = true;
    expect(await pay(w, client, order.id))
      .toMatchObject({ ok: false, code: "payments-off" });
    expect(w.pay.pending.size).toBe(0);
  });
  it("a price that is not an amount is no price", () => {
    const t = marketingPriceTableOf({ website: "cheap", logo: "0.00",
      other: 5 });
    expect(Object.keys(t)).toEqual([]);
    expect(marketingPayAsk({ service: "website" },
      { paymentsOn: true, prices: t })).toMatchObject({ ok: false,
      code: "no-price" });
  });
});

describe("4qx: paid only by the signed event", () => {
  it("the signed event pays the order in full, with no deposit",
    async () => {
      const w = world({ prices: PRICES });
      const { client, order } = await signedUp(w, "website");
      w.brief.confirmed = true;
      await payByEvent(w, client, order.id);
      const p = await w.book.order(client, order.id);
      expect(p?.state).toBe("paid");
      expect(p!.grossFils - p!.creditFils).toBe(250_000);
    });
  it("an event with a wrong signature pays nothing", async () => {
    const w = world({ prices: PRICES });
    const { client, order } = await signedUp(w, "website");
    w.brief.confirmed = true;
    await pay(w, client, order.id);
    const o = (await w.book.order(client, order.id))!;
    const c = w.pay.call({ id: "evt-x", kind: "paid", session: o.session!,
      client, period: o.id, amount: 250_000, currency: "AED" });
    const done = await handleCallback({ book: w.book, pay: w.pay.port,
      supplier: w.supplier, now: w.now }, c.body, "0".repeat(64));
    expect(done).toMatchObject({ ok: false, code: "bad-signature" });
    expect((await w.book.order(client, order.id))?.state)
      .toBe("awaiting-payment");
  });
});

describe("4rp: a verified payment starts the concept run at once", () => {
  it("calls onPaid once, for the signed paid event only", async () => {
    const w = world({ prices: PRICES });
    const { client, order } = await signedUp(w, "website");
    w.brief.confirmed = true;
    await pay(w, client, order.id);
    const o = (await w.book.order(client, order.id))!;
    const started: string[] = [];
    const deps = { book: w.book, pay: w.pay.port, supplier: w.supplier,
      now: w.now, onPaid: async (x: { id: string }) => {
        started.push(x.id); } };
    const ev = (kind: "paid" | "failed", id: string) => w.pay.call({ id,
      kind, session: o.session!, client, period: o.id, amount: 250_000,
      currency: "AED" });
    const forged = ev("paid", "evt-1");
    await handleCallback(deps, forged.body, "0".repeat(64));
    expect(started).toEqual([]);
    const ok = ev("paid", "evt-1");
    await handleCallback(deps, ok.body, ok.signature);
    expect(started).toEqual([order.id]);
    await handleCallback(deps, ok.body, ok.signature); // a repeat
    expect(started).toEqual([order.id]);
  });
  it("is not called for a failed payment", async () => {
    const w = world({ prices: PRICES });
    const { client, order } = await signedUp(w, "website");
    w.brief.confirmed = true;
    await pay(w, client, order.id);
    const o = (await w.book.order(client, order.id))!;
    const started: string[] = [];
    const bad = w.pay.call({ id: "evt-f", kind: "failed",
      session: o.session!, client, period: o.id, amount: 250_000,
      currency: "AED" });
    await handleCallback({ book: w.book, pay: w.pay.port,
      supplier: w.supplier, now: w.now, onPaid: async (x) => {
        started.push(x.id); } }, bad.body, bad.signature);
    expect(started).toEqual([]);
  });
});
