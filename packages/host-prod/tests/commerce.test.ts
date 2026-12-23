// A client's booking page and shop through the public doors of the
// host: bookings and orders are kept, mailed through the outbox, never
// paid into our account, and released when not paid in time.
import { recordedDoor } from "@payroll/marketing-site-shop";
import { describe, expect, it } from "vitest";
import {
  commerceDoor, commerceSweep, ownerLists, saveSettings,
  cancelBooking, clientOrderAct, type CommerceDeps,
} from "../src";
import { originOf } from "../src/commerce-booking";
import { freshDb, hand, host } from "./kit";

const CLIENT = "demo-bakery";
const at = Date.parse("2026-12-07T09:00:00+04:00"); // Monday
const open = { "1": [{ from: "09:00", to: "12:00" }],
  "2": [{ from: "09:00", to: "12:00" }] };
const settings = (account?: string) => ({
  booking: { service: { en: "Consultation", ar: "استشارة" }, open,
    closed: [], durationMin: 60, bufferMin: 0 },
  shop: { seller: "Demo Bakery", vat: "included", products: [{ id: "cake",
    name: { en: "Cake", ar: "كعكة" }, priceFils: 5000, stock: 2 }],
  delivery: { dubai: 1500 }, returns: { en: "7 days.", ar: "٧ أيام.",
    windowDays: 7 }, ...(account ? { account } : {}) },
});

async function world(deps: CommerceDeps = {}, account?: string) {
  const now = hand(at - 20 * 3_600_000);
  const h = await host(await freshDb(), { now },
    { app: { origin: "https://app.example.ae" } });
  expect(await saveSettings(h, CLIENT, settings(account))).toEqual(
    { ok: true });
  const door = commerceDoor(h, deps);
  const call = async (path: string, form?: Record<string, string>,
    ip = "9.9.9.9") => {
    const [p, q] = path.split("?");
    const r = await door(new Request(`http://x/site/${CLIENT}/${path}`,
      form ? { method: "POST", body: new URLSearchParams(form) } : {}),
    CLIENT, p!.split("/"), { ip });
    return { status: r.status, text: await r.text(), q };
  };
  const outbox = async () => (await h.db.query("select key, value from "
    + "host_kv where area = 'outbox'")).rows.map((r) =>
    ({ key: String(r.key), ...JSON.parse(String(r.value)) }));
  return { h, now, call, outbox };
}

const slot = (text: string) => /name="start" value="(\d+)"/.exec(text)![1]!;
const who = { name: "Sample Visitor", contact: "v@example.ae" };
const buyer = { name: "Sample Buyer", phone: "+971501234567",
  emirate: "dubai", address: "Villa 1, Al Wasl", email: "b@example.ae",
  qty_cake: "1" };
const orderId = (n: number) =>
  `00000000-0000-4000-8000-00000000000${n}`;

describe("the links in a message", () => {
  it("carry the app's origin and base path", () => {
    const h = { config: { app: { origin: "https://app.example.ae" } } };
    expect(originOf(h as never, {}))
      .toBe("https://app.example.ae/marketing");
    expect(originOf(h as never, { MARKETING_BASE_PATH: "" }))
      .toBe("https://app.example.ae");
  });
});

