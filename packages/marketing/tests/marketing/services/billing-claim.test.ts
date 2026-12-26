import { describe, expect, it, vi } from "vitest";
import { rig, uid } from "./kit";
import { topUpInput } from "./paid-kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const newCard = async (r: any, ref: string) => {
  const s: any = await r.host.ports.payments.saveCard(r.client,
    { providerRef: ref });
  return s.cardRef as string;
};
const charges = async (r: any) => ((await r.host.ports.store.list(
  r.client, "charge")) as any).records.map((x: any) => x.record);
const send = (r: any, ev: any) => {
  const { type, ...rest } = ev;
  const payload = JSON.stringify({ ...rest, kind: type,
    at: "2026-12-06T09:00:00Z" });
  return r.billing.event({ payload,
    signature: r.host.test.payments.signEvent(payload) });
};

describe("one charge for one top-up", () => {
  it("one id with two cards at once: charged once, stored once",
    async () => {
      const r = await rig();
      const a = await newCard(r, "pm_demo_c1");
      const b = await newCard(r, "pm_demo_c2");
      const all: any[] = await Promise.all([
        r.billing.topUp(topUpInput(r, a)),
        r.billing.topUp(topUpInput(r, b))]);
      expect(r.host.test.payments.effects()).toBe(1);
      expect((await charges(r)).filter((c: any) => c.state === "succeeded"))
        .toHaveLength(1);
      expect(all.filter((x) => x.ok && !x.already)).toHaveLength(1);
    });
  it("the same top-up after it is paid, any card, calls nothing",
    async () => {
      const r = await rig();
      await r.billing.topUp(topUpInput(r, await r.card()));
      const b = await newCard(r, "pm_demo_c2");
      expect(await r.billing.topUp(topUpInput(r, b)))
        .toMatchObject({ ok: true, already: true });
      expect(r.host.test.payments.effects()).toBe(1);
    });
  it("lets a retry follow a failed event, with the same card", async () => {
    const r = await rig();
    const card = await r.card();
    r.say.charge = { state: "pending" };
    await r.billing.topUp(topUpInput(r, card));
    delete r.say.charge;
    const [pending] = await charges(r);
    await send(r, { id: "ev1", type: "charge.failed",
      providerRef: pending.providerRef });
    expect((await charges(r))[0].state).toBe("failed");
    const again: any = await r.billing.topUp(topUpInput(r, card));
    expect(again).toMatchObject({ ok: true, already: false });
    expect(r.host.test.payments.effects()).toBe(2);
    expect((await charges(r)).map((c: any) => c.state).sort())
      .toEqual(["failed", "succeeded"]);
  });
  it("lets a retry follow a decline, with the same card", async () => {
    const r = await rig();
    const card = await r.card();
    r.host.test.payments.script(["fail"]);
    expect(await r.billing.topUp(topUpInput(r, card))).toMatchObject(
      { ok: false, code: "declined" });
    const b: any = await r.billing.topUp(topUpInput(r, card));
    expect(b).toMatchObject({ ok: true });
    expect((await charges(r)).map((c: any) => c.state).sort())
      .toEqual(["failed", "succeeded"]);
  });
  it("after a time-out, another card cannot charge a second time",
    async () => {
      const r = await rig();
      const a = await newCard(r, "pm_demo_c1");
      const b = await newCard(r, "pm_demo_c2");
      r.host.test.payments.script(["timeout"]);
      expect(await r.billing.topUp(topUpInput(r, a))).toMatchObject(
        { ok: false, code: "timeout" });
      expect(await r.billing.topUp(topUpInput(r, b))).toMatchObject(
        { ok: true, already: false });
      expect(await r.billing.topUp(topUpInput(r, a))).toMatchObject(
        { ok: true, already: true });
      expect(r.host.test.payments.effects()).toBe(1);
    });
  it("takes the next attempt for a top-up after a failed one",
    async () => {
      const r = await rig();
      const card = await r.card();
      const top = { session: r.owner, client: r.client, id: uid(6),
        period: "2026-12-01-31d", cardRef: card, reason: "More",
        pieces: [{ id: uid(3), item: "extra-card-name" }] };
      r.host.test.payments.script(["fail"]);
      expect(await r.billing.topUp(top)).toMatchObject(
        { ok: false, code: "declined" });
      const b: any = await r.billing.topUp(top);
      expect(b).toMatchObject({ ok: true, already: false });
      expect((await charges(r)).map((c: any) => c.state).sort())
        .toEqual(["failed", "succeeded"]);
    });
});
