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
  it("scans every text input for what could be a card number",
    async () => {
      const { client, p, b, card } = await setup();
      for (const key of ["bill-2026-12-06-0001", "4242 4242 424",
        "4242-4242-424", "k 1 2 3 4 5 6 7 8 9 0 1 x"]) {
        expect(await p.charge(b, client, { idempotencyKey: key,
          cardRef: card, amount: "1.00" }))
          .toMatchObject({ ok: false, code: "card-number-refused" });
        expect(await p.refund(b, client, { idempotencyKey: key,
          providerRef: "ch_1", amount: "1.00" }))
          .toMatchObject({ ok: false, code: "card-number-refused" });
      }
      expect(await p.saveCard(client, { providerRef: "pm 4242 4242 424" }))
        .toMatchObject({ code: "card-number-refused" });
      expect(await p.charge(b, client, { idempotencyKey: "bill-0001",
        cardRef: "card 4242 4242 424", amount: "1.00" }))
        .toMatchObject({ code: "card-number-refused" });
      expect(await p.readCharge(client, "4242424242424242"))
        .toMatchObject({ code: "card-number-refused" });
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
