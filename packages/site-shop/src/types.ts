// The shop's shapes. Money is whole fils of AED: UAE only (LEDGER 4fq),
// so no other currency exists here. A price is the client's own word
// (LEDGER 4ro): it carries who stated it and when, and the shop has no
// way to make one up.

export type Lang = "en" | "ar";
export type Text = { en: string; ar: string };

/** The seven emirates; a delivery goes to one of them and nowhere else. */
export const EMIRATES = [
  "abu-dhabi", "dubai", "sharjah", "ajman", "umm-al-quwain",
  "ras-al-khaimah", "fujairah",
] as const;
export type Emirate = (typeof EMIRATES)[number];

/** A price as the client gave it, from their own sheet or form. */
export type ClientPrice = {
  fils: number;
  statedBy: "client";
  /** ISO date the client gave or last confirmed it. */
  statedAt: string;
};

export type Product = {
  id: string;
  name: Text;
  description: Text;
  price: ClientPrice;
  /** Units the client has; the shop never sells past it. */
  stock: number;
};

export type CartLine = { productId: string; qty: number };
export type Cart = { lines: CartLine[] };

/** The client's refund rule, in their words, with their window. */
export type RefundRule = {
  text: Text;
  /** Days after delivery a buyer may ask; 0 means no refunds. */
  windowDays: number;
  /** Product ids the client excludes (made to order, for example). */
  excluded: string[];
  statedBy: "client";
};

/** The client's own merchant account, from their secure form. */
export type Merchant = {
  /** An opaque reference to the account; never a key or a secret. */
  accountRef: string;
  ownedBy: "client";
  legalName: string;
};

export type Policy = {
  merchant: Merchant;
  refund: RefundRule;
  /** Delivery fee per emirate the client serves, in fils. */
  delivery: Partial<Record<Emirate, ClientPrice>>;
};

export type Buyer = {
  name: string;
  /** UAE mobile in international form, +9715XXXXXXXX. */
  phone: string;
  email?: string;
  emirate: Emirate;
  address: string;
};

export type OrderState =
  | "awaiting-payment" | "paid" | "fulfilled"
  | "refund-requested" | "refunded" | "cancelled";

export type Order = {
  id: string;
  lines: { productId: string; qty: number; unitFils: number }[];
  deliveryFils: number;
  totalFils: number;
  buyer: Buyer;
  merchantRef: string;
  state: OrderState;
  /** Paid in cash or by card at the door; no online page. */
  payment?: "on-delivery";
  confirmedAt?: string;
  confirmKey?: string;
  /** A hash of the connection it came from, to cap open orders. */
  from?: string;
  cancelledBy?: "shop" | "lapsed";
  /** The payment door's own reference; never card data. */
  payRef?: string;
  /** The door's hosted page for that reference. */
  payUrl?: string;
  placedAt: string;
  paidAt?: string;
  deliveredAt?: string;
  /** The cancelled order's stock has been put back. */
  stockReleased?: boolean;
};

export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; code: string; reason: string };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const fail = <T = never>(code: string, reason: string): Result<T> =>
  ({ ok: false, code, reason });