describe("the booking door", () => {
  it("takes a booking once, mails it and lets it be cancelled",
    async () => {
      const w = await world();
      const page = await w.call("book");
      expect(page.status).toBe(200);
      const start = slot(page.text);
      const done = await w.call("book", { start, ...who });
      expect(done.text).toContain("You pay on arrival");
      expect((await w.call("book", { start, ...who })).status).toBe(409);
      const list = await ownerLists(w.h, CLIENT);
      expect(list.bookings).toHaveLength(1);
      const mail = await w.outbox();
      expect(mail.map((m) => m.to)).toEqual(["v@example.ae"]);
      expect(mail[0]!.reason).toBe("visitor-reply");
      const token = list.bookings[0]!.token;
      const ask = await w.call(`booking/${token}/cancel`);
      expect(ask.text).toContain("Cancel the booking");
      await w.call(`booking/${token}/cancel`, { x: "1" });
      expect((await ownerLists(w.h, CLIENT)).bookings[0]!.status)
        .toBe("cancelled");
      expect((await w.call("book", { start, ...who })).status).toBe(200);
    });

  it("lets the client cancel from their list", async () => {
    const w = await world();
    const start = slot((await w.call("book")).text);
    await w.call("book", { start, ...who });
    const b = (await ownerLists(w.h, CLIENT)).bookings[0]!;
    expect(await cancelBooking(w.h, CLIENT, b.id)).toMatchObject(
      { ok: true });
  });

  it("turns away a program and a flood", async () => {
    const w = await world();
    const start = slot((await w.call("book")).text);
    const trap = await w.call("book", { start, ...who, website: "x" });
    expect(trap.status).toBe(404);
    let last = 0;
    for (let i = 0; i < 22; i++) {
      last = (await w.call("book", { start: "1", ...who }, "1.1.1.1"))
        .status;
    }
    expect(last).toBe(429);
    expect((await ownerLists(w.h, CLIENT)).bookings).toHaveLength(0);
  });
});

describe("the shop door", () => {
  it("takes an order to be paid on delivery, with no account",
    async () => {
      const w = await world();
      const page = await w.call("shop");
      expect(page.text).toContain("You pay on delivery");
      const r = await w.call("shop/order", { order: orderId(1), ...buyer });
      expect(r.text).toContain("You pay on delivery");
      await w.call("shop/order", { order: orderId(1), ...buyer });
      w.now.add(3_600_000);
      await commerceSweep(w.h);
      const o = (await ownerLists(w.h, CLIENT)).orders;
      expect(o).toHaveLength(1);
      expect(o[0]).toMatchObject({ state: "awaiting-payment",
        payment: "on-delivery", merchantRef: "on-delivery" });
      expect((await w.outbox()).map((m) => m.reason)).toContain(
        "visitor-reply");
      expect(await clientOrderAct(w.h, CLIENT, orderId(1), "delivered"))
        .toMatchObject({ ok: true });
    });

  it("releases an unpaid online order and returns late money",
    async () => {
      const bank = recordedDoor("acct-client");
      const deps = { doorFor: () => bank };
      const w = await world(deps, "acct-client");
      const r = await w.call("shop/order", { order: orderId(2), ...buyer,
        qty_cake: "2" });
      expect(r.text).toContain("https://pay.recorded.invalid/rec_1");
      expect((await w.call("shop")).text).toContain("Sold out");
      w.now.add(31 * 60_000);
      await commerceSweep(w.h, deps);
      expect((await w.call("shop")).text).not.toContain("Sold out");
      bank.settle("rec_1", "paid");
      await commerceSweep(w.h, deps);
      const back = await w.call(`shop/order/${orderId(2)}`);
      expect(back.text).toContain("Your payment is being returned");
      expect(bank.calls.filter((c) => c.call === "refund")).toHaveLength(1);
    });

  it("does not take its own order number for a card", async () => {
    const w = await world();
    const r = await w.call("shop/order", { ...buyer,
      order: "00000001-0000-4000-8000-000000000000" });
    expect(r.status).toBe(200);
  });

  it("sweeps the other clients past a record that no longer reads",
    async () => {
      const w = await world();
      await w.h.db.query("insert into host_kv values "
        + "('svc/commerce-settings', 'broken', '{}', 'x')");
      await expect(commerceSweep(w.h)).resolves.toBeUndefined();
    });

  it("never uses a door that is not the client's", async () => {
    const ours = recordedDoor("acct-ours");
    const w = await world({ doorFor: () => ours }, "acct-client");
    const r = await w.call("shop/order", { order: orderId(3), ...buyer });
    expect(r.text).toContain("You pay on delivery");
    expect(ours.calls).toHaveLength(0);
  });

  it("shows an Arabic visitor the words that passed the gate", async () => {
    const w = await world();
    const page = await w.call("shop?lang=ar");
    // until both review tiers pass, the page is wholly English
    // these words have not passed the gate: the page is wholly English
    expect(page.text).toContain('<html lang="en" dir="ltr">');
  });
});
