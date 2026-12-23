import { recordedDoor } from "@payroll/marketing-site-shop";
import { describe, expect, it } from "vitest";
import {
  cancelBooking, clientOrderAct, confirmByOwner, linkCommerce,
  saveSettings, siteCommerce,
} from "../src";
import {
  buyer, CLIENT, HOUR, settings, who, world,
} from "./commerce-kit";

const account = async (w: Awaited<ReturnType<typeof world>>) =>
  w.h.ports.store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", createdAt: "2026-12-01T09:00:00Z",
    email: "owner@example.ae" } as never);
const link = (text: string) => /https:\S+\/confirm\/\S+/.exec(text)![0]
  .split(`/site/${CLIENT}/`)[1]!;

describe("holding stock and time", () => {
  it("lapses an order nobody confirmed", async () => {
    const w = await world();
    await w.call("shop/order", buyer({ qty_cake: "2" }));
    w.now.add(25 * HOUR);
    await w.sweep();
    expect((await w.lists()).orders[0]).toMatchObject(
      { state: "cancelled", cancelledBy: "lapsed" });
  });

  it("keeps one confirmed by the mailed link or the owner", async () => {
    const w = await world();
    await w.call("shop/order", buyer());
    const body = (await w.mail()).find((m) => m.to === "b@example.ae")!.en;
    await w.call(link(body), { x: "1" });
    const two = buyer({ phone: "+971502222222", email: "",
      address: "Villa 2, Al Wasl" });
    await w.call("shop/order", two, "8.8.8.8");
    await confirmByOwner(w.h, CLIENT, "order", two.order);
    w.now.add(25 * HOUR);
    await w.sweep();
    expect((await w.lists()).orders.map((o) => o.state))
      .toEqual(["awaiting-payment", "awaiting-payment"]);
  });

  it("caps one buyer's open orders and the count", async () => {
    const w = await world();
    for (let i = 0; i < 2; i++) await w.call("shop/order", buyer());
    expect((await w.call("shop/order", buyer())).status).toBe(429);
    expect((await w.call("shop/order", buyer({ qty_cake: "40",
      phone: "+971503333333", email: "c@example.ae",
      address: "Flat 3, Deira" }), "7.7.7.7")).status).toBe(409);
  });

  it("does not shut other buyers out after many posts", async () => {
    const w = await world();
    for (let i = 0; i < 205; i++) {
      await w.call("book", { start: "1", ...who }, `10.0.${i}.1`);
    }
    const [start] = await w.slots();
    expect((await w.call("book", { start: start!, ...who })).status)
      .toBe(200);
  });

  it("lapses a booking nobody confirmed, and caps them", async () => {
    const w = await world();
    const s = await w.slots();
    await w.call("book", { start: s[0]!, ...who });
    await w.call("book", { start: s[1]!, ...who });
    expect((await w.call("book", { start: s[2]!, ...who })).status)
      .toBe(429);
    w.now.add(25 * HOUR);
    await w.sweep();
    expect((await w.lists()).bookings.map((b) => b.status))
      .toEqual(["cancelled", "cancelled"]);
  });
});

describe("mail", () => {
  it("is not sent in a stranger's name", async () => {
    const w = await world();
    const [start] = await w.slots();
    for (const name of ["Win at www.bad.example now", "A\nB: http://x.ru"]) {
      expect((await w.call("book", { start: start!, ...who, name })).status)
        .toBe(400);
      expect((await w.call("shop/order", buyer({ name }))).status).toBe(409);
    }
    expect(await w.mail()).toEqual([]);
  });

  it("is capped for one recipient", async () => {
    const w = await world();
    const s = await w.slots();
    for (let i = 0; i < 8; i++) {
      await w.call("book", { start: s[i % s.length]!, ...who }, `1.1.${i}.1`);
      const b = (await w.lists()).bookings.find((x) =>
        x.status !== "cancelled");
      if (b) await cancelBooking(w.h, CLIENT, b.id);
    }
    expect((await w.mail()).filter((m) => m.to === who.contact).length)
      .toBeLessThanOrEqual(6);
  });

  it("tells the buyer the shop cancelled, in its own words", async () => {
    const w = await world();
    const b = buyer();
    await w.call("shop/order", b);
    await clientOrderAct(w.h, CLIENT, b.order, "cancel");
    expect((await w.call(`shop/order/${b.order}`)).text)
      .toContain("The shop cancelled this order");
    expect((await w.mail()).some((m) => m.to === "b@example.ae"
      && m.en.includes("cancelled"))).toBe(true);
  });

  it("names the product, and tells the owner to call", async () => {
    const w = await world();
    await account(w);
    await w.call("shop/order", buyer());
    const [start] = await w.slots();
    await w.call("book", { start: start!, name: "P", contact: "0501112222" });
    const owner = (await w.mail()).filter((m) => m.to === "owner@example.ae");
    expect(owner.map((m) => m.en).join()).toContain("1 x Date cake");
    expect(owner.map((m) => m.en).join()).toContain("Call them");
  });

  it("sends a third move its own mail", async () => {
    const w = await world();
    const s = await w.slots();
    await w.call("book", { start: s[0]!, ...who });
    const token = (await w.lists()).bookings[0]!.token;
    for (const to of [s[1]!, s[0]!, s[1]!]) {
      await w.call(`booking/${token}/change`, { start: to });
    }
    expect((await w.mail()).filter((m) => m.to === who.contact
      && m.subject.includes("moved"))).toHaveLength(3);
  });
});

