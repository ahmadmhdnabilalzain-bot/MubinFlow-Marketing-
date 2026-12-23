// A client's shop paid through their own Stripe account, on the host's
// own code and database, with a local stand-in for Stripe. Each check
// has its planted fault: a forged or altered event, another client's
// account, a repeated call, a restart, an account that does not answer.
import { describe, expect, it } from "vitest";
import {
  commerceDoor, commerceSweep, connectShop, disconnectShop, ordersOf,
  readLink, readSettings, refundOrder,
} from "../src";
import { buyer, CLIENT, settings, world } from "./commerce-kit";
import { host } from "./kit";
import { stripeStandin, type Standin } from "./stripe-standin";

const KEY = "rk_test_clientkey0001";

async function shop(origin = "https://app.example.ae") {
  let stripe!: Standin;
  const deps = { http: (r: Parameters<Standin["http"]>[0]) => stripe.http(r) };
  const w = await world(deps, {}, origin);
  stripe = stripeStandin(w.h.time.ms);
  stripe.key(KEY, "acct-bakery");
  const link = () => connectShop(w.h, CLIENT, KEY, stripe.http);
  const order = async (over: Record<string, string> = {}) => {
    const b = buyer(over);
    const r = await w.call("shop/order", b);
    const saved = (await ordersOf(w.h, CLIENT).get(b.order))!;
    return { ...r, id: b.order, saved };
  };
  const send = async (e: ReturnType<Standin["event"]>, on = w.h) => {
    const r = await commerceDoor(on, deps)(new Request(e.url, {
      method: "POST", body: e.body,
      headers: { "stripe-signature": e.signature } }), CLIENT,
    ["shop", "stripe"], { ip: "54.1.1.1" });
    return r.status;
  };
  const stateOf = async (id: string) =>
    (await ordersOf(w.h, CLIENT).get(id))!.state;
  const mails = async (subject: string) => (await w.mail())
    .filter((m) => String(m.subject).includes(subject)).length;
  return { ...w, stripe, deps, link, order, send, stateOf, mails };
}

/** A linked shop with one order paid and its event taken. */
async function paid() {
  const s = await shop();
  expect(await s.link()).toEqual({ ok: true });
  const o = await s.order();
  s.stripe.pay(o.saved.payRef!);
  expect(await s.send(s.stripe.event(o.saved.payRef!))).toBe(200);
  return { ...s, o };
}

describe("linking the client's account", () => {
  it("is pay on delivery, and says so, until it is linked", async () => {
    const s = await shop();
    expect((await s.call("shop")).text).toContain("You pay on delivery");
    const o = await s.order();
    expect(o.saved.payment).toBe("on-delivery");
    expect(s.stripe.calls).toEqual([]);
  });

  it("registers our address and seals both secrets", async () => {
    const s = await shop();
    expect(await s.link()).toEqual({ ok: true });
    const [hook] = [...s.stripe.hooks.values()];
    expect(hook!.url).toBe(
      `https://app.example.ae/marketing/site/${CLIENT}/shop/stripe`);
    expect(hook!.events).toContain("checkout.session.completed");
    const link = (await readLink(s.h, CLIENT))!;
    expect((await readSettings(s.h, CLIENT))!.shop!.account)
      .toBe(link.account);
    const held = JSON.stringify((await s.h.db.query(
      "select * from host_secrets")).rows) + JSON.stringify((await s.h.db
      .query("select value from host_kv")).rows);
    expect(held).not.toContain(KEY);
    expect(held).not.toContain(hook!.secret);
    expect((await s.call("shop")).text).not.toContain("You pay on delivery");
  });

  it("refuses a key that cannot do the work", async () => {
    const s = await shop();
    const as = (key: string) => connectShop(s.h, CLIENT, key, s.stripe.http);
    expect(await as("pk_live_publishable01"))
      .toEqual({ ok: false, code: "bad-key" });
    expect(await as("rk_test_unknownkey01"))
      .toEqual({ ok: false, code: "bad-key" });
    s.stripe.key("rk_test_norights0001", "acct-x", false);
    expect(await as("rk_test_norights0001"))
      .toEqual({ ok: false, code: "no-right" });
    s.stripe.state.down = true;
    expect(await as(KEY)).toEqual({ ok: false, code: "provider" });
    expect(await readLink(s.h, CLIENT)).toBeUndefined();
    expect(s.stripe.hooks.size).toBe(0);
  });

  it("refuses a test key in production and a site without https",
    async () => {
      const s = await shop();
      const was = process.env.NODE_ENV;
      process.env.NODE_ENV = "production";
      try {
        expect(await s.link()).toEqual({ ok: false, code: "test-key" });
      } finally { process.env.NODE_ENV = was; }
      const plain = await shop("http://localhost:3000");
      expect(await plain.link()).toEqual({ ok: false, code: "no-origin" });
    });

  it("links once when asked twice at once", async () => {
    const s = await shop();
    const both = await Promise.all([s.link(), s.link()]);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    expect(s.stripe.hooks.size).toBe(1);
    expect([...s.stripe.hooks.keys()][0])
      .toBe((await readLink(s.h, CLIENT))!.account);
  });

  it("opens nothing for an account typed into the settings", async () => {
    const s = await shop();
    const door = (await import("../src/commerce-pay")).linkedDoor;
    expect(await s.link()).toEqual({ ok: true });
    expect(await door(s.h, CLIENT, "acct-typed", s.stripe.http))
      .toBeUndefined();
    expect(await door(s.h, "other-client",
      (await readLink(s.h, CLIENT))!.account, s.stripe.http))
      .toBeUndefined();
    const typed = await world(s.deps, { account: "acct-typed" });
    await typed.call("shop/order", buyer());
    expect((await typed.lists()).orders[0]!.payment).toBe("on-delivery");
  });
});

