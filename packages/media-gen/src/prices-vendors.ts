// Prices of the vendors behind the order's other paid calls (LEDGER
// 4ro), each read on 2026-12-20 from the page named in its row. List
// prices in USD, except where a unit says otherwise. A plan fee that
// is spread over the emails or messages it includes is priced at full
// use, so a month's cost is never under-counted per call. Zernio and
// Meta spend are kept out of this table (LEDGER 4lh): see
// docs/cost/sources.md.
import type { PriceRow } from "./prices";

export type VendorTable = { provider: string; currency: "USD";
  readAt: string; rows: Readonly<Record<string, PriceRow>> };

const at = "2026-12-20";
const t = (provider: string, rows: Record<string, PriceRow>):
VendorTable => ({ provider, currency: "USD", readAt: at, rows });

const MG = "https://www.mailgun.com/pricing/";
const WA = "https://developers.facebook.com/documentation/"
  + "business-messaging/whatsapp/pricing";
const X = "https://docs.x.com/x-api/getting-started/pricing";
const ST = "https://stripe.com/en-ae/pricing";
const SC = "https://scrapecreators.com/pricing";
const S3 = "https://aws.amazon.com/s3/pricing/";

const wa = (micros: number, what: string): PriceRow => ({ micros,
  unit: `message (${what}), United Arab Emirates`, source: WA,
  note: "USD list rate, effective 2026-10-01, from the page's rate "
    + "sheet (USD list rates); rates effective 2027-01-01 are a "
    + "separate sheet, not read" });

export const VENDOR_PRICES: readonly VendorTable[] = [
  t("mailgun", {
    "basic-10k:email": { micros: 1500, unit: "email at full use of the "
      + "plan", source: MG, note: "USD 15 a month for 10,000 emails" },
    "foundation-50k:email": { micros: 700, unit: "email at full use of "
      + "the plan", source: MG, note: "USD 35 a month for 50,000 "
      + "emails; the page gives no overage price" },
    "scale-100k:email": { micros: 900, unit: "email at full use of the "
      + "plan", source: MG, note: "USD 90 a month for 100,000 emails" },
  }),
  t("whatsapp", {
    "ae:marketing": wa(57_600, "marketing"),
    "ae:utility": wa(15_700, "utility"),
    "ae:authentication": wa(15_700, "authentication"),
    "ae:authentication-international": wa(51_000,
      "authentication, international"),
    "ae:service": wa(15_700, "service, as the sheet lists it"),
  }),
  t("x", {
    "post-read": { micros: 5000, unit: "post read", source: X },
    "post-create": { micros: 15_000, unit: "post created", source: X },
    "post-create-url": { micros: 200_000, unit: "post created with a "
      + "URL", source: X },
    "dm-create": { micros: 15_000, unit: "direct message created",
      source: X },
  }),
  t("stripe", {
    "ae-card-domestic:share": { micros: 29_000, unit: "millionths of "
      + "the sale (2.9%), UAE domestic cards",
    source: ST, note: "plus AED 1.00 a successful transaction (a "
      + "dirham figure, not USD); international cards: not read" },
  }),
  t("scrapecreators", {
    "request": { micros: 1880, unit: "request (1 credit)", source: SC,
      note: "USD 1.88 per 1,000 at the 25,000 credit pack; USD 0.99 "
        + "per 1,000 at the 500,000 pack; empty results are billed" },
  }),
  t("s3", {
    "standard:gb-month": { micros: 23_000, unit: "GB a month, first "
      + "50 TB", source: S3, note: "the page's default region; the "
      + "region host-pg uses is set by its endpoint" },
    "put-copy-post-list:request": { micros: 5, unit: "request",
      source: S3, note: "USD 0.005 per 1,000" },
    "get:request": { micros: 0.4, unit: "request", source: S3,
      note: "USD 0.0004 per 1,000" },
  }),
];
