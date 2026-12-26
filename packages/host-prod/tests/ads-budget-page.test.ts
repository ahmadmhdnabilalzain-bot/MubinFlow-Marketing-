// The client saves the ads form on its own page (4gr, 4hn): before
// payment a change voids the yes; after it a lower figure binds at once
// and a higher one waits for a new yes.
import { describe, expect, it } from "vitest";
import { adsFormSaved } from "../src/ads-form-page";
import { chatYes, formOf, order, ownChat } from "./ads-budget-kit";
import { CLIENT } from "./kit";

const REF = `${CLIENT}/paid-social`;
type W = Awaited<ReturnType<typeof order>>;

const ads = () => order("paid-social",
  (h, id) => chatYes(h, id, formOf(6000)));
const page = async (w: W, aed: number) => expect(await adsFormSaved(w.h,
  CLIENT, w.order, formOf(aed))).toMatchObject({ ok: true });
const askPay = (w: W) => w.s.flow.pay(CLIENT, w.order,
  { success: "/ok", cancel: "/no" });

describe("a form saved before payment", () => {
  it("voids the yes and shuts the till until a new one", async () => {
    const w = await ads();
    const chat = await ownChat(w.h, w.order, 6000);
    await page(w, 6000);
    expect((await w.onFile()).briefYes).toBeDefined();
    await page(w, 1000);
    expect((await w.onFile()).briefYes).toBeUndefined();
    expect(await askPay(w)).toMatchObject({ ok: false });
    const yes = await chat.approve(REF);
    expect(yes.ok ? "" : yes.message).toBe("");
    expect((await w.onFile()).adYes?.aed).toBe(1000);
    expect(await askPay(w)).toMatchObject({ ok: true });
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
    const yes = await chat.approve(REF);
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
      const yes = await chat.approve(REF);
      expect(yes.ok ? "" : yes.message).toBe("");
      expect((await w.onFile()).adYes?.aed).toBe(1000);
      await w.h.close();
    }, 90_000);
});
