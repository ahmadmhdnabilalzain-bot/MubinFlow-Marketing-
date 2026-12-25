import { describe, expect, it, vi } from "vitest";
import { marketingBilling } from "../../../src/marketing";
import { rig, uid } from "./kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const HASH = "c".repeat(64);
const scope = { markName: "Demo", languages: ["en", "ar"],
  usageList: ["card", "sign"], colours: ["#112233"] };
const sheet = { workMicros: 10_000_000, roundMicros: 2_000_000,
  sheetDate: "2026-12-11",
  lines: [{ label: "logo routes", count: 2 }] };

async function setup() {
  const r = await rig();
  const billing = marketingBilling(r.ports, r.host.capabilities.billing,
    r.settings, { dryOrders: true, serviceTerms: () => ({ version: "svc-1",
      wordingHash: HASH }) });
  const est = (over: object = {}, session = r.owner) =>
    billing.orderEstimate({ session, client: r.client, id: uid(10),
      route: "logo", inquiry: "brief-1", scope, sheet, ...over });
  const pay = async (over: object = {}, session = r.owner) =>
    billing.orderService({ session, client: r.client, id: uid(10),
      cardRef: await r.card(), expectedPrice: "1500.00",
      termsAccepted: true, termsHash: HASH, ...over });
  const order = async () => ((await r.host.ports.store.get(r.client,
    "service-order", uid(10))) as any).record;
  return { r, billing, est, pay, order };
}

describe("service order: estimate", () => {
  it("is the owner's fixed price of the route, never cost x n (4ml)",
    async () => {
      const { est } = await setup();
      const a: any = await est();
      expect(a).toMatchObject({ ok: true, already: false });
      expect(a.order.estimate).toMatchObject({ roundsSold: 2,
        price: "1500.00" });
      expect(a.order.estimate).not.toHaveProperty("roundsPrice");
      expect(a.order.state).toBe("estimated");
      const dear: any = await est({ id: uid(12), route: "website",
        scope: { ...scope, pageCount: 5 },
        sheet: { ...sheet, workMicros: 400_000_000 } });
      expect(dear.order.estimate.price).toBe("2000.00");
    });
  it("a route with no fixed price is refused: no price (4ml)",
    async () => {
      const { est, r } = await setup();
      const a: any = await est({ route: "profile", scope: { sector: "x",
        pageCount: 4, languages: ["en"], kitItems: ["card"] } });
      expect(a).toMatchObject({ ok: false, code: "no-price" });
      expect(a.message).toContain("no price: the owner sets it");
      expect(((await r.host.ports.store.list(r.client, "service-order")) as
        any).records).toHaveLength(0);
    });
  it("a thin inquiry gets questions, nothing is stored", async () => {
    const { est, r } = await setup();
    const a: any = await est({ scope: { markName: "Demo" } });
    expect(a).toMatchObject({ ok: false, code: "inquiry-thin" });
    expect(a.message).toContain("usageList");
    expect(((await r.host.ports.store.list(r.client, "service-order")) as
      any).records).toHaveLength(0);
  });
  it("asked twice, the first price stands", async () => {
    const { est } = await setup();
    const a: any = await est();
    const b: any = await est({ sheet: { ...sheet, workMicros: 99_000_000 } });
    expect(b).toMatchObject({ ok: true, already: true });
    expect(b.order.estimate.price).toBe(a.order.estimate.price);
  });
});

describe("service order: no revision line (4gg)", () => {
  it("the price carries no revision cost and no line is added",
    async () => {
      const { est } = await setup();
      const a: any = await est({ id: uid(11), sheet:
        { ...sheet, roundsMicros: 0 } });
      const b: any = await est({ id: uid(12), sheet:
        { ...sheet, roundsMicros: 90_000_000 } });
      expect(b.order.estimate.price).toBe(a.order.estimate.price);
      expect(b.order.estimate.lines).toEqual(sheet.lines);
      expect(JSON.stringify(a.order.estimate.lines)).not.toMatch(
        /revis/i);
    });
});

