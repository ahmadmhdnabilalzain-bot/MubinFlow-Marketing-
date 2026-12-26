// The month's ads budget is the figure the client gave in the ads form
// and said yes to, for that order, once it is paid (LEDGER 4gr, 4hn).
// The payment is the switch, never the sum.
import { describe, expect, it } from "vitest";
import { marketingYesOnOrder }
  from "../../marketing/src/marketing/services/intake-chat-yes";
import { makePlan } from "../../worker-service/src/ads-core";
import { pgRecords } from "../src/kv";
import {
  chatYes, fileForm, formOf, order,
} from "./ads-budget-kit";
import { CLIENT } from "./kit";

const ads = (aed: number) => order("paid-social",
  (h, id) => chatYes(h, id, formOf(aed)));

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

  it("goes down at once when the client lowers it on the page",
    async () => {
      const w = await ads(6000);
      await fileForm(w.h, w.order, 1000);
      await w.pay();
      expect(await w.agreed()).toBe(1000);
      await fileForm(w.h, w.order, 900);
      expect(await w.agreed()).toBe(900);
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
      { at: w.h.time.iso(), by: CLIENT, hash: "b".repeat(64) }, 2500);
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

  it("unknown, nothing is spent and the Account Manager is told",
    async () => {
      const w = await order("paid-social",
        (h, id) => fileForm(h, id, 6000));
      await w.pay();
      expect(await w.config()).toMatchObject({ unagreed: true });
      expect(await w.agreed()).toBeUndefined();
      const told = await pgRecords(w.h.db, w.h.time.iso)
        .list("senior-queue");
      expect(told.map((t) => (t.value as { kind: string }).kind))
        .toContain("ad-budget-not-agreed");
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
