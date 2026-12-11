// The field rules a product feed is held to, for Google Merchant
// Center and Meta catalogues. Sources, each read 2026-12-10:
// - Google: support.google.com/merchants/answer/7052112 (product
//   data specification): id up to 50 characters; title up to 150;
//   description up to 5,000; availability in_stock, out_of_stock,
//   preorder, backorder; price numeric with an ISO 4217 code;
//   condition new, refurbished, used; link and image_link start
//   with http or https; brand up to 70; GTIN up to 14 digits per
//   value; images at least 500 by 500 pixels, enforced from
//   2027-01-31; preorder needs availability_date.
// - Meta: developers.facebook.com/docs/marketing-api/catalog/
//   reference: id up to 100; title up to 200; description up to
//   9,999; availability in stock, out of stock, preorder, available
//   for order, discontinued (Schema.org forms accepted); price a
//   number, a space and an ISO 4217 code, a period as the decimal
//   point, one currency per feed; images JPEG or PNG, at least
//   500 by 500 pixels and under 8 MB; brand up to 100.
// Meta labels its feed fields "Recommended" and Google labels them
// "Required", so a gap in a Meta field is a warning, in a Google
// field an error. Within the rules we hold: this is no claim that
// either platform will accept a feed.
export const MARKETING_FEED_TARGETS = ["google", "meta"] as const;
/** A catalogue a feed is checked against. */
export type MarketingFeedTarget = (typeof MARKETING_FEED_TARGETS)[number];

/** The currency each Gulf target country sells in. */
export const MARKETING_FEED_CURRENCY = { AE: "AED", SA: "SAR" } as const;

/** Limits and lists of one target. */
export type MarketingFeedRule = {
  required: readonly string[]; severity: "error" | "warning";
  idMax: number; titleMax: number; descriptionMax: number;
  brandMax: number; availability: readonly string[];
  conditions: readonly string[]; imageMin: number;
  imageMaxBytes: number | null; imageFrom: string | null;
};

/** The rule rows. */
export const MARKETING_FEED_RULES: Record<MarketingFeedTarget,
  MarketingFeedRule> = {
  google: {
    required: ["id", "title", "description", "link", "image_link",
      "price", "availability", "brand"],
    severity: "error", idMax: 50, titleMax: 150, descriptionMax: 5000,
    brandMax: 70,
    availability: ["in_stock", "out_of_stock", "preorder", "backorder"],
    conditions: ["new", "refurbished", "used"], imageMin: 500,
    imageMaxBytes: null, imageFrom: "2027-01-31",
  },
  meta: {
    required: ["id", "title", "description", "link", "image_link",
      "price", "availability", "brand"],
    severity: "warning", idMax: 100, titleMax: 200,
    descriptionMax: 9999, brandMax: 100,
    availability: ["in stock", "out of stock", "preorder",
      "available for order", "discontinued", "instock", "outofstock",
      "https://schema.org/instock", "https://schema.org/outofstock",
      "https://schema.org/preorder", "https://schema.org/discontinued"],
    conditions: ["new", "refurbished", "used", "used_like_new",
      "used_good", "used_fair", "cpo", "open_box_new"],
    imageMin: 500, imageMaxBytes: 8 * 1024 * 1024, imageFrom: null,
  },
};
