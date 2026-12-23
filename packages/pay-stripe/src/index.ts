// Stripe Checkout as the payment port's real adapter. Written from
// Stripe's own pages, read 2026-12-07:
//   https://docs.stripe.com/api/checkout/sessions/create
//   https://docs.stripe.com/api/checkout/sessions/object
//   https://docs.stripe.com/api/invoices/retrieve
//   https://docs.stripe.com/api/authentication
//   https://docs.stripe.com/api/idempotent_requests
//   https://docs.stripe.com/webhooks
//   https://docs.stripe.com/checkout/fulfillment
//   https://docs.stripe.com/currencies
// The key goes in the header `Authorization: Bearer <key>` (the
// authentication page allows it) and never in an address. The page
// holding the card is Stripe's: no card number reaches the product.
// Create page fields used: invoice_creation[enabled] and
// invoice_creation[invoice_data][custom_fields][n][name|value] and
// [footer]; adaptive_pricing[enabled]; payment_intent_data
// [statement_descriptor_suffix]; metadata. The object page shows
// `invoice` (an id) on a session; the invoice page shows
// `hosted_invoice_url`.
// What Stripe answers is data. Not found on the pages read: the
// version header to pin for a UAE account, and recurring charges by
// subscription mode; each period here is one hosted page.
import { createHmac } from "node:crypto";
import {
  sameSignature, refuse, type CheckoutInput, type PayCode, type PayEvent,
  type PayPort, type R,
} from "@payroll/marketing-signup";
import { stripeHold } from "./hold";
import { expireSession, paidSessions } from "./paid-sessions";

export type HttpRequest = {
  method: "GET" | "POST" | "DELETE"; url: string;
  headers: Record<string, string>;
  body?: string;
};
export type HttpResponse = { status: number; body: string };
/** The seam: `fetch` live, a script in tests. May throw. */
export type Http = (r: HttpRequest) => Promise<HttpResponse>;

export type StripeOptions = {
  /** The API key, from the Secrets port; null when none is stored. */
  key: () => Promise<string | null>;
  /** The endpoint's signing secret (`whsec_...`), likewise. */
  webhookSecret: () => Promise<string | null>;
  http?: Http;
  /** Seconds a call-back may be old; 300 is the page's default. */
  toleranceSecs?: number;
  /** The `Stripe-Version` value; the create page shows this one. */
  version?: string;
};

export const API = "https://api.stripe.com";
/** The one address a session is made at (the legal name rule, 4mf). */
export const SESSION_URL = `${API}/v1/checkout/sessions`;
/** Names of the secrets a host must store. */
export const KEY_NAME = "stripe-api-key";
export const WEBHOOK_NAME = "stripe-webhook-secret";
/** The create page's example version, read 2026-12-07. */
export const VERSION = "2026-11-18.endive";
/** The currencies page: the least AED a card payment may be. */
const MIN_FILS = 200;

export const liveHttp: Http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    redirect: "error", ...(r.body ? { body: r.body } : {}) });
  return { status: res.status, body: (await res.text()).slice(0, 2_000_000) };
};

/** The seller named on every invoice (LEDGER 4mf): one set, here. */
export const SELLER = {
  name: "quotesdone technologies", licence: "1633275",
  authority: "Dubai DET", product: "MubinFlow",
  /** Shown on the card statement after the Stripe prefix. */
  statement: "MUBINFLOW",
} as const;
const SELLER_LICENCE = `${SELLER.authority} licence ${SELLER.licence}`;

/** Invoice fields: seller and licence as custom fields and footer.
 * No tax line is asked for (LEDGER 4j). */
