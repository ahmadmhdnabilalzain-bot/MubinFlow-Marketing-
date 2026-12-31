// The month's ads budget is the figure the client gave in the ads form
// and said yes to, for that order, once it is paid (LEDGER 4gr, 4hn).
// The payment is the switch, never the sum.
import { describe, expect, it } from "vitest";
import { marketingYesOnOrder }
  from "../../marketing/src/marketing/services/intake-chat-yes";
import { makePlan } from "../../worker-service/src/ads-core";
import { adsFormSaved } from "../src/ads-form-page";
import {
  chatYes, fileForm, formOf, order,
} from "./ads-budget-kit";
import { CLIENT } from "./kit";

const ads = (aed: number) => order("paid-social",
  (h, id) => chatYes(h, id, formOf(aed)));

/** The order as it stands with no yes to a budget and no page open. */
async function unagreed(w: Awaited<ReturnType<typeof ads>>) {
  const store = w.h.ports.store;
  const one = await store.get(CLIENT, "signup-order", w.order);
  if (!one.ok) throw new Error(one.message);
  const { adYes: _a, session: _s, ...bare } = one.record;
  await store.replace(CLIENT, "signup-order", bare, one.version);
}

describe("a paid ads order's budget", () => {
  it("is the figure agreed to, never our price or a later edit",
    async () => {
      const w = await ads(6000);
      expect(await w.agreed()).toBeUndefined();
      await w.pay();
      expect((await w.onFile()).grossFils).not.toBe(600_000);
      expect((await w.onFile()).adYes?.aed).toBe(6000);
      expect(await w.agreed()).toBe(6000);
      await fileForm(w.h, w.order, 9000);
      expect(await w.agreed()).toBe(6000);
      expect(await w.budgets()).toEqual([]);
      const form = (await w.config()).form!;
      const two = makePlan(w.order, { ...form, platforms: [
        ...form.platforms, { platform: "reddit", adAccount: null }] }, [],
      "2026-12-22");
      expect(two.monthlyAed).toBe(6000);
      expect(two.platforms.map((p) => p.totalAed)).toEqual([3000, 3000]);
      await w.h.close();
    }, 90_000);

  it("is never made by the payment alone", async () => {
    const w = await ads(6000);
    const store = w.h.ports.store;
    const one = await store.get(CLIENT, "signup-order", w.order);
    if (!one.ok) throw new Error(one.message);
    const { adYes: _a, ...bare } = one.record;
    await store.replace(CLIENT, "signup-order", bare, one.version);
    await w.pay();
    // the money is on record and waits; it sets no budget and no yes
    const money = await store.list(CLIENT, "signup-payment",
      (x) => x.kind === "paid");
    expect(money.ok && money.records.length).toBe(1);
    expect((await w.onFile()).adYes).toBeUndefined();
    expect(await w.budgets()).toEqual([]);
    expect(await w.agreed()).toBeUndefined();
    await w.h.close();
  }, 90_000);

  it("is kept per order", async () => {
    const w = await ads(6000);
    await w.pay();
    const store = w.h.ports.store;
    const one = await store.get(CLIENT, "signup-order", w.order);
    if (!one.ok) throw new Error(one.message);
    const { adYes: _a, briefYes: _b, session: _s, ...rest } = one.record;
    await store.create(CLIENT, "signup-order", { ...rest, id: "o-two" });
    await fileForm(w.h, "o-two", 2500);
    await marketingYesOnOrder(store, CLIENT, "o-two",
      { at: w.h.time.iso(), by: CLIENT, hash: "b".repeat(64) },
      undefined, 2500);
    expect(await w.agreed("o-two")).toBe(2500);
    expect(await w.agreed()).toBe(6000);
    await w.h.close();
  }, 90_000);

  it("covers a form filed before the chat: the brief shows it",
    async () => {
      const w = await order("paid-social", async (h, id) => {
        await fileForm(h, id, 4200);
        await chatYes(h, id);
      });
      await w.pay();
      expect(await w.agreed()).toBe(4200);
      await w.h.close();
    }, 90_000);

  it("with no yes to it is a must missing: no payment page", async () => {
    const w = await ads(6000);
    await unagreed(w);
    const refused = await w.s.flow.pay(CLIENT, w.order,
      { success: "/ok", cancel: "/no" });
    expect(refused.ok ? "a page opened" : refused.message)
      .toContain("your yes to the monthly ad budget");
    expect((await w.onFile()).session).toBeUndefined();
    await w.h.close();
  }, 90_000);

  it("filed after the chat's yes asks a new yes, which opens the page",
    async () => {
      const w = await order("paid-social",
        (h, id) => chatYes(h, id, formOf(6000)));
      await unagreed(w);
      await w.h.db.query("delete from host_kv where area = 'ads-form'", []);
      await adsFormSaved(w.h, CLIENT, w.order, formOf(6000), w.s.closePage);
      expect((await w.onFile()).briefYes).toBeUndefined();
      await w.h.close();
    }, 90_000);

  it("says a failed read aloud and reads it again", async () => {
    const w = await ads(6000);
    await w.pay();
    const store = w.h.ports.store;
    const real = store.get;
    store.get = (async (c: string, coll: never, k: string) =>
      (coll as string) === "signup-order" ? { ok: false,
        code: "store-failed", message: "down" }
        : real.call(store, c, coll, k)) as never;
    await expect(w.config()).rejects.toThrow("down");
    store.get = real;
    expect(await w.agreed()).toBe(6000);
    await w.h.close();
  }, 90_000);
});

describe("a paid content order", () => {
  it("makes no budget at all", async () => {
    const w = await order("organic-social", async () => undefined);
    await w.pay();
    expect((await w.onFile()).state).toBe("paid");
    expect(await w.budgets()).toEqual([]);
    expect((await w.onFile()).adYes).toBeUndefined();
    await w.h.close();
  }, 90_000);
});
