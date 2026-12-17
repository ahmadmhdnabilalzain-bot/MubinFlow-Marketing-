// LEDGER 4nq: a UGC request holds the client's payment, takes it when
// a creator accepts, lets it go when none does by the deadline. Never
// a refund (4no). Each state, and a provider that cannot hold.
import { describe, expect, it } from "vitest";
import { rig, uid } from "./kit";

const ID = uid(40);
async function posted(over: object = {}, more: object = {}) {
  const r = await rig(more);
  const post = async (o: object = {}) => r.billing.ugcPost({
    session: r.owner, client: r.client, id: ID, cardRef: await r.card(),
    criteria: "Café reel, Arabic voice, shot in Dubai Marina",
    amount: "300.00", deadlineDays: 3, ...over, ...o });
  const first: any = await post();
  const store = r.host.ports.store;
  const rec = async () => ((await store.get(r.client, "ugc-request", ID)) as
    any).record;
  const prov = async () => ((await r.host.ports.payments.readCharge(
    r.client, (await rec()).hold.providerRef)) as any).charge;
  const accept = (creator: string, session = r.operator) =>
    r.billing.ugcAccept({ session, client: r.client, request: ID, creator });
  const sweep = () => r.billing.ugcSweep({ client: r.client, request: ID });
  const quiet = () => r.billing.ugcQuiet({ client: r.client, request: ID });
  const at = (iso: string) => r.host.test.clock.set(iso);
  return { r, post, first, rec, prov, accept, sweep, quiet, at,
    pay: r.host.test.payments };
}

describe("posting a request holds the payment", () => {
  it("authorises the sum and takes nothing", async () => {
    const x = await posted();
    expect(x.first).toMatchObject({ ok: true, already: false,
      request: { state: "open", amount: "300.00" } });
    expect(await x.prov()).toMatchObject({ state: "authorised" });
    expect(x.pay.effects()).toBe(0);
  });
  it("is the same request when posted twice", async () => {
    const x = await posted();
    expect(await x.post()).toMatchObject({ ok: true, already: true });
  });
  it("is the client owner's alone", async () => {
    const x = await posted();
    for (const session of [x.r.member, x.r.operator, "none"]) {
      expect(await x.r.billing.ugcPost({ session, client: x.r.client,
        id: uid(41), cardRef: await x.r.card(), criteria: "A reel",
        amount: "300.00", deadlineDays: 3 })).toMatchObject({ ok: false });
    }
  });
  it("is refused on a provider that cannot hold, nothing charged",
    async () => {
      const r = await rig();
      r.host.test.payments.holdSupport(null);
      const a = await r.billing.ugcPost({ session: r.owner,
        client: r.client, id: ID, cardRef: await r.card(), criteria: "A reel",
        amount: "300.00", deadlineDays: 3 });
      expect(a).toMatchObject({ ok: false, code: "no-hold" });
      expect(r.host.test.payments.effects()).toBe(0);
      expect(((await r.host.ports.store.list(r.client, "ugc-request")) as
        any).records).toHaveLength(0);
    });
  it("is refused when the deadline outlasts the hold", async () => {
    const r = await rig();
    r.host.test.payments.holdSupport(5);
    const base = { session: r.owner, client: r.client, id: ID,
      cardRef: await r.card(), criteria: "A reel", amount: "300.00" };
    expect(await r.billing.ugcPost({ ...base, deadlineDays: 5 }))
      .toMatchObject({ ok: false, code: "too-long" });
    expect(await r.billing.ugcPost({ ...base, deadlineDays: 4 }))
      .toMatchObject({ ok: true });
  });
  it("a card number in the criteria is refused", async () => {
    const x = await posted({ id: uid(42) }, {});
    expect(await x.post({ id: uid(43), criteria: "pay 4111 1111 1111 1111" }))
      .toMatchObject({ ok: false, code: "card-number-refused" });
  });
});

describe("a creator accepts: the held payment is taken", () => {
  it("takes it once, for the first creator", async () => {
    const x = await posted();
    const a: any = await x.accept("creator-noor");
    expect(a).toMatchObject({ ok: true, request: { state: "accepted",
      creator: "creator-noor", hold: { state: "captured" } } });
    expect(await x.prov()).toMatchObject({ state: "succeeded" });
    expect(x.pay.effects()).toBe(1);
    expect(await x.accept("creator-sara")).toMatchObject(
      { ok: false, code: "already-taken" });
    expect(x.pay.effects()).toBe(1);
  });
  it("is the operator's to record", async () => {
    const x = await posted();
    expect(await x.accept("creator-noor", x.r.owner))
      .toMatchObject({ ok: false });
    expect(x.pay.effects()).toBe(0);
  });
  it("leaves the request open when the capture fails", async () => {
    const x = await posted();
    const real = x.r.host.ports.payments.captureHold;
    x.r.ports.payments = { ...x.r.ports.payments,
      captureHold: async () => ({ ok: false, code: "timeout",
        message: "no answer" }) } as never;
    expect(await x.accept("creator-noor")).toMatchObject(
      { ok: false, code: "timeout" });
    expect((await x.rec()).state).toBe("open");
    expect(real).toBeTypeOf("function");
  });
});