function invoiceFields(f: URLSearchParams, order: string): void {
  const k = "invoice_creation[invoice_data]";
  f.set("invoice_creation[enabled]", "true");
  f.set(`${k}[custom_fields][0][name]`, "Seller");
  f.set(`${k}[custom_fields][0][value]`, SELLER.name);
  f.set(`${k}[custom_fields][1][name]`, "Licence");
  f.set(`${k}[custom_fields][1][value]`, SELLER_LICENCE);
  f.set(`${k}[footer]`,
    `${SELLER.name}, ${SELLER_LICENCE}. Product: ${SELLER.product}.`);
  f.set(`${k}[metadata][order]`, order);
}

/** The form body of a session: lines as `price_data` in AED. */
export function sessionForm(i: CheckoutInput): string {
  const f = new URLSearchParams();
  f.set("mode", "payment");
  f.set("success_url", i.successUrl);
  f.set("cancel_url", i.cancelUrl);
  f.set("client_reference_id", i.period);
  f.set("customer_email", i.email);
  f.set("metadata[client]", i.client);
  f.set("metadata[order]", i.period);
  f.set("metadata[period]", i.period);
  // The client pays in AED, so the margin is known in AED (LEDGER 4lt).
  f.set("adaptive_pricing[enabled]", "false");
  f.set("payment_intent_data[statement_descriptor_suffix]",
    SELLER.statement);
  invoiceFields(f, i.period);
  i.lines.forEach((l, n) => {
    const k = `line_items[${n}]`;
    f.set(`${k}[quantity]`, String(l.quantity));
    f.set(`${k}[price_data][currency]`, "aed");
    f.set(`${k}[price_data][unit_amount]`, String(l.unit));
    f.set(`${k}[price_data][product_data][name]`,
      `${SELLER.product} - ${l.description}`.slice(0, 250));
  });
  return f.toString();
}

export const asObj = (x: unknown): Record<string, unknown> =>
  x && typeof x === "object" ? x as Record<string, unknown> : {};

const KINDS: Record<string, PayEvent["kind"]> = {
  "checkout.session.completed": "paid",
  "checkout.session.async_payment_succeeded": "paid",
  "checkout.session.async_payment_failed": "failed",
  "checkout.session.expired": "expired",
};

/** The event of a verified Stripe body, or a refusal. A completed
 * session that is not yet paid is not an event for us. */
export function eventOf(body: string): R<{ event: PayEvent }, PayCode> {
  let e: Record<string, unknown>;
  try { e = asObj(JSON.parse(body)); } catch {
    return refuse("bad-event", "The call-back is not JSON.");
  }
  const kind = KINDS[String(e.type)];
  const o = asObj(asObj(e.data).object);
  const meta = asObj(o.metadata);
  if (meta.hold === "1") {
    return refuse("not-for-us", "A held request, not a paid order.");
  }
  if (!kind || typeof e.id !== "string" || typeof o.id !== "string") {
    return refuse("not-for-us", "An event this product does not act on.");
  }
  if (e.type === "checkout.session.completed"
    && o.payment_status !== "paid") {
    return refuse("not-for-us", "The session is not yet paid.");
  }
  // `order` is the name now; `period` serves events already made.
  const order = typeof meta.order === "string" ? meta.order : meta.period;
  if (typeof meta.client !== "string" || typeof order !== "string"
    || !Number.isSafeInteger(o.amount_total)
    || typeof o.currency !== "string") {
    return refuse("bad-event", "The session lacks our fields.");
  }
  return { ok: true, event: { id: e.id, kind, session: o.id,
    client: meta.client, period: order,
    amount: o.amount_total as number,
    currency: o.currency.toUpperCase(),
    ...(typeof o.invoice === "string" && o.invoice
      ? { invoice: { id: o.invoice } } : {}) } };
}

/** Checks `Stripe-Signature` (`t=..,v1=..`, v1 may repeat): HMAC
 * SHA-256 of `t.body` under the signing secret, and a timestamp
 * within the tolerance. */
