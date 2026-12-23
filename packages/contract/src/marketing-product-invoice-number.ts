// The number an invoice carries, kept so that two charges can never
// share one.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingClientId } from "./marketing-product-ids";

const ISSUER = /^[a-z0-9][a-z0-9-]{1,62}$/;
const SHOWN = /^INV-([a-z0-9][a-z0-9-]{1,62})-(\d{4})-(\d{5,})$/;

/** The number as shown on an invoice: the issuer, the year and the
 * running number, at least five digits wide.
 * `INV-operator-own-2026-00042`. */
export function marketingInvoiceNumberShown(n: {
  issuer: string; year: number; number: number;
}): string {
  return `INV-${n.issuer}-${n.year}-${String(n.number).padStart(5, "0")}`;
}

/** Reads a shown number back into issuer, year and running number, or
 * `null` when the text is not one. It undoes the function above. */
export function marketingInvoiceNumberParse(shown: string): {
  issuer: string; year: number; number: number;
} | null {
  const m = SHOWN.exec(shown);
  if (!m) return null;
  const number = Number(m[3]);
  if (!Number.isSafeInteger(number) || number < 1) return null;
  return { issuer: m[1] as string, year: Number(m[2]), number };
}

/** The year in Dubai, four hours ahead of UTC all year. */
const gulfYear = (instant: string) =>
  new Date(Date.parse(instant) + 4 * 3_600_000).getUTCFullYear();

/** One invoice number, issued to one charge. The issuer is the
 * operator's own client slug (`operatorClient` in the operator
 * settings). Key: (issuer, year, number); a second key: the charge, so
 * that a charge has one number. The store must hold the first key as
 * unique, and the record is never changed after it is made. */
export const MarketingInvoiceNumber = z.strictObject({
  issuer: z.string().regex(ISSUER),
  year: z.number().int().min(2000).max(2999),
  number: z.number().int().min(1),
  charge: MarketingId,
  client: MarketingClientId,
  issuedAt: Timestamp,
}).refine((n) => gulfYear(n.issuedAt) === n.year,
  { message: "the year is the year it was issued", path: ["year"] });
export type MarketingInvoiceNumber = z.infer<typeof MarketingInvoiceNumber>;
