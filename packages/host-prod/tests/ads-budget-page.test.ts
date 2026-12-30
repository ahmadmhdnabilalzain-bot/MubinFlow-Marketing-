// The client saves the ads form on its own page (4gr, 4hn): before
// payment a change voids the yes; after it a lower figure binds at once
// and a higher one waits for a new yes.
import { MARKETING_NO_LIST_SHOWN } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { adsFormStore } from "../src/ads-form";
import { adsFormSaved } from "../src/ads-form-page";
import { chatYes, formOf, order, ownChat } from "./ads-budget-kit";
import { CLIENT } from "./kit";

const REF = `${CLIENT}/paid-social`;
type W = Awaited<ReturnType<typeof order>>;

const ads = () => order("paid-social",
  (h, id) => chatYes(h, id, formOf(6000)));
const page = async (w: W, aed: number) => expect(await adsFormSaved(w.h,
  CLIENT, w.order, formOf(aed), w.s.closePage))
  .toMatchObject({ ok: true });
const askPay = (w: W) => w.s.flow.pay(CLIENT, w.order,
  { success: "/ok", cancel: "/no" });

describe("a form saved before payment", () => {
  it("voids the yes and shuts the till until a new one", async () => {
    const w = await ads();
    const chat = await ownChat(w.h, w.order, 6000);
    await page(w, 6000);
    expect((await w.onFile()).briefYes).toBeDefined();
    const open = (await w.onFile()).session!;
    await page(w, 9000);
    expect((await w.onFile()).briefYes).toBeUndefined();
    expect((await w.onFile()).session).toBeUndefined();
    expect((await w.onFile()).closedPages).toContain(open);
    expect(w.s.pending.get(open)).toBeUndefined();
    expect(await askPay(w)).toMatchObject({ ok: false });
    await page(w, 1000);
    const yes = await chat.approve(REF, MARKETING_NO_LIST_SHOWN);
    expect(yes.ok ? "" : yes.message).toBe("");
    expect((await w.onFile()).adYes?.aed).toBe(1000);
    expect(await askPay(w)).toMatchObject({ ok: true });
    await w.h.close();
  }, 90_000);
});

describe("a payment page that will not close", () => {
  it("keeps the old form and yes, and says why", async () => {
    const w = await ads();
    await ownChat(w.h, w.order, 6000);
    const stuck = await adsFormSaved(w.h, CLIENT, w.order, formOf(9000),
      async () => ({ ok: false, code: "payment-page-open",
        message: "not closed" }));
    expect(stuck).toMatchObject({ ok: false, why: "not closed" });
    expect((await adsFormStore(w.h.db, w.h.time.iso).read(w.order))!
      .adBudget.monthlyAed).toBe(6000);
    expect((await w.onFile()).briefYes).toBeDefined();
    await w.h.close();
  }, 90_000);
});

describe("a save that fails half way", () => {
  it("is redone by saving again: no old yes is left open", async () => {
    const w = await ads();
    await ownChat(w.h, w.order, 6000);
    const store = w.h.ports.store;
    const real = store.replace;
    // the store fails once, on the write after the page was closed
    let armed = false;
    store.replace = (async (c: string, coll: never, r: never,
      v: never) => armed && (coll as string) === "signup-order"
      ? (armed = false, { ok: false, code: "store-failed",
        message: "down" }) : real.call(store, c, coll, r, v)) as never;
    await expect(adsFormSaved(w.h, CLIENT, w.order, formOf(9000),
      async (c, o) => { const r = await w.s.closePage(c, o);
        armed = true; return r; })).rejects.toThrow();
    store.replace = real;
    await page(w, 9000);
    expect((await w.onFile()).briefYes).toBeUndefined();
    expect(await askPay(w)).toMatchObject({ ok: false });
    await w.h.close();
  }, 90_000);
});

describe("a form saved after payment", () => {
  it("binds a lower figure at once, and keeps it", async () => {
    const w = await ads();
    await w.pay();
    await page(w, 1000);
    expect(await w.agreed()).toBe(1000);
    await page(w, 6000);
    expect(await w.agreed()).toBe(1000);
    await w.h.close();
  }, 90_000);

  it("holds the old figure until the yes to a higher one", async () => {
    const w = await ads();
    await w.pay();
    const chat = await ownChat(w.h, w.order, 6000);
    await page(w, 9000);
    expect(await w.agreed()).toBe(6000);
    const yes = await chat.approve(REF, MARKETING_NO_LIST_SHOWN);
    expect(yes.ok ? "" : yes.message).toBe("");
    expect(await w.agreed()).toBe(9000);
    await w.h.close();
  }, 90_000);

  it("drops a waiting higher figure once a lower one is saved",
    async () => {
      const w = await ads();
      await w.pay();
      const chat = await ownChat(w.h, w.order, 6000);
      await page(w, 9000);
      await page(w, 1000);
      expect(await w.agreed()).toBe(1000);
      const yes = await chat.approve(REF, MARKETING_NO_LIST_SHOWN);
      expect(yes.ok ? "" : yes.message).toBe("");
      expect((await w.onFile()).adYes?.aed).toBe(1000);
      await w.h.close();
    }, 90_000);

  it("shows the lower figure in the brief, never the older one",
    async () => {
      const w = await ads();
      await w.pay();
      const chat = await ownChat(w.h, w.order, 6000);
      await page(w, 1000);
      const yes = await chat.approve(REF, MARKETING_NO_LIST_SHOWN);
      expect(yes.ok ? "" : yes.message).toBe("");
      expect((await w.onFile()).adYes?.aed).toBe(1000);
      expect(await w.agreed()).toBe(1000);
      await w.h.close();
    }, 90_000);
});