export function signatureOk(i: {
  body: string; header: string; secret: string; nowMs: number;
  toleranceSecs: number;
}): boolean {
  const parts = i.header.split(",").map((p) => p.trim().split("="));
  const t = parts.find((p) => p[0] === "t")?.[1];
  const v1 = parts.filter((p) => p[0] === "v1").map((p) => p[1] ?? "");
  if (!t || !/^\d{1,12}$/.test(t) || v1.length === 0) return false;
  if (Math.abs(i.nowMs / 1000 - Number(t)) > i.toleranceSecs) return false;
  const want = createHmac("sha256", i.secret)
    .update(`${t}.${i.body}`).digest("hex");
  return v1.some((s) => sameSignature(want, s));
}

export function stripePay(o: StripeOptions): PayPort {
  const http = o.http ?? liveHttp;
  return {
    hold: stripeHold(o, http),
    paidSince: (sinceMs) => paidSessions(o, http, sinceMs),
    expire: (session) => expireSession(o, http, session),
    async create(i) {
      const key = await o.key();
      if (!key) return refuse("not-connected",
        `No secret named ${KEY_NAME} is stored.`);
      if (i.amount < MIN_FILS) return refuse("bad-input",
        "The sum is under the least a card payment may be.");
      let res: HttpResponse;
      try {
        res = await http({ method: "POST",
          url: `${API}/v1/checkout/sessions`, body: sessionForm(i),
          headers: { "authorization": `Bearer ${key}`,
            "content-type": "application/x-www-form-urlencoded",
            "idempotency-key": i.idempotencyKey,
            "stripe-version": o.version ?? VERSION } });
      } catch {
        return refuse("timeout", "Stripe did not answer.");
      }
      return created(res);
    },
    async verify(body, signature, nowMs) {
      const secret = await o.webhookSecret();
      if (!secret) return refuse("not-connected",
        `No secret named ${WEBHOOK_NAME} is stored.`);
      if (!signatureOk({ body, header: signature, secret, nowMs,
        toleranceSecs: o.toleranceSecs ?? 300 })) {
        return refuse("bad-signature", "The call-back is not signed.");
      }
      const r = eventOf(body);
      if (!r.ok || r.event.kind !== "paid" || !r.event.invoice) return r;
      return { ok: true, event: { ...r.event,
        invoice: await withUrl(r.event.invoice.id) } };
    },
  };
  /** The invoice's hosted page address; the id alone when Stripe
   * does not give one yet (the order keeps the id regardless). */
  async function withUrl(id: string): Promise<{ id: string; url?: string }> {
    const key = await o.key();
    if (!key) return { id };
    try {
      const res = await http({ method: "GET",
        url: `${API}/v1/invoices/${encodeURIComponent(id)}`,
        headers: { "authorization": `Bearer ${key}`,
          "stripe-version": o.version ?? VERSION } });
      const u = asObj(JSON.parse(res.body)).hosted_invoice_url;
      return res.status === 200 && typeof u === "string"
        && u.startsWith("https://") ? { id, url: u } : { id };
    } catch {
      return { id };
    }
  }
}

function created(res: HttpResponse): R<{ session: string; url: string },
PayCode> {
  let j: Record<string, unknown> = {};
  try { j = asObj(JSON.parse(res.body)); } catch { /* data only */ }
  if (res.status >= 200 && res.status < 300
    && typeof j.id === "string" && typeof j.url === "string") {
    return { ok: true, session: j.id, url: j.url };
  }
  // Stripe's own words, passed on as data under the port's code.
  const msg = asObj(j.error).message;
  return refuse("provider-refused", typeof msg === "string"
    ? msg.slice(0, 300) : `Stripe answered ${res.status}.`);
}

export { holdEventOf, holdForm, stripeHold } from "./hold";
export {
  registerShopHook, removeShopHook, SHOP_EVENTS, SHOP_KEY, shopDoor,
  shopEventOf, shopSessionForm, type HookCode,
} from "./shop";
export { TEST_KEY } from "./launch-gate";
export {
  choosePay, livePayOnly, PURPOSE, type PayChoice, type StripeSecrets,
} from "./secrets";
