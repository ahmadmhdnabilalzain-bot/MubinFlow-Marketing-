import { describe, expect, it } from "vitest";
import type {
  MarketingBillingCapability, MarketingStore,
} from "../../../src/marketing";
import { fx, uid } from "../kit";

const A = "demo-bakery", B = "sample-cafe";
const order = (client: string, more = {}) => fx("signup-order", client,
  { id: `${client}-2026-12-01-31d`, ...more });
const pay = (client: string, id: string, more = {}) =>
  fx("signup-payment", client, { id, order: `${client}-2026-12-01-31d`,
    ...more });
const inv = (client: string, number: string) =>
  fx("signup-invoice", client, { number, order: `${client}-2026-12-01-31d` });

type Made = { store: MarketingStore;
  billing: MarketingBillingCapability };

/** The records of a new client's order, payments and invoices, on any
 * Store: the same event id acts once, a number is issued once for an
 * issuer and a year across clients, a client sees only its own. */
export function signupContract(make: () => Promise<Made>) {
  describe("sign-up records contract", () => {
    it("keeps an order, refuses one whose sums disagree", async () => {
      const { store } = await make();
      expect((await store.create(A, "signup-order", order(A))).ok)
        .toBe(true);
      const next = { id: `${A}-2027-01-01-31d` };
      const bad = await store.create(A, "signup-order",
        order(A, { ...next, grossFils: 1 }));
      expect(bad).toMatchObject({ ok: false, code: "invalid-record" });
      // The control: the same id with sums that agree is taken.
      expect((await store.create(A, "signup-order", order(A, next))).ok)
        .toBe(true);
      const got = await store.get(A, "signup-order", `${A}-2026-12-01-31d`);
      expect(got.ok && got.record.state).toBe("awaiting-payment");
      expect((await store.list(B, "signup-order"))).toMatchObject(
        { ok: true, records: [] });
    });
    it("writes an event id once, and never changes it", async () => {
      const { store } = await make();
      expect((await store.create(A, "signup-payment", pay(A, "e1"))).ok)
        .toBe(true);
      expect(await store.create(A, "signup-payment", pay(A, "e1")))
        .toMatchObject({ ok: false, code: "exists" });
      expect(await store.replace(A, "signup-payment", pay(A, "e1"), 1))
        .toMatchObject({ ok: false, code: "create-only" });
    });
    it("keeps the payment and the order together or neither",
      async () => {
        const { store } = await make();
        await store.create(A, "signup-order", order(A));
        const r = await store.transaction(A, async (tx) => {
          const made = await tx.create(A, "signup-payment",
            pay(A, "e2"));
          if (!made.ok) return made;
          return tx.replace(A, "signup-order", order(A, {
            state: "paid" }), 99);
        });
        expect(r.ok).toBe(false);
        expect(await store.get(A, "signup-payment", "e2"))
          .toMatchObject({ ok: false, code: "not-found" });
      });
    it("issues a number once for each issuer, year and charge",
      async () => {
        const { store, billing } = await make();
        const i = (client: string, charge: string) =>
          store.issueInvoiceNumber(billing, { issuer: "operator-own",
            year: 2026, client, charge });
        const a = await i(A, uid(1)), b = await i(B, uid(2));
        const again = await i(A, uid(1));
        if (!a.ok || !b.ok || !again.ok) throw new Error("issue");
        expect(a.invoiceNumber.number).not.toBe(b.invoiceNumber.number);
        expect(again.invoiceNumber.number).toBe(a.invoiceNumber.number);
        expect(again.created).toBe(false);
      });
    it("keeps an invoice by its number, once", async () => {
      const { store } = await make();
      const n = "INV-operator-own-2026-00001";
      expect((await store.create(A, "signup-invoice", inv(A, n))).ok)
        .toBe(true);
      expect(await store.create(A, "signup-invoice", inv(A, n)))
        .toMatchObject({ ok: false, code: "exists" });
      expect(await store.get(B, "signup-invoice", n))
        .toMatchObject({ ok: false, code: "not-found" });
    });
  });
}
