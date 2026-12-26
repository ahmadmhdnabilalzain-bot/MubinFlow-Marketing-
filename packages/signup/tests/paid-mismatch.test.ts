import { describe, expect, it } from "vitest";
import {
  handleCallback, marketingPriceTableOf, maySpend, finishPaid,
  type CallbackDeps, type Order,
} from "../src";
import { keyOf, PERIOD, signedUp, world } from "./kit";

// A payment page takes money only for what the order says now; money
// that arrives for anything else is kept and starts no work.
const PRICES = marketingPriceTableOf({ website: "2500.00",
  "logo-identity": "2500.00" });
const urls = { success: "/ok", cancel: "/no" };

async function paying() {
  const w = world({ prices: PRICES });
  const { client, order } = await signedUp(w, "website");
  const r = await w.flow.pay(client, order.id, urls);
  if (!r.ok) throw new Error(r.message);
  const session = (await w.book.order(client, order.id))!.session!;
  const started: Order[] = [];
  const told: Order[] = [];
  const deps: CallbackDeps = { book: w.book, pay: w.pay.port,
    supplier: w.supplier, now: w.now, owed: w.flow.owed,
    onPaid: async (o) => { started.push(o); },
    onHeld: async (o) => { told.push(o); } };
  const event = (id = "evt-1") => {
    const c = w.pay.call({ id, kind: "paid", session, client,
      period: order.id, amount: 250_000, currency: "AED" });
    return handleCallback(deps, c.body, c.signature);
  };
  const read = async () => (await w.book.order(client, order.id))!;
  const choose = (service: string) =>
    w.flow.choose(client, "standard", PERIOD, service);
  return { w, client, id: order.id, key: keyOf(order), session, deps,
    started, told, event, read, choose };
}

describe("the open page is kept only for the same order", () => {
  it("is kept when nothing changed", async () => {
    const p = await paying();
    expect((await p.choose("website")).ok).toBe(true);
    expect((await p.read()).session).toBe(p.session);
    expect(p.w.pay.pending.has(p.session)).toBe(true);
  });
  it("is closed for another service at the same sum", async () => {
    const p = await paying();
    expect((await p.choose("logo-identity")).ok).toBe(true);
    const o = await p.read();
    expect(o.session).toBeUndefined();
    expect(o.closedPages).toContain(p.session);
    expect(p.w.pay.pending.has(p.session)).toBe(false);
  });
  it("is closed when an answer changes", async () => {
    const p = await paying();
    expect((await p.w.flow.closePage(p.client, "website")).ok).toBe(true);
    expect((await p.read()).session).toBeUndefined();
    expect(p.w.pay.pending.has(p.session)).toBe(false);
  });
  it("refuses the change when the provider cannot close it", async () => {
    const p = await paying();
    p.w.pay.port.expire = async () => ({ ok: false, code: "timeout",
      message: "no answer" });
    const r = await p.w.flow.closePage(p.client, "website");
    expect(r).toMatchObject({ ok: false, code: "payment-page-open" });
    expect((r as { message: string }).message).toContain("not saved");
    expect((await p.read()).session).toBe(p.session);
    expect(await p.choose("logo-identity"))
      .toMatchObject({ ok: false, code: "payment-page-open" });
  });
  it("paid while being closed: the change is refused and the order "
    + "paid for starts once", async () => {
    const p = await paying();
    p.w.pay.port.expire = async () => ({ ok: false,
      code: "provider-refused", message: "already paid" });
    expect((await p.choose("logo-identity")).ok).toBe(false);
    expect((await p.event()).ok).toBe(true);
    expect((await p.read()).state).toBe("paid");
    expect(p.started.map((o) => o.service)).toEqual(["website"]);
  });
});

describe("money that arrives with something owed", () => {
  it("is recorded, starts nothing, says why and tells once", async () => {
    const p = await paying();
    p.w.brief.confirmed = false;
    expect(await p.event()).toMatchObject({ applied: true });
    expect(await p.event()).toMatchObject({ applied: false });
    await p.event("evt-2");
    const o = await p.read();
    expect(o.state).toBe("awaiting-payment");
    expect(o.held).toMatchObject({ amountFils: 250_000, missing: true });
    expect(o.held!.why).toContain("your brief");
    expect(o.notices.filter((n) => n.kind === "held")).toHaveLength(1);
    expect(o.differs).toBeUndefined();
    expect(p.started).toEqual([]);
    expect(p.told).toHaveLength(1);
    expect((await maySpend(p.w.book, p.client, p.key)).ok).toBe(false);
  });
  it("asks for no second payment", async () => {
    const p = await paying();
    p.w.brief.confirmed = false;
    await p.event();
    for (const r of [await p.w.flow.payState(p.client, p.id),
      await p.w.flow.pay(p.client, p.id, urls)]) {
      expect(r).toMatchObject({ ok: false, code: "paid-waiting" });
    }
    expect(await p.choose("logo-identity"))
      .toMatchObject({ ok: false, code: "already-paid" });
  });
  it("starts by itself, once, when the answers are in", async () => {
    const p = await paying();
    p.w.brief.confirmed = false;
    await p.event();
    await finishPaid(p.deps, p.client, p.id);
    expect(p.started).toEqual([]);
    p.w.brief.confirmed = true;
    await finishPaid(p.deps, p.client, p.id);
    await finishPaid(p.deps, p.client, p.id);
    await p.event();
    const o = await p.read();
    expect(o.state).toBe("paid");
    expect(o.held).toBeUndefined();
    expect(o.invoice).toBeDefined();
    expect(p.started).toHaveLength(1);
  });
  it("is held too on a page already closed", async () => {
    const p = await paying();
    await p.w.flow.closePage(p.client, "website");
    p.w.brief.confirmed = false;
    await p.event();
    expect((await p.read()).held).toMatchObject({ missing: false });
    expect(p.started).toEqual([]);
  });
});

describe("money for a service that differs from the order", () => {
  it("is recorded and starts nothing, on its own", async () => {
    const p = await paying();
    await p.w.book.amend(p.client, p.id, { service: "logo-identity" });
    await p.event();
    await finishPaid(p.deps, p.client, p.id);
    const o = await p.read();
    expect(o.state).toBe("awaiting-payment");
    expect(o.held).toMatchObject({ missing: false });
    expect(p.started).toEqual([]);
    expect(p.told).toHaveLength(1);
  });
});