describe("an order paid into the client's account", () => {
  it("opens their payment page for the whole total", async () => {
    const s = await shop();
    await s.link();
    const o = await s.order();
    const session = s.stripe.sessions.get(o.saved.payRef!)!;
    expect(session).toMatchObject({ account: "acct-bakery", amount: 6500,
      metadata: { client: CLIENT, order: o.id } });
    expect(o.text).toContain(session.url);
    const mail = (await s.mail()).find((m) => m.to === "b@example.ae");
    expect(mail.en).toContain("to be paid online");
    // the same form sent again opens no second page
    await s.call("shop/order", buyer({ order: o.id }));
    expect(s.stripe.sessions.size).toBe(1);
  });

  it("charges once and mails once however often it is told", async () => {
    const s = await paid();
    const ref = s.o.saved.payRef!;
    expect(await s.stateOf(s.o.id)).toBe("paid");
    const sent = await s.mails("is paid");
    expect(sent).toBeGreaterThan(0);
    const again = await host(s.h.db, { now: s.now },
      { app: { origin: "https://app.example.ae" } });
    await Promise.all([s.send(s.stripe.event(ref)),
      s.send(s.stripe.event(ref), again), commerceSweep(again, s.deps)]);
    await commerceSweep(s.h, s.deps);
    expect(await s.mails("is paid")).toBe(sent);
    expect(s.stripe.sessions.size).toBe(1);
  });

  it("takes no forged, altered or old event", async () => {
    const s = await shop();
    await s.link();
    const o = await s.order();
    const ref = o.saved.payRef!;
    s.stripe.pay(ref);
    const good = s.stripe.event(ref);
    expect(await s.send(s.stripe.event(ref, undefined, "whsec_wrong")))
      .toBe(400);
    expect(await s.send({ ...good, body: good.body.replace("6500", "1") }))
      .toBe(400);
    s.now.add(10 * 60_000);
    expect(await s.send(good)).toBe(400);
    expect(await s.stateOf(o.id)).toBe("awaiting-payment");
  });

  it("believes Stripe, not the event: unpaid stays unpaid", async () => {
    const s = await shop();
    await s.link();
    const o = await s.order();
    expect(await s.send(s.stripe.event(o.saved.payRef!))).toBe(200);
    expect(await s.stateOf(o.id)).toBe("awaiting-payment");
    s.stripe.pay(o.saved.payRef!);
    s.stripe.state.down = true;
    expect(await s.send(s.stripe.event(o.saved.payRef!))).toBe(503);
    s.stripe.state.down = false;
    expect(await s.send(s.stripe.event(o.saved.payRef!))).toBe(200);
    expect(await s.stateOf(o.id)).toBe("paid");
  });

  it("shows the buyer who returns what Stripe says", async () => {
    const s = await shop();
    await s.link();
    const o = await s.order();
    s.stripe.pay(o.saved.payRef!);
    const r = await commerceDoor(s.h, s.deps)(new Request(
      `http://x/site/${CLIENT}/shop/order/${o.id}?back=1`), CLIENT,
    ["shop", "order", o.id], { ip: "1.1.1.1" });
    expect(await r.text()).toContain("Your payment is received");
    expect(await s.stateOf(o.id)).toBe("paid");
  });

  it("returns money that came after the order expired", async () => {
    const s = await shop();
    await s.link();
    const o = await s.order();
    s.now.add(30 * 60_000);
    await commerceSweep(s.h, s.deps);
    expect(await s.stateOf(o.id)).toBe("cancelled");
    s.stripe.pay(o.saved.payRef!);
    await s.send(s.stripe.event(o.saved.payRef!));
    await s.send(s.stripe.event(o.saved.payRef!));
    expect(await s.stateOf(o.id)).toBe("refunded");
    expect(s.stripe.sessions.get(o.saved.payRef!)!.refunded).toBe(6500);
    expect((await s.call(`shop/order/${o.id}`)).text)
      .toContain("had expired");
  });
});

