// Product ids, stock as the client states it, page reads that change
// nothing, a counted GET, an escaped pay address and the client's look.
import { recordedDoor } from "@payroll/marketing-site-shop";
import { describe, expect, it } from "vitest";
import {
  commerceDoor, commerceSweep, ownerLists, saveSettings,
  clientOrderAct, formSettings, type CommerceDeps,
} from "../src";
import { lookFrom } from "../src/commerce-look";
import { freshDb, hand, host } from "./kit";

const CLIENT = "demo-bakery";
const at = Date.parse("2026-12-07T09:00:00+04:00");
const cake = (stock: number, id = "cake") => ({ id, priceFils: 5000, stock,
  name: { en: "Cake", ar: "كعكة" } });
const shop = (stock = 10, account?: string) => ({ shop: {
  seller: "Demo Bakery", vat: "included", products: [cake(stock)],
  delivery: { dubai: 1500 }, returns: { en: "7 days.", ar: "٧ أيام.",
    windowDays: 7 }, ...(account ? { account } : {}) } });
const ORDER = "00000000-0000-4000-8000-000000000009";
const buy = { order: ORDER, name: "Sample Buyer", phone: "+971501234567",
  emirate: "dubai", address: "Villa 1, Al Wasl", qty_cake: "3" };

async function world(deps: CommerceDeps = {}, account?: string) {
  const now = hand(at);
  const h = await host(await freshDb(), { now },
    { app: { origin: "https://app.example.ae" } });
  await saveSettings(h, CLIENT, shop(10, account));
  const door = commerceDoor(h, deps);
  const call = async (path: string, form?: Record<string, string>,
    ip = "9.9.9.9") => {
    const r = await door(new Request(`http://x/site/${CLIENT}/${path}`,
      form ? { method: "POST", body: new URLSearchParams(form) } : {}),
    CLIENT, path.split("/"), { ip });
    return { status: r.status, text: await r.text() };
  };
  const left = async () =>
    /name="qty_cake"[^>]*max="(\d+)"/.exec((await call("shop")).text)?.[1];
  const state = async () => (await ownerLists(h, CLIENT)).orders[0]!.state;
  return { h, now, call, left, state };
}

describe("product ids", () => {
  it("are refused twice in one shop", async () => {
    const w = await world();
    const two = shop();
    two.shop.products = [cake(1), cake(2)];
    expect(await saveSettings(w.h, CLIENT, two)).toMatchObject(
      { ok: false });
  });
});

describe("the stock a client states", () => {
  it("is all they hold: saving again keeps what was sold", async () => {
    const w = await world();
    await w.call("shop/order", buy);
    await saveSettings(w.h, CLIENT, shop(10));
    expect(await w.left()).toBe("7");
    await clientOrderAct(w.h, CLIENT, ORDER, "delivered");
    // the form now shows what is held: saving it unchanged keeps it
    const shown = (await formSettings(w.h, CLIENT))!.shop!.products[0]!;
    expect(shown.stock).toBe(7);
    await saveSettings(w.h, CLIENT, shop(shown.stock));
    expect(await w.left()).toBe("7");
    await saveSettings(w.h, CLIENT, shop(12));
    expect(await w.left()).toBe("12");
  });
});

describe("a page read", () => {
  it("changes no order; the timed sweep does", async () => {
    const bank = recordedDoor("acct-client");
    const deps = { doorFor: () => bank };
    const w = await world(deps, "acct-client");
    await w.call("shop/order", buy);
    bank.settle("rec_1", "paid");
    await w.call(`shop/order/${ORDER}`);
    expect(await w.state()).toBe("awaiting-payment");
    await commerceSweep(w.h, deps);
    expect(await w.state()).toBe("paid");
  });

  it("leaves an old order for the sweep", async () => {
    const bank = recordedDoor("acct-client");
    const deps = { doorFor: () => bank };
    const w = await world(deps, "acct-client");
    await w.call("shop/order", buy);
    w.now.add(31 * 60_000);
    await w.call("shop");
    await w.call(`shop/order/${ORDER}`);
    expect(await w.state()).toBe("awaiting-payment");
    await commerceSweep(w.h, deps);
    expect(await w.state()).toBe("cancelled");
  });

  it("is counted, more kindly than a post", async () => {
    const w = await world();
    let last = 0, first = 0;
    for (let i = 0; i < 121; i++) {
      last = (await w.call("shop", undefined, "2.2.2.2")).status;
      if (i === 60) first = last;
    }
    expect([first, last]).toEqual([200, 429]);
  });
});

describe("the page", () => {
  it("escapes the pay address", async () => {
    const bank = recordedDoor("acct-client");
    const begin = bank.begin;
    bank.begin = async (q) => ({ ...await begin(q),
      url: 'https://pay.invalid/a?b=1&c="><i>' });
    const w = await world({ doorFor: () => bank }, "acct-client");
    const r = await w.call("shop/order", buy);
    expect(r.text).not.toContain('"><i>');
    expect(r.text).toContain("&quot;&gt;&lt;i&gt;");
  });

  it("wears the client's name, with targets of 44 px", async () => {
    const w = await world();
    const page = (await w.call("shop")).text;
    expect(page).toContain('<p class="brand">Demo Bakery</p>');
    expect(page).toContain("min-height:44px");
    expect(page).toContain(":focus-visible");
  });
});

describe("the look from a brand sheet", () => {
  const sheet = { colour: { colours: [{ role: "core", hex: "F2C94C" }] },
    typography: { families: [{ script: "arabic", family: "Tajawal" },
      { script: "latin", family: 'x";}body{' }] } };
  it("takes its colour and type, with words that read", () => {
    const l = lookFrom("A", sheet, "ar");
    expect(l).toMatchObject({ main: "F2C94C", on: "000000" });
    expect(l.font).toBe('"Tajawal",system-ui,sans-serif');
  });
  it("takes nothing that could break the style sheet", () => {
    expect(lookFrom("A", sheet, "en").font).toBe("system-ui,sans-serif");
  });
});