describe("the shop and the page", () => {
  it("counts anew on each save", async () => {
    const w = await world({}, { stock: 2 });
    const b = buyer({ qty_cake: "2" });
    await w.call("shop/order", b);
    await clientOrderAct(w.h, CLIENT, b.order, "delivered");
    await saveSettings(w.h, CLIENT, settings({ stock: 2 }));
    expect((await w.call("shop")).text).toContain('max="2"');
  });

  it("allows free delivery and refuses a shop with no fee", async () => {
    const w = await world({}, { fee: 0 });
    expect((await w.call("shop/order", buyer())).status).toBe(200);
    const none = settings();
    none.shop.delivery = {} as never;
    expect(await saveSettings(w.h, CLIENT, none)).toMatchObject(
      { ok: false, field: "shop.delivery" });
  });

  it("offers times in hours that run past midnight", async () => {
    const w = await world({}, { hours: { "1": [{ from: "22:00",
      to: "02:00" }] } });
    expect((await w.slots()).length).toBeGreaterThanOrEqual(4);
  });

  it("opens nothing without the app's address", async () => {
    const w = await world({}, {}, "");
    expect((await w.call("book")).status).toBe(404);
    expect((await w.call("shop")).status).toBe(404);
  });

  it("refuses one order number with another address", async () => {
    const w = await world();
    const b = buyer();
    await w.call("shop/order", b);
    expect((await w.call("shop/order",
      { ...b, address: "Another street 9" })).status).toBe(409);
  });

  it("says nothing of paying on a cancelled booking", async () => {
    const w = await world();
    const [start] = await w.slots();
    await w.call("book", { start: start!, ...who });
    const b = (await w.lists()).bookings[0]!;
    await cancelBooking(w.h, CLIENT, b.id);
    const page = await w.call(`booking/${b.token}/cancel`);
    expect(page.text).not.toContain("You pay on arrival");
  });

  it("does not move a booking that has passed", async () => {
    const w = await world();
    const s = await w.slots();
    await w.call("book", { start: s[0]!, ...who });
    const b = (await w.lists()).bookings[0]!;
    w.now.add(30 * HOUR);
    const r = await w.call(`booking/${b.token}/change`, { start: s[5]! });
    expect(r.status).toBe(409);
  });

  it("says whether prices include VAT", async () => {
    const w = await world();
    expect((await w.call("shop")).text).toContain("Prices include VAT");
  });
});

describe("paying online, on the stand-in door", () => {
  const bank = () => {
    const b = recordedDoor("acct-client");
    return { b, deps: { doorFor: () => b } };
  };
  it("keeps the pay link on reload and mails the paid order", async () => {
    const { b, deps } = bank();
    const w = await world(deps, { account: "acct-client" });
    const o = buyer();
    await w.call("shop/order", o);
    expect((await w.call(`shop/order/${o.order}`)).text)
      .toContain("https://pay.recorded.invalid/rec_1");
    b.settle("rec_1", "paid");
    await w.sweep();
    await w.sweep();
    expect((await w.mail()).filter((m) => m.en.includes("is paid")))
      .toHaveLength(1);
  });

  it("tells the team when a late refund fails", async () => {
    const { b, deps } = bank();
    b.refund = async () => false;
    process.env.MARKETING_OPERATIONS_EMAIL = "team@example.ae";
    const w = await world(deps, { account: "acct-client" });
    await w.call("shop/order", buyer());
    w.now.add(31 * 60_000);
    await w.sweep();
    b.settle("rec_1", "paid");
    await w.sweep();
    await w.sweep();
    delete process.env.MARKETING_OPERATIONS_EMAIL;
    expect((await w.mail()).filter((m) => m.to === "team@example.ae"))
      .toHaveLength(1);
  });
});

describe("a delivered site", () => {
  it("links to the client's own pages from what they saved", async () => {
    const w = await world();
    const page = { path: "index.html", bytes: new TextEncoder()
      .encode('<html lang="en"><body><h1>Hi</h1></body></html>') };
    const [out] = await linkCommerce(w.h, CLIENT, [page]);
    const html = new TextDecoder().decode(out!.bytes);
    expect(html).toContain(`/site/${CLIENT}/book?lang=en`);
    expect(html).toContain(`/site/${CLIENT}/shop?lang=en`);
    const site = await siteCommerce(w.h, CLIENT);
    expect(site.booking!.slots.length).toBeGreaterThan(0);
    expect(site.shop!.products[0]!.id).toBe("cake");
  });
});
