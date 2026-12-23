// What a client says about their own booking page and shop: hours,
// prices, delivery fees, refund rule and, if they have one, their own
// payment account. Nothing here is ours and nothing is filled in for
// them: a shop with no refund rule or fee stays shut.
import {
  clientPrice, EMIRATES, loadCatalog, type Catalog, type ClientRow,
  type Policy,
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
    products: z.array(z.strictObject({
      id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/), name: Both,
      priceFils: Fils, stock: z.number().int().min(0).max(1_000_000),
    })).min(1).max(100)
      .refine((l) => new Set(l.map((p) => p.id)).size === l.length,
        "two products share an id"),
    delivery: z.partialRecord(z.enum(EMIRATES), Fils),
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

/** A record that no longer reads is no settings, never a crash that
 * stops the sweep for every other client. */
export async function readSettings(h: ProdHost, client: string):
Promise<Saved | undefined> {
  const had = await records(h).get<Saved>("commerce-settings", client);
  if (!had) return undefined;
  const { savedAt, ...rest } = had;
  const p = CommerceSettings.safeParse(rest);
  return p.success ? { ...p.data, savedAt } : undefined;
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
  await records(h).put("commerce-settings", client,
    { ...p.data, savedAt: h.time.iso() });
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
    const price = clientPrice(fils, "client", day);
    if (price.ok) delivery[e as keyof Policy["delivery"]] = price.value;
  }
  const rule: Policy["refund"] = { excluded: [], statedBy: "client",
    text: { en: shop.returns.en, ar: shop.returns.ar },
    windowDays: shop.returns.windowDays };
  return { delivery, refund: rule,
    merchant: { accountRef: shop.account ?? "", ownedBy: "client",
      legalName: shop.seller } };
}