describe("no creator by the deadline: the hold is let go", () => {
  it("waits until the deadline, then releases; nothing was debited",
    async () => {
      const x = await posted();
      x.at("2026-12-09T09:00:00.000Z");
      expect(await x.sweep()).toMatchObject({ ok: true, did: "waited" });
      x.at("2026-12-30T09:00:00.000Z");
      const s: any = await x.sweep();
      expect(s).toMatchObject({ ok: true, did: "released",
        request: { state: "lapsed", hold: { state: "released" } } });
      expect(await x.prov()).toMatchObject({ state: "released" });
      expect(x.pay.effects()).toBe(0);
    });
  it("tells the client they were not charged, never of a refund",
    async () => {
      const x = await posted();
      x.at("2026-12-30T09:00:00.000Z");
      await x.sweep();
      const n: any = await x.r.host.ports.notify.list(x.r.client,
        { kind: "user", userId: "u-owner-1", role: "client-owner" });
      expect(n.items.map((i: any) => i.refersTo[0]))
        .toContain("ugc-hold-released");
      expect(JSON.stringify(n.items)).not.toMatch(/refund/i);
    });
  it("a lapsed request cannot be accepted", async () => {
    const x = await posted();
    x.at("2026-12-30T09:00:00.000Z");
    await x.sweep();
    expect(await x.accept("creator-noor")).toMatchObject(
      { ok: false, code: "not-open" });
  });
});

describe("a creator who accepts and goes quiet", () => {
  async function taken() {
    const x = await posted();
    x.at("2026-12-14T10:00:00.000Z");
    await x.accept("creator-noor");
    return x;
  }
  it("is not touched before 3 working days", async () => {
    const x = await taken();
    x.at("2026-12-16T10:00:00.000Z");
    expect(await x.quiet()).toMatchObject({ ok: true, strike: null });
  });
  it("is warned, and the request reopens with the same days",
    async () => {
      const x = await taken();
      x.at("2026-12-17T10:00:00.000Z");
      const q: any = await x.quiet();
      expect(q).toMatchObject({ ok: true, strike: "warning", request: {
        state: "reopened", silent: ["creator-noor"],
        deadline: "2026-12-20T10:00:00.000Z" } });
      expect(q.request.creator).toBeUndefined();
      expect(await x.accept("creator-noor")).toMatchObject(
        { ok: false, code: "creator-banned" });
      expect(await x.accept("creator-sara")).toMatchObject(
        { ok: true, request: { state: "accepted" } });
      expect(x.pay.effects()).toBe(1);
    });
  it("is banned the second time", async () => {
    const x = await taken();
    x.at("2026-12-17T10:00:00.000Z");
    await x.quiet();
    await x.accept("creator-sara");
    await x.r.host.ports.store.create(x.r.client, "ugc-strike", {
      creator: "creator-sara", request: uid(99), client: x.r.client,
      kind: "warning", at: "2026-12-01T10:00:00.000Z" });
    x.at("2026-12-22T10:00:00.000Z");
    expect(await x.quiet()).toMatchObject({ ok: true, strike: "ban" });
  });
  it("a banned creator cannot take any request", async () => {
    const x = await posted();
    await x.r.host.ports.store.create(x.r.client, "ugc-strike", {
      creator: "creator-lamia", request: uid(98), client: x.r.client,
      kind: "ban", at: "2026-12-01T10:00:00.000Z" });
    expect(await x.accept("creator-lamia")).toMatchObject(
      { ok: false, code: "creator-banned" });
    expect(x.pay.effects()).toBe(0);
  });
  it("a taken payment is never let go: a lapse goes to the operator",
    async () => {
      const x = await taken();
      x.at("2026-12-17T10:00:00.000Z");
      await x.quiet();
      x.at("2026-12-30T10:00:00.000Z");
      const s: any = await x.sweep();
      expect(s).toMatchObject({ ok: true, did: "escalated",
        request: { state: "reopened", escalated: true } });
      expect(await x.prov()).toMatchObject({ state: "succeeded" });
      expect(x.pay.effects()).toBe(1);
    });
});