describe("service order: its job", () => {
  it("the estimate opens the job; pay and a retry keep it", async () => {
    const { est, pay, order, r } = await setup();
    const st = r.host.ports.store;
    await st.create("operator-own", "client-number", { client:
      "operator-own", n: 7, owner: r.client, at: "2026-12-16T09:00:00Z" });
    await st.create(r.client, "client-file", { client: r.client,
      number: "C-0007", strict: false, createdAt: "2026-12-16T09:00:00Z" });
    const a: any = await est();
    expect(a.order).toMatchObject({ jobNumber: "C-0007-J001",
      title: "Logo" });
    expect(await est()).toMatchObject({ already: true });
    const price = a.order.estimate.price;
    await pay({ expectedPrice: price });
    await pay({ expectedPrice: price });
    expect(await order()).toMatchObject({ state: "paid",
      jobNumber: "C-0007-J001" });
    const jobs: any = await st.list(r.client, "job");
    expect(jobs.records).toHaveLength(1);
  });
});

describe("service order: pay in full first", () => {
  it("takes the estimate once, with one invoice, order paid", async () => {
    const { est, pay, order, r } = await setup();
    const e: any = await est();
    const a: any = await pay({ expectedPrice: e.order.estimate.price });
    expect(a).toMatchObject({ ok: true, already: false });
    expect(a.charge).toMatchObject({ state: "succeeded",
      amount: e.order.estimate.price,
      for: { kind: "service", order: uid(10) } });
    expect((await order())).toMatchObject({ state: "paid",
      charge: a.charge.id, terms: { version: "svc-1" } });
    expect(r.host.test.payments.effects()).toBe(1);
    const b: any = await pay({ expectedPrice: e.order.estimate.price });
    expect(b).toMatchObject({ ok: true, already: true });
    expect(r.host.test.payments.effects()).toBe(1);
    const all: any = await r.host.ports.store.list(r.client, "charge");
    expect(all.records.map((x: any) => x.record.invoice?.gross))
      .toEqual([e.order.estimate.price]);
  });
  it("no estimate: nothing is charged", async () => {
    const { pay, r } = await setup();
    expect(await pay()).toMatchObject({ ok: false, code: "no-estimate" });
    expect(r.host.test.payments.effects()).toBe(0);
  });
  it("the price shown must be the estimate", async () => {
    const { est, pay, r } = await setup();
    await est();
    expect(await pay({ expectedPrice: "1.00" })).toMatchObject(
      { ok: false, code: "estimate-changed" });
    expect(r.host.test.payments.effects()).toBe(0);
  });
  it("terms are accepted and are the wording held, before payment",
    async () => {
      const { est, pay, r } = await setup();
      const e: any = await est();
      const price = e.order.estimate.price;
      expect(await pay({ expectedPrice: price, termsAccepted: false }))
        .toMatchObject({ ok: false, code: "terms-not-accepted" });
      expect(await pay({ expectedPrice: price, termsHash: "d".repeat(64) }))
        .toMatchObject({ ok: false, code: "terms-changed" });
      expect(r.host.test.payments.effects()).toBe(0);
    });
  it("only the client owner pays", async () => {
    const { est, pay, r } = await setup();
    const e: any = await est();
    for (const who of [r.member, r.operator]) {
      expect(await pay({ expectedPrice: e.order.estimate.price }, who))
        .toMatchObject({ ok: false, code: "wrong-role" });
    }
    expect(r.host.test.payments.effects()).toBe(0);
  });
  it("a declined card leaves the order unpaid; a retry pays",
    async () => {
      const { est, pay, order, r } = await setup();
      const e: any = await est();
      const price = e.order.estimate.price;
      r.host.test.payments.script(["fail"]);
      expect(await pay({ expectedPrice: price })).toMatchObject(
        { ok: false, code: "declined" });
      expect((await order()).state).toBe("estimated");
      expect(await pay({ expectedPrice: price })).toMatchObject(
        { ok: true, already: false });
      expect((await order()).state).toBe("paid");
    });
  it("no terms set by the operator: refused, nothing charged",
    async () => {
      const r = await rig();
      const b = marketingBilling(r.ports, r.host.capabilities.billing,
        r.settings, { dryOrders: true });
      await b.orderEstimate({ session: r.owner, client: r.client,
        id: uid(10), route: "logo", inquiry: "x", scope, sheet });
      expect(await b.orderService({ session: r.owner, client: r.client,
        id: uid(10), cardRef: await r.card(), expectedPrice: "1500.00",
        termsAccepted: true, termsHash: HASH })).toMatchObject(
        { ok: false, code: "no-terms" });
      expect(r.host.test.payments.effects()).toBe(0);
    });
});

