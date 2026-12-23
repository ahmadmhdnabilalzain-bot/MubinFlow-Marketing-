// What a client says about their own booking page and shop: hours,
// prices, delivery fees, refund rule and, if they have one, their own
// payment account. Nothing here is ours and nothing is filled in for
// them: a shop with no refund rule or fee stays shut.
import {
  EMIRATES, loadCatalog, onHand, recount, storedOrders, type Catalog,
  type ClientRow, type Policy,
} from "@payroll/marketing-site-shop";
import type { Hours } from "@payroll/marketing-site-booking";
import { z } from "zod";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

const Words = z.string().trim().min(1).max(200);
const Both = z.strictObject({ en: Words, ar: Words });
const Clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Fils = z.number().int().min(1).max(100_000_000);
const Fee = z.number().int().min(0).max(100_000_000);

export const CommerceSettings = z.strictObject({
  booking: z.strictObject({
    service: Both,
    open: z.record(z.string().regex(/^[0-6]$/),
      z.array(z.strictObject({ from: Clock, to: Clock })).max(4)),
    closed: z.array(Day).max(100).default([]),
    durationMin: z.number().int().min(5).max(480),
    bufferMin: z.number().int().min(0).max(240).default(0),
  }).optional(),
  shop: z.strictObject({
    seller: Words,
    /** The client's own answer about their prices. */
    vat: z.enum(["included", "none"]),
    products: z.array(z.strictObject({
      id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/), name: Both,
      priceFils: Fils, stock: z.number().int().min(0).max(1_000_000),
    })).min(1).max(100)
      .refine((l) => new Set(l.map((p) => p.id)).size === l.length,
        "two products share an id"),
    delivery: z.partialRecord(z.enum(EMIRATES), Fee)
      .refine((d) => Object.keys(d).length > 0, "no delivery fee"),
    /** The client's own rule for their buyers. */
    returns: z.strictObject({ en: Words, ar: Words,
      windowDays: z.number().int().min(0).max(365) }),
    /** The client's own payment account; without it, on delivery. */
    account: Words.optional(),
  }).optional(),
});
export type CommerceSettings = z.infer<typeof CommerceSettings>;
export type Saved = CommerceSettings & { savedAt: string };

const records = (h: ProdHost) => pgRecords(h.db, () => h.time.iso());

/** The client's linked Stripe account: references only, no secret. */
export type ShopLink = {
  /** The opaque account reference orders carry (our endpoint's id). */
  account: string;
  keyRef: string; hookRef: string;
  live: boolean; linkedAt: string;
  /** When Stripe last did not answer for an order. */
  downAt?: string;
};

export const LINKS = "commerce-stripe";
export const readLink = (h: ProdHost, client: string) =>
  records(h).get<ShopLink>(LINKS, client);

/** A record that no longer reads is no settings, never a crash that
 * stops the sweep for every other client. */
export async function readSettings(h: ProdHost, client: string):
Promise<Saved | undefined> {
  const had = await records(h).get<Saved>("commerce-settings", client);
  if (!had) return undefined;
  const { savedAt, ...rest } = had;
  const p = CommerceSettings.safeParse(rest);
  if (!p.success) return undefined;
  // a linked account is the shop's account, whatever was saved before
  const link = p.data.shop && await readLink(h, client);
  if (link) p.data.shop!.account = link.account;
  return { ...p.data, savedAt };
}

/** Every client who has a booking page or a shop. */
export const commerceClients = async (h: ProdHost): Promise<string[]> =>
  (await records(h).list("commerce-settings")).map((x) => x.key);

export async function saveSettings(h: ProdHost, client: string,
  input: unknown): Promise<{ ok: true } | { ok: false; field: string }> {
  const p = CommerceSettings.safeParse(input);
  if (!p.success) {
    return { ok: false, field: p.error.issues[0]!.path.join(".") };
  }
  const saved = { ...p.data, savedAt: h.time.iso() };
  await records(h).put("commerce-settings", client, saved);
  // each save states the count anew
  if (saved.shop) {
    await storedOrders(h.ports.store, client)
      .ledger((l) => recount(l, catalogOf(saved)));
  }
  return { ok: true };
}

export const hoursOf = (s: Saved): Hours =>
  ({ open: s.booking!.open, closed: s.booking!.closed });

/** The catalogue at the client's prices, dated when they saved them. */
export function catalogOf(s: Saved): Catalog {
  const rows: ClientRow[] = s.shop!.products.map((p) => ({ ...p,
    statedBy: "client", statedAt: s.savedAt.slice(0, 10) }));
  return loadCatalog(rows);
}

export function policyOf(s: Saved): Policy {
  const shop = s.shop!, day = s.savedAt.slice(0, 10);
  const delivery: Policy["delivery"] = {};
  for (const [e, fils] of Object.entries(shop.delivery)) {
    delivery[e as keyof Policy["delivery"]] =
      { fils, statedBy: "client", statedAt: day };
  }
  const rule: Policy["refund"] = { excluded: [], statedBy: "client",
    text: { en: shop.returns.en, ar: shop.returns.ar },
    windowDays: shop.returns.windowDays };
  return { delivery, refund: rule,
    merchant: { accountRef: shop.account ?? "", ownedBy: "client",
      legalName: shop.seller } };
}

/** The settings as the client's form shows them: stock as held now. */
export async function formSettings(h: ProdHost, client: string):
Promise<Saved | undefined> {
  const s = await readSettings(h, client);
  if (!s?.shop) return s;
  const held = onHand(await storedOrders(h.ports.store, client)
    .ledger(() => null), catalogOf(s));
  return { ...s, shop: { ...s.shop, products: s.shop.products.map((p) =>
    ({ ...p, stock: held.get(p.id) ?? p.stock })) } };
}

/** What a refused save had typed, so none of it is lost. */
export const saveDraft = (h: ProdHost, client: string,
  typed: Record<string, string>) =>
  records(h).put("commerce-draft", client, typed);
export const readDraft = (h: ProdHost, client: string) =>
  records(h).get<Record<string, string>>("commerce-draft", client);
