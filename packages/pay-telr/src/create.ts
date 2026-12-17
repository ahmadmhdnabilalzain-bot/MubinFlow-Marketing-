// The hosted payment page: one JSON call that returns an address.
// Written from Telr's own pages, read 2026-12-11:
//   https://telr-api.readme.io/reference/payment-page.md (create)
//   https://telr-api.readme.io/reference/how-the-hosted-payment-page-works.md
// Every free check runs before the call; a refusal names what is
// missing and nothing is sent. The card is entered on Telr's page: no
// card number reaches the product.
import { createHash } from "node:crypto";
import {
  refuse, type CheckoutInput, type PayCode, type R,
} from "@payroll/marketing-signup";
import { liveHttp, type HttpResponse } from "./http";
import { majorOf } from "./money";
import {
  asObj, AUTH_NAME, scrub, STORE_NAME, tidy, type TelrOptions,
} from "./options";

export const API = "https://secure.telr.com/gateway/order.json";
/** Telr's limit on a cart ID, and on the description. */
const CART_MAX = 63;
const DESC_MAX = 63;
const SLUG = /^[A-Za-z0-9_-]{1,24}$/;

/** The cart ID carries who and which period, so a call-back can say
 * which order it is for: `client.period.<12 hex of the key>`. */
export function cartIdOf(i: CheckoutInput): string {
  const h = createHash("sha256").update(i.idempotencyKey).digest("hex");
  return `${i.client}.${i.period}.${h.slice(0, 12)}`;
}

const https = (u: string) => {
  try { return new URL(u).protocol === "https:"; } catch { return false; }
};

/** The free checks: what is wrong with the request, or null. */
export function missing(i: CheckoutInput, webhookUrl?: string):
string | null {
  if (!SLUG.test(i.client) || !SLUG.test(i.period)) {
    return "client and period must be 1 to 24 letters, digits, - or _.";
  }
  if (!i.idempotencyKey) return "an idempotency key is needed.";
  if (cartIdOf(i).length > CART_MAX) return "the cart ID is too long.";
  if (!Number.isSafeInteger(i.amount) || i.amount <= 0) {
    return "the sum must be a whole number of fils above nothing.";
  }
  const sum = i.lines.reduce((t, l) => t + l.quantity * l.unit, 0);
  if (i.lines.length === 0 || sum !== i.amount) {
    return "the lines do not add up to the sum asked.";
  }
  if (!https(i.successUrl) || !https(i.cancelUrl)) {
    return "the return addresses must be https.";
  }
  if (webhookUrl && !https(webhookUrl)) {
    return "the call-back address must be https.";
  }
  return null;
}

/** The JSON body of a session. Declined and cancelled both go back to
 * the cancel address: the shopper sees the same way out. */
export function sessionBody(i: CheckoutInput, o: {
  store: string; authKey: string; test: boolean; webhookUrl?: string;
  /** `auth` for a hold (LEDGER 4nq); absent: the store's own default. */
  trantype?: "auth";
}): string {
  const description = i.lines.map((l) => l.description).join(", ")
    .slice(0, DESC_MAX) || "Payment";
  return JSON.stringify({ method: "create", store: Number(o.store),
    authkey: o.authKey,
    order: { cartid: cartIdOf(i), test: o.test ? "1" : "0",
      amount: majorOf(i.amount), currency: "AED", description,
      ...(o.trantype ? { trantype: o.trantype } : {}) },
    return: { authorised: i.successUrl, declined: i.cancelUrl,
      cancelled: i.cancelUrl },
    ...(o.webhookUrl ? { webhooks: [{ url: o.webhookUrl }] } : {}) });
}

/** The order reference inside a hosted address (`?o=<ref>`). */
export function orderRefOf(url: string): string | null {
  try { return new URL(url).searchParams.get("o"); } catch { return null; }
}

export type Made = { session: string; url: string };

function answer(res: HttpResponse, secrets: string[]):
R<Made & { ref: string }, PayCode> {
  let j: Record<string, unknown> = {};
  try { j = asObj(JSON.parse(res.body)); } catch { /* data only */ }
  const order = asObj(j.order);
  const url = order.url, ref = order.ref;
  if (res.status === 200 && typeof url === "string"
    && typeof ref === "string" && https(url)
    && new URL(url).hostname.endsWith(".telr.com")) {
    return { ok: true, session: "", url, ref };
  }
  const e = asObj(j.error);
  const said = [e.message, e.note].filter(Boolean).map((x) => tidy(x))
    .join(": ");
  return refuse("provider-refused", scrub(said
    ? `Telr said: ${said}` : `Telr answered ${res.status}.`, secrets));
}

export async function createPage(o: TelrOptions, i: CheckoutInput,
  trantype?: "auth"):
Promise<R<Made & { ref: string }, PayCode>> {
  const [store, authKey] = await Promise.all([o.store(), o.authKey()]);
  if (!store || !authKey) return refuse("not-connected",
    `No secret named ${!store ? STORE_NAME : AUTH_NAME} is stored.`);
  if (!/^\d{1,10}$/.test(store)) return refuse("bad-input",
    "The store ID is not a number; nothing was sent.");
  const why = missing(i, o.webhookUrl);
  if (why) return refuse("bad-input", `Nothing was sent: ${why}`);
  const http = o.http ?? liveHttp;
  let res: HttpResponse;
  try {
    res = await http({ method: "POST", url: API, headers: {
      "content-type": "application/json", accept: "application/json" },
    body: sessionBody(i, { store, authKey, test: o.mode !== "live",
      ...(o.webhookUrl ? { webhookUrl: o.webhookUrl } : {}),
      ...(trantype ? { trantype } : {}) }) });
  } catch {
    return refuse("timeout", "Telr did not answer.");
  }
  const a = answer(res, [authKey]);
  return a.ok ? { ...a, session: cartIdOf(i) } : a;
}
