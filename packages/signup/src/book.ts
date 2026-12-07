// The records of sign-up, orders, payment and invoices, kept in the
// Store, so each host (memory, disk, PostgreSQL) keeps them as it
// keeps every record. Unique keys come from the Store: an event id
// once (create-only), an invoice number once for an issuer and a year.
import { createHash, randomBytes } from "node:crypto";
import {
  marketingInvoiceNumberShown, type MarketingSignupAccount,
  type MarketingSignupInvoice, type MarketingSignupOrder,
  type MarketingSignupPayment,
} from "@payroll/contract";
import type {
  MarketingBillingCapability, MarketingStore,
} from "@payroll/marketing/marketing";

export type Order = MarketingSignupOrder;
export type Invoice = MarketingSignupInvoice;

export interface Book {
  newClient(slug: string, account: Omit<MarketingSignupAccount,
    "client">, terms: TermsInput): Promise<string>;
  account(client: string): Promise<MarketingSignupAccount | null>;
  /** The clients that hold records (the operator's view). */
  clientIds(): Promise<string[]>;
  order(client: string, id: string): Promise<Order | null>;
  orders(client: string): Promise<Order[]>;
  saveOrder(o: Order): Promise<void>;
  /** Writes a payment event and the order's new state together, or
   * neither. False when the event id had been written before. */
  settle(p: MarketingSignupPayment, o: Order): Promise<boolean>;
  /** The number shown for an order's invoice: issued once. */
  invoiceNumber(i: { client: string; order: string; issuer: string;
    year: number }): Promise<string | null>;
  saveInvoice(v: Invoice): Promise<void>;
  invoice(client: string, number: string): Promise<Invoice | null>;
  invoices(client: string): Promise<Invoice[]>;
}

/** What a client accepted when it signed up. */
export type TermsInput = {
  version: string; wording: string; by: { userId: string; name: string };
  at: string;
};

/** A lower-case UUID made from text, the same for the same text. */
export function uuidOf(text: string): string {
  const h = createHash("sha256").update(text).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8`
    + `${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

export function storeBook(store: MarketingStore,
  cap: MarketingBillingCapability): Book {
  const get = async (c: string, k: string, key: string) => {
    const r = await store.get(c, k as never, key);
    return r.ok ? r as unknown as { record: any; version: number }
      : null;
  };
  const list = async (c: string, k: string) => {
    const r = await store.list(c, k as never);
    return r.ok ? r.records.map((x) => x.record as any) : [];
  };
  return {
    async newClient(slug, a, t) {
      for (let i = 0; i < 5; i++) {
        const client = `${slug}-${randomBytes(3).toString("hex")}`;
        const r = await store.create(client, "signup-account",
          { ...a, client });
        if (!r.ok) continue;
        await store.create(client, "terms", { client,
          by: { ...t.by, role: "client-owner" }, at: t.at,
          termsVersion: t.version.slice(0, 40),
          wordingHash: createHash("sha256").update(t.wording)
            .digest("hex") });
        return client;
      }
      throw new Error("no free client id");
    },
    async clientIds() {
      const r = await store.operatorViewClientIds();
      return r.ok ? r.clients : [];
    },
    account: async (c) => (await get(c, "signup-account", c))?.record
      ?? null,
    order: async (c, id) => (await get(c, "signup-order", id))?.record
      ?? null,
    orders: (c) => list(c, "signup-order"),
    async saveOrder(o) {
      const had = await get(o.client, "signup-order", o.id);
      const r = had
        ? await store.replace(o.client, "signup-order", o, had.version)
        : await store.create(o.client, "signup-order", o);
      if (!r.ok) throw new Error(`order not kept: ${r.code}`);
    },
    async settle(p, o) {
      const r = await store.transaction(p.client, async (tx) => {
        const made = await tx.create(p.client, "signup-payment", p);
        if (!made.ok) return made;
        const had = await tx.get(p.client, "signup-order", o.id);
        if (!had.ok) return had;
        return tx.replace(p.client, "signup-order", o, had.version);
      });
      if (r.ok) return true;
      if (r.code === "exists") return false;
      throw new Error(`payment not kept: ${r.code}`);
    },
    async invoiceNumber(i) {
      const r = await store.issueInvoiceNumber(cap, { issuer: i.issuer,
        year: i.year, client: i.client, charge: uuidOf(i.order) });
      return r.ok ? marketingInvoiceNumberShown(r.invoiceNumber) : null;
    },
    async saveInvoice(v) {
      const r = await store.create(v.client, "signup-invoice", v);
      if (!r.ok && r.code !== "exists") {
        throw new Error(`invoice not kept: ${r.code}`);
      }
    },
    invoice: async (c, n) => (await get(c, "signup-invoice", n))?.record
      ?? null,
    invoices: (c) => list(c, "signup-invoice"),
  };
}
