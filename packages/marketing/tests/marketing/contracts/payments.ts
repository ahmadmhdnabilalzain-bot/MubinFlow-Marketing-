import { describe, expect, it } from "vitest";
import type {
  MarketingBillingCapability, MarketingPayments,
} from "../../../src/marketing";

const A = "demo-bakery", B = "demo-cafe";

/** What a test needs from a payments form beyond the port. */
export type PaymentsRig = {
  payments: MarketingPayments; billing: MarketingBillingCapability;
  script(outcomes: ("succeed" | "fail" | "timeout")[]): void;
  signEvent(payload: string): string; effects(): number;
};

/** Every Payments (and the scripted demo) must pass these. */
export function paymentsContract(make: () => Promise<PaymentsRig>) {
  const card = async (r: PaymentsRig, client = A) =>
    (await r.payments.saveCard(client, { providerRef: "pm_demo_a1" }) as
      any).cardRef as string;
  describe("payments contract", () => {
    it("keeps the provider's reference, never a card number", async () => {
      const r = await make();
      for (const bad of ["4242424242424242", "4242 4242 4242 4242",
        "4242-4242-4242-4242", "pm_4242424242424242"]) {
        expect(await r.payments.saveCard(A, { providerRef: bad }))
          .toMatchObject({ ok: false, code: "card-number-refused" });
      }
      expect(await r.payments.saveCard(A, { providerRef: "pm_demo_a1" }))
        .toMatchObject({ ok: true });
    });
    it("charges only for a holder of the billing capability", async () => {
      const r = await make();
      const c = await card(r);
      const input = { idempotencyKey: "bill-0001", cardRef: c,
        amount: "100.00" };
      for (const cap of [undefined, {}, { purposes: [] }]) {
        expect(await r.payments.charge(cap as never, A, input))
          .toMatchObject({ ok: false, code: "not-permitted" });
      }
      expect(r.effects()).toBe(0);
    });
    it("charges once for one idempotency key", async () => {
      const r = await make();
      const input = { idempotencyKey: "bill-0001", cardRef: await card(r),
        amount: "100.00" };
      const one = (await r.payments.charge(r.billing, A, input)) as any;
      const two = (await r.payments.charge(r.billing, A, input)) as any;
      expect(one.charge).toMatchObject({ state: "succeeded",
        amount: "100.00" });
      expect(two.charge.providerRef).toBe(one.charge.providerRef);
      expect(r.effects()).toBe(1);
    });
    it("refuses a key reused for another amount", async () => {
      const r = await make();
      const c = await card(r);
      await r.payments.charge(r.billing, A, { idempotencyKey: "bill-0001",
        cardRef: c, amount: "100.00" });
      expect(await r.payments.charge(r.billing, A, {
        idempotencyKey: "bill-0001", cardRef: c, amount: "200.00" }))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect(r.effects()).toBe(1);
    });
    it("plays a decline, and a timeout that a retry resolves", async () => {
      const r = await make();
      const c = await card(r);
      r.script(["fail", "timeout"]);
      const a = { idempotencyKey: "bill-000a", cardRef: c, amount: "5.00" };
      const b = { idempotencyKey: "bill-000b", cardRef: c, amount: "6.00" };
      expect(await r.payments.charge(r.billing, A, a))
        .toMatchObject({ ok: false, code: "declined" });
      expect(await r.payments.charge(r.billing, A, b))
        .toMatchObject({ ok: false, code: "timeout" });
      const retry = (await r.payments.charge(r.billing, A, b)) as any;
      expect(retry.ok).toBe(true);
      expect(r.effects()).toBe(1);
    });
    it("reads a charge, for its own client only", async () => {
      const r = await make();
      const input = { idempotencyKey: "bill-0001", cardRef: await card(r),
        amount: "100.00" };
      const ch = ((await r.payments.charge(r.billing, A, input)) as any)
        .charge;
      expect(await r.payments.readCharge(A, ch.providerRef))
        .toMatchObject({ ok: true });
      expect(await r.payments.readCharge(B, ch.providerRef))
        .toMatchObject({ code: "client-mismatch" });
      expect(await r.payments.readCharge(A, "ch_none"))
        .toMatchObject({ code: "not-found" });
    });
    it("refunds once for one key, and never above the charge", async () => {
      const r = await make();
      const input = { idempotencyKey: "bill-0001", cardRef: await card(r),
        amount: "100.00" };
      const ch = ((await r.payments.charge(r.billing, A, input)) as any)
        .charge;
      const ref = { idempotencyKey: "refund-01", providerRef:
        ch.providerRef, amount: "40.00" };
      expect(await r.payments.refund(undefined as never, A, ref))
        .toMatchObject({ code: "not-permitted" });
      const a = (await r.payments.refund(r.billing, A, ref)) as any;
      const b = (await r.payments.refund(r.billing, A, ref)) as any;
      expect(a.charge.refundedAmount).toBe("40.00");
      expect(b.charge.refundedAmount).toBe("40.00");
      expect(r.effects()).toBe(2);
      expect(await r.payments.refund(r.billing, A, { ...ref,
        idempotencyKey: "refund-02", amount: "90.00" }))
        .toMatchObject({ ok: false });
    });
    it("verifies a signed event and refuses a forged one", async () => {
      const r = await make();
      const body = JSON.stringify({ id: "evt_1", kind: "charge.succeeded",
        providerRef: "ch_1", at: "2026-12-06T09:00:00.000Z" });
      expect(await r.payments.verifyEvent(body, r.signEvent(body)))
        .toMatchObject({ ok: true, event: { id: "evt_1" } });
      expect(await r.payments.verifyEvent(body, "0".repeat(64)))
        .toMatchObject({ code: "bad-signature" });
      expect(await r.payments.verifyEvent(body, "short"))
        .toMatchObject({ code: "bad-signature" });
    });
  });
}
