import { describe, expect, it } from "vitest";
import { seededHost } from "./kit";

async function rig() {
  const { host, client } = await seededHost();
  return { host, client };
}

describe("payments, further", () => {
  const setup = async () => {
    const { host, client } = await rig();
    const p = host.ports.payments, b = host.capabilities.billing;
    const card = ((await p.saveCard(client,
      { providerRef: "pm_demo_a1" })) as any).cardRef;
    return { host, client, p, b, card, t: host.test.payments };
  };
  it("lets a declined charge be tried again with the same key",
    async () => {
      const { client, p, b, card, t } = await setup();
      t.script(["fail"]);
      const input = { idempotencyKey: "bill-0001", cardRef: card,
        amount: "100.00" };
      expect(await p.charge(b, client, input))
        .toMatchObject({ ok: false, code: "declined" });
      const again = await p.charge(b, client, input);
      expect(again).toMatchObject({ ok: true });
      expect(t.effects()).toBe(1);
      const third = await p.charge(b, client, input);
      expect(third).toMatchObject({ ok: true });
      expect(t.effects()).toBe(1);
    });
  it("adds refunds in whole fils, never in floating point", async () => {
    const { client, p, b, card } = await setup();
    const ch = ((await p.charge(b, client, { idempotencyKey: "bill-0001",
      cardRef: card, amount: "0.30" })) as any).charge;
    const refund = (n: number, amount: string) => p.refund(b, client, {
      idempotencyKey: `refund-0${n}`, providerRef: ch.providerRef, amount });
    expect((await refund(1, "0.10")) as any).toMatchObject({ ok: true });
    const two = (await refund(2, "0.20")) as any;
    expect(two.charge).toMatchObject({ refundedAmount: "0.30",
      state: "refunded" });
    expect(await refund(3, "0.01")).toMatchObject({ ok: false });
  });
  it("gives an event the contract's record, and refuses a bad one",
    async () => {
      const { p, t } = await setup();
      const ev = { id: "evt_9", kind: "charge.failed", providerRef: "ch_9",
        at: "2026-12-06T09:00:00.000Z" };
      const body = JSON.stringify(ev);
      expect(await p.verifyEvent(body, t.signEvent(body)))
        .toEqual({ ok: true, event: { ...ev, verified: true } });
      const odd = JSON.stringify({ id: "x", kind: "nope" });
      expect(await p.verifyEvent(odd, t.signEvent(odd)))
        .toMatchObject({ ok: false, code: "invalid-input" });
    });
});

describe("reading a charge by its key", () => {
  const key = "bill-0001";
  const setup = async () => {
    const { host, client } = await rig();
    const p = host.ports.payments, b = host.capabilities.billing;
    const card = ((await p.saveCard(client,
      { providerRef: "pm_demo_a1" })) as any).cardRef;
    const input = { idempotencyKey: key, cardRef: card, amount: "100.00" };
    return { host, client, p, b, input, t: host.test.payments };
  };
  it("answers the charge made under the key, as the provider has it",
    async () => {
      const { client, p, b, input } = await setup();
      const made = (await p.charge(b, client, input)) as any;
      const read = (await p.readByKey(client, key)) as any;
      expect(read.charge).toEqual(made.charge);
      expect(read.charge.idempotencyKey).toBe(key);
    });
  it("says not-found for a key never used, a decline, and a refund key",
    async () => {
      const { client, p, b, input, t } = await setup();
      expect(await p.readByKey(client, "never-used-key"))
        .toMatchObject({ ok: false, code: "not-found" });
      t.script(["fail"]);
      await p.charge(b, client, input);
      expect(await p.readByKey(client, key))
        .toMatchObject({ code: "not-found" });
      const ch = ((await p.charge(b, client, input)) as any).charge;
      await p.refund(b, client, { idempotencyKey: "refund-01",
        providerRef: ch.providerRef, amount: "10.00" });
      expect(await p.readByKey(client, "refund-01"))
        .toMatchObject({ code: "not-found" });
      const now = (await p.readByKey(client, key)) as any;
      expect(now.charge.refundedAmount).toBe("10.00");
    });
  it("finds the charge after a time-out, which the caller never saw",
    async () => {
      const { client, p, b, input, t } = await setup();
      t.script(["timeout"]);
      expect(await p.charge(b, client, input))
        .toMatchObject({ code: "timeout" });
      const r = (await p.readByKey(client, key)) as any;
      expect(r.charge.state).toBe("succeeded");
    });
  it("keeps one client's key from another", async () => {
    const { client, p, b, input } = await setup();
    await p.charge(b, client, input);
    expect(await p.readByKey("demo-cafe", key))
      .toMatchObject({ ok: false, code: "not-found" });
  });
  it("refuses a key that is not a key", async () => {
    const { client, p } = await setup();
    for (const k of [undefined, null, 7, "", "short", "4242 4242 4242 4242",
      "4242424242424242", {}]) {
      expect(await p.readByKey(client, k as never))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
  });
  it("never reports a state the provider has not reached, for twenty "
    + "reads during a slow charge", async () => {
    const { client, p, b, input, t } = await setup();
    const release = t.hold();
    const slow = p.charge(b, client, input);
    const during = await Promise.all(Array.from({ length: 20 }, () =>
      p.readByKey(client, key)));
    for (const r of during) {
      expect(r).toMatchObject({ ok: false, code: "not-found" });
    }
    expect(t.effects()).toBe(0);
    const overlap = Promise.all(Array.from({ length: 20 }, (_, i) =>
      i === 10 ? Promise.resolve(release()) : p.readByKey(client, key)));
    const out = (await Promise.all([slow, overlap]))[1] as any[];
    for (const r of out) {
      if (r === undefined) continue;
      if (r.ok) expect(r.charge.state).toBe("succeeded");
      else expect(r.code).toBe("not-found");
    }
    const after = (await p.readByKey(client, key)) as any;
    expect(after.charge).toMatchObject({ state: "succeeded",
      amount: "100.00" });
    expect(t.effects()).toBe(1);
  });
});
