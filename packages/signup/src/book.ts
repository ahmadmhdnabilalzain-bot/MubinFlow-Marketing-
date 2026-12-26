// The records of sign-up, orders, payment and invoices, kept in the
// Store, so each host (memory, disk, PostgreSQL) keeps them as it
// keeps every record. Unique keys come from the Store: an event id
// once (create-only), an invoice number once for an issuer and a year.
import { createHash, randomBytes } from "node:crypto";
import {
  marketingClientNumberShown, marketingInvoiceNumberShown,
  type MarketingSignupAccount,
  type MarketingSignupInvoice, type MarketingSignupOrder,
  type MarketingSignupPayment,
} from "@payroll/contract";
import {
  marketingOk, marketingOpenJob, type MarketingBillingCapability,
  type MarketingStore,
} from "@payroll/marketing/marketing";
import { SOCIAL_CONTENT_SERVICE } from "./prices";
import { changesBought, keyed, openPages } from "./held";

export type Order = MarketingSignupOrder;
export type Invoice = MarketingSignupInvoice;

/** Where a new client's folder number comes from (LEDGER 4ki): the
 * registry is held under the operator's own client; with `strict`,
 * every later record of a job names its job. */
export type FolderInput = { registry: string; strict: boolean };

export interface Book {
  /** Makes the client, its terms and its folder with its number. */
  newClient(slug: string, account: Omit<MarketingSignupAccount,
    "client">, terms: TermsInput, folder: FolderInput): Promise<string>;
  /** The client's number, as people read it: `C-0042`. */
  number(client: string): Promise<string | null>;
  account(client: string): Promise<MarketingSignupAccount | null>;
  /** The clients that hold records (the operator's view). */
  clientIds(): Promise<string[]>;
  order(client: string, id: string): Promise<Order | null>;
  orders(client: string): Promise<Order[]>;
  saveOrder(o: Order): Promise<void>;
  /** Gives the study order's credit to one order, or back (null). False
   * when another order holds it: of two at once, one gets it. */
  claimCredit(client: string, study: string, order: string,
    free?: boolean): Promise<boolean>;
  /** Opens the job an order is (LEDGER 4lm step 1), once: a second
   * call for the same order gives the same job. Null when the client
   * has no folder yet. */
  openJob(client: string, order: string, kind: string, title: string):
  Promise<string | null>;
  /** Writes a payment event and the order's new state together, or
   * neither; the new state is made from the order as it is inside the
   * write, so two payments at once lose neither. False when the event
   * id had been written before. */
  settle(p: MarketingSignupPayment,
    next: Order | ((now: Order) => Order)): Promise<boolean>;
  /** Adds fields to an order as it now stands, whoever else writes. */
  amend(client: string, id: string, more: Partial<Order>
    | ((now: Order) => Partial<Order>)): Promise<void>;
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

/** A new content order takes the package of the client's latest earlier
 * content order, so a monthly renewal is priced as the first month was
 * (LEDGER 4vf). Any other order is kept as it is. */
async function withPackage(o: Order, orders: () => Promise<Order[]>):
Promise<Order> {
  if (o.service !== SOCIAL_CONTENT_SERVICE || o.package !== undefined) {
    return o;
  }
  const last = (await orders())
    .filter((x) => x.service === o.service && x.package !== undefined)
    .sort((a, b) => a.createdAt < b.createdAt ? 1 : -1)[0];
  return last?.package === undefined ? o : { ...o, package: last.package };
}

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
    async newClient(slug, a, t, folder) {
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
        await giveFolder(store, client, a.createdAt, folder);
        return client;
      }
      throw new Error("no free client id");
    },
    async number(c) {
      return (await get(c, "client-file", c))?.record.number ?? null;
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
      // a paid order stays paid, whatever an older read would write
      const was = had?.record as Order | undefined;
      if (was && (was.state === "paid" && o.state !== "paid"
        || changesBought(was, o))) return;
      // an open page is never dropped from an order unless closed
      const kept = [...openPages(o), ...o.closedPages ?? []];
      if (was && o.state !== "paid"
        && openPages(keyed(was)).some((p) => !kept.includes(p))) {
        throw new Error("order not kept: its payment page is open");
      }
      const to = keyed(had ? { ...o, ...was?.session
        ? { pages: { ...keyed(was).pages, ...o.pages } } : {} }
        : await withPackage(o, () => list(o.client, "signup-order")));
      const r = had
        ? await store.replace(o.client, "signup-order", to, had.version)
        : await store.create(o.client, "signup-order", to);
      if (!r.ok) throw new Error(`order not kept: ${r.code}`);
    },
    async claimCredit(client, study, order, free) {
      for (let i = 0; i < 5; i++) {
        const had = await get(client, "signup-order", study);
        const o = had?.record as Order | undefined;
        if (!had || !o) return false;
        if (o.creditedTo && o.creditedTo !== order) return false;
        const { creditedTo: _was, ...rest } = o;
        if (!free && o.creditedTo === order) return true;
        const r = await store.replace(client, "signup-order",
          free ? rest : { ...o, creditedTo: order }, had.version);
        if (r.ok) return true;
      }
      return false;
    },
    async openJob(client, order, kind, title) {
      const had = await list(client, "job");
      const same = had.find((j) => j.order === order);
      if (same) return same.number as string;
      const r = await marketingOpenJob({ store,
        now: () => new Date().toISOString() },
      { client, kind, title, order,
        by: { kind: "client", id: client } });
      return r.ok ? r.job.number : null;
    },
    async amend(client, id, more) {
      for (let tries = 0; tries < 5; tries++) {
        const had = await get(client, "signup-order", id);
        if (!had) return;
        const was = had.record as Order;
        const to = keyed({ ...keyed(was), ...(typeof more === "function"
          ? more(keyed(was)) : more) });
        if (changesBought(was, to)) {
          throw new Error("a paid order stays as it was paid for");
        }
        const r = await store.replace(client, "signup-order", to,
          had.version);
        if (r.ok) return;
      }
      throw new Error("order not kept: it kept changing");
    },
    async settle(p, next) {
      for (let tries = 0; ; tries++) {
        const r = await store.transaction(p.client, async (tx) => {
          const made = await tx.create(p.client, "signup-payment", p);
          if (!made.ok) return made;
          const had = await tx.get(p.client, "signup-order", p.order);
          if (!had.ok) return had;
          const now = (had as unknown as { record: Order }).record;
          const to = typeof next === "function" ? next(now) : next;
          // a paid order stays paid
          if (now.state === "paid" && to.state !== "paid") return made;
          return tx.replace(p.client, "signup-order", to, had.version);
        });
        if (r.ok) return true;
        if (r.code === "exists") return false;
        if (tries >= 4) throw new Error(`payment not kept: ${r.code}`);
      }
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

/** Gives a client the next number and makes its folder record. The
 * number is taken in one transaction on the registry, where it is
 * written once and never removed, so no number is given twice. */
async function giveFolder(store: MarketingStore, client: string,
  at: string, folder: FolderInput): Promise<void> {
  const r = await store.transaction(folder.registry, async (tx) => {
    const all = await tx.list(folder.registry, "client-number");
    if (!all.ok) return all;
    const n = all.records.reduce((m, x) => Math.max(m, x.record.n), 0) + 1;
    const made = await tx.create(folder.registry, "client-number",
      { client: folder.registry, n, owner: client, at });
    return made.ok ? marketingOk({ n }) : made;
  });
  if (!r.ok) throw new Error(`client number not kept: ${r.code}`);
  const f = await store.create(client, "client-file", { client,
    number: marketingClientNumberShown((r as { n: number }).n),
    strict: folder.strict, createdAt: at });
  if (!f.ok) throw new Error(`folder not kept: ${f.code}`);
}
