// Reads made of a platform, counted against its quota, and the
// invoices a platform reported.
import { z } from "zod";
import { IsoDate, Money, Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingPeriod } from "./marketing-fields";
import { MarketingOperation } from "./marketing-product-connection";
import {
  MarketingClientId, MarketingPlatformId,
} from "./marketing-product-ids";
import { boundedData } from "./marketing-product-ids";

/** That a read was made of a platform, by which service. Key: its id.
 * Never changed; services count them against a quota together. */
export const MarketingPlatformRead = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  platform: MarketingPlatformId,
  operation: MarketingOperation,
  at: Timestamp,
  by: z.enum(["tool-host", "sync", "worker"]),
});
export type MarketingPlatformRead = z.infer<typeof MarketingPlatformRead>;

/** An invoice a platform issued for the client's advertising. Key:
 * the platform and `invoiceIdData`. A later read replaces it. */
export const MarketingPlatformInvoice = z.strictObject({
  client: MarketingClientId,
  platform: MarketingPlatformId,
  invoiceIdData: boundedData(200, "id"),
  period: MarketingPeriod,
  amount: Money,
  currency: z.string().regex(/^[A-Z]{3}$/),
  issuedOn: IsoDate,
  readAt: Timestamp,
});
export type MarketingPlatformInvoice =
  z.infer<typeof MarketingPlatformInvoice>;

/** The key an invoice is stored under: platform and invoice id. */
export function marketingPlatformInvoiceKey(
  i: { platform: string; invoiceIdData: string }): string {
  return `${i.platform}/${i.invoiceIdData}`;
}
