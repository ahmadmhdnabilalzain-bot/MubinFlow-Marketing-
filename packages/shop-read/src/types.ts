// What the shop reader gives back: one ClientProfile, every field of
// every product carrying the place it was read from.

export type Source = "shopify-json" | "woocommerce-api" | "json-ld"
  | "microdata" | "open-graph" | "page-text";

export type Availability = "in-stock" | "out-of-stock" | "pre-order"
  | "unknown";

export type Variant = {
  name: string; price: number | null; availability: Availability;
  sku: string | null;
};

export type Field = "name" | "category" | "price" | "currency"
  | "salePrice" | "availability" | "images" | "variants";

export type Product = {
  name: string | null; url: string; category: string | null;
  /** The regular price; `salePrice` is set only while on sale. */
  price: number | null; currency: string | null;
  salePrice: number | null; availability: Availability;
  images: string[]; variants: Variant[];
  /** Where each field was read from. */
  sources: Partial<Record<Field, Source>>;
};

export type OfferKind = "sale-price" | "banner" | "coupon"
  | "free-delivery";
export type Offer = { kind: OfferKind; text: string; page: string };

export type Network = "instagram" | "tiktok" | "facebook" | "x"
  | "youtube" | "snapchat" | "whatsapp";
export type SocialLink = {
  network: Network; url: string; page: string;
  from: "header" | "footer" | "page" | "json-ld";
};

export type Colour = { hex: string; share: number; pages: number };
export type BrandTokens = {
  colours: { hex: string; share: number }[];
  accent: string | null;
  headingFont: string | null; bodyFont: string | null;
};

export type CategoryRow = {
  name: string; count: number; inStock: number; outOfStock: number;
  preOrder: number; min: number | null; max: number | null;
};
export type Band = { from: number; to: number; count: number };

export type Method = "shopify-json" | "woocommerce-api" | "sitemap"
  | "crawl";

export type ClientProfile = {
  url: string; host: string; readAt: string; method: Method;
  /** True when a safety cap stopped the read before the end. */
  capped: boolean;
  counts: { total: number; inStock: number; outOfStock: number;
    preOrder: number; unknown: number; noPrice: number;
    onSale: number };
  currency: string | null;
  categories: CategoryRow[]; bands: Band[];
  products: Product[]; offers: Offer[]; social: SocialLink[];
  brand: { colours: Colour[]; headingFont: string | null;
    bodyFont: string | null; pages: string[] };
  notes: string[];
};

/** Reads brand tokens from one page: Chromium live, recorded in tests. */
export interface BrandReader {
  read(url: string): Promise<BrandTokens | null>;
}

export type Got = { status: number; finalUrl: string; body: string;
  type: string };

/** Gets one page: robots and one request a second kept live. */
export interface Fetcher {
  get(url: string): Promise<Got | null>;
}

export const MAX_PAGES = 2000;