describe("a refund from the order", () => {
  it("returns the total once, after a restart and asked twice",
    async () => {
      const s = await paid();
      const later = await host(s.h.db, { now: s.now },
        { app: { origin: "https://app.example.ae" } });
      const both = await Promise.all([s.h, later].map((h) =>
        refundOrder(h, CLIENT, s.o.id, s.deps)));
      expect(both.some((r) => r.ok)).toBe(true);
      await refundOrder(later, CLIENT, s.o.id, s.deps);
      expect(await s.stateOf(s.o.id)).toBe("refunded");
      expect(s.stripe.sessions.get(s.o.saved.payRef!)!.refunded).toBe(6500);
      await commerceSweep(later, s.deps);
      expect((await s.mail()).filter((m) => m.to === "b@example.ae"
        && String(m.subject).includes("refunded"))).toHaveLength(1);
      expect((await s.call(`shop/order/${s.o.id}`)).text)
        .toContain("has been returned");
    });

  it("leaves the order paid when Stripe will not refund", async () => {
    const s = await paid();
    s.stripe.state.refuseRefunds = true;
    expect(await refundOrder(s.h, CLIENT, s.o.id, s.deps))
      .toMatchObject({ ok: false });
    expect(await s.stateOf(s.o.id)).toBe("paid");
    expect(await s.mails("refunded")).toBe(0);
    s.stripe.state.down = true;
    expect(await refundOrder(s.h, CLIENT, s.o.id, s.deps))
      .toMatchObject({ ok: false });
    expect(await s.stateOf(s.o.id)).toBe("paid");
  });

  it("is not offered for cash or an unpaid order", async () => {
    const s = await shop();
    const cash = await s.order();
    await s.link();
    const open = await s.order();
    for (const id of [cash.id, open.id, "nothing"]) {
      expect(await refundOrder(s.h, CLIENT, id, s.deps))
        .toMatchObject({ ok: false, code: "not-refundable" });
    }
  });
});

describe("an account that does not answer", () => {
  it("loses no order: paid on delivery, the client told once", async () => {
    const s = await shop();
    await s.link();
    s.stripe.state.down = true;
    const one = await s.order();
    await s.order();
    expect(one.saved.payment).toBe("on-delivery");
    expect(one.text).toContain("You pay on delivery");
    expect((await readLink(s.h, CLIENT))!.downAt).toBeDefined();
    s.stripe.state.down = false;
    const fine = await s.order({ phone: "+971551234567",
      email: "c@example.ae" });
    expect(fine.saved.payRef).toBeDefined();
    expect((await readLink(s.h, CLIENT))!.downAt).toBeUndefined();
  });
});

describe("unlinking", () => {
  it("waits for open payments, then forgets the key", async () => {
    const s = await shop();
    await s.link();
    const o = await s.order();
    const off = () => disconnectShop(s.h, CLIENT, s.stripe.http);
    expect(await off()).toEqual({ ok: false, code: "open-orders" });
    s.stripe.pay(o.saved.payRef!);
    await commerceSweep(s.h, s.deps);
    expect(await off()).toEqual({ ok: true });
    expect(s.stripe.hooks.size).toBe(0);
    expect((await s.h.db.query("select * from host_secrets")).rows)
      .toEqual([]);
    expect((await s.order()).saved.payment).toBe("on-delivery");
  });
});

it("uses the settings the client saved, not a stand-in account", () => {
  expect(settings().shop).not.toHaveProperty("account");
});