describe("service order: moves, new orders, revision, refund", () => {
  async function paidOrder() {
    const s = await setup();
    const e: any = await s.est();
    await s.pay({ expectedPrice: e.order.estimate.price });
    return s;
  }
  const move = (s: any, to: string, who = s.r.operator) =>
    s.billing.orderMove({ session: who, client: s.r.client,
      order: uid(10), to });
  it("work moves only after payment, in order", async () => {
    const s = await setup();
    await s.est();
    expect(await move(s, "working")).toMatchObject(
      { ok: false, code: "order-not-open" });
    const p = await paidOrder();
    expect(await move(p, "delivered")).toMatchObject({ ok: false });
    expect(await move(p, "working")).toMatchObject({ ok: true });
    expect(await move(p, "delivered")).toMatchObject({ ok: true });
  });
  it("an unconfirmed talk refuses delivery", async () => {
    const p = await paidOrder();
    expect(await move(p, "working")).toMatchObject({ ok: true });
    const at = "2026-12-25T10:00:00Z";
    await p.r.host.ports.store.create(p.r.client, "consult", { id: "k1",
      client: p.r.client, channel: "consult", asker: "copywriter",
      to: "web-developer", askerTask: "t1", consultTask: "t2", n: 1,
      question: "Which?", state: "open", askedAt: at,
      turns: [{ by: "copywriter", kind: "ask", text: "Which?", at }] });
    const no: any = await move(p, "delivered");
    expect(no).toMatchObject({ ok: false });
    expect(no.message).toContain("k1");
  });
  it("a new order is a second charge by the same path", async () => {
    const s = await paidOrder();
    const q: any = await s.billing.orderQuoteChange({
      session: s.r.operator, client: s.r.client, order: uid(10),
      id: uid(11), reason: "Add a second language set",
      workMicros: 4_000_000, priceFils: 25_000 });
    expect(q).toMatchObject({ ok: true });
    expect(q.change.price).toBe("250.00");
    const a: any = await s.billing.orderChange({ session: s.r.owner,
      client: s.r.client, order: uid(10), id: uid(11),
      cardRef: await s.r.card(), expectedPrice: q.change.price });
    expect(a).toMatchObject({ ok: true, already: false });
    expect(a.charge.for).toMatchObject({ kind: "service",
      order: uid(10), change: uid(11) });
    expect(s.r.host.test.payments.effects()).toBe(2);
    expect((await s.order()).changes[0].charge).toBe(a.charge.id);
    expect((await s.order()).state).toBe("paid");
  });
  it("a new order has no price unless the operator gives one (4ml)",
    async () => {
      const s = await paidOrder();
      const ask = (over: object, session = s.r.operator) =>
        s.billing.orderQuoteChange({ session, client: s.r.client,
          order: uid(10), id: uid(11), reason: "More",
          workMicros: 4_000_000, ...over });
      for (const over of [{}, { priceFils: 0 }]) {
        const a: any = await ask(over);
        expect(a).toMatchObject({ ok: false, code: "no-price" });
        expect(a.message).toContain("no price: the owner sets it");
      }
      expect(await ask({ priceFils: 25_000 }, s.r.owner))
        .toMatchObject({ ok: false });
      expect((await s.order()).changes).toHaveLength(0);
    });
  it("a new order before the order is paid is refused", async () => {
    const s = await setup();
    await s.est();
    await s.billing.orderQuoteChange({ session: s.r.operator,
      client: s.r.client, order: uid(10), id: uid(11), reason: "More",
      workMicros: 1_000_000, priceFils: 1_000 });
    expect(await s.billing.orderChange({ session: s.r.owner,
      client: s.r.client, order: uid(10), id: uid(11),
      cardRef: await s.r.card(), expectedPrice: "10.00" }))
      .toMatchObject({ ok: false, code: "order-not-open" });
    expect(s.r.host.test.payments.effects()).toBe(0);
  });
  it("two rounds: vague asks again, clear starts, a third is refused",
    async () => {
      const s = await paidOrder();
      await move(s, "working"); await move(s, "delivered");
      const rev = (points: any[]) => s.billing.orderRevision({
        session: s.r.owner, client: s.r.client, order: uid(10),
        delivered: ["logo-primary"], points });
      expect(await rev([{ target: "logo-primary",
        change: "make it better" }])).toMatchObject(
        { ok: true, verdict: "clarify" });
      expect((await s.order()).roundsUsed).toBe(0);
      const ok = [{ target: "logo-primary",
        change: "enlarge the arabic letters by ten percent" }];
      expect(await rev(ok)).toMatchObject({ ok: true, verdict: "start" });
      expect((await s.order()).roundsUsed).toBe(1);
      expect(await rev(ok)).toMatchObject({ ok: true, verdict: "start" });
      expect((await s.order()).roundsUsed).toBe(2);
      expect(await rev(ok)).toMatchObject({ ok: true,
        verdict: "no-round" });
    });
  it("a paid order has no refund and no credit (LEDGER 4no, 4ea)",
    async () => {
      const s = await paidOrder();
      expect((s.billing as any).refund).toBeUndefined();
      expect(["paid", "working", "delivered", "closed"])
        .toContain((await s.order()).state);
    });
  const send = (r: any, ev: any) => {
    const { type, ...rest } = ev;
    const payload = JSON.stringify({ ...rest, kind: type,
      at: "2026-12-11T09:00:00Z" });
    return r.billing.event({ payload,
      signature: r.host.test.payments.signEvent(payload) });
  };
  async function pendingOrder() {
    const s = await setup();
    const e: any = await s.est();
    s.r.say.charge = { state: "pending" };
    const a: any = await s.pay({ expectedPrice: e.order.estimate.price });
    expect(a).toMatchObject({ ok: false, code: "charge-pending" });
    const c: any = ((await s.r.host.ports.store.list(s.r.client,
      "charge")) as any).records[0].record;
    return { s, c };
  }
  it("a pending charge links but the order is not paid", async () => {
    const { s } = await pendingOrder();
    const o = await s.order();
    expect(o.state).toBe("estimated");
    expect(o.charge).toBeTruthy();
    expect(await move(s, "working")).toMatchObject({ ok: false });
  });
  it("a verified call-back that succeeds marks the order paid",
    async () => {
      const { s, c } = await pendingOrder();
      const e: any = await send(s.r, { id: "ev9", type: "charge.succeeded",
        providerRef: c.providerRef });
      expect(e).toMatchObject({ ok: true, applied: true });
      expect((await s.order()).state).toBe("paid");
      expect(await move(s, "working")).toMatchObject({ ok: true });
    });
  it("a failed call-back leaves it unpaid and unlinked", async () => {
    const { s, c } = await pendingOrder();
    await send(s.r, { id: "ev8", type: "charge.failed",
      providerRef: c.providerRef });
    const o = await s.order();
    expect(o.state).toBe("estimated");
    expect(o.charge).toBeUndefined();
  });
});
