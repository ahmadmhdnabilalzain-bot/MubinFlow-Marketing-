// A client's own Stripe account behind their shop. The key is the
// client's; money goes to their account and never to ours. Written from
// Stripe's own pages, read 2026-12-23:
//   https://docs.stripe.com/api/checkout/sessions/create
//     (`expires_at`: 30 minutes to 24 hours after creation)
//   https://docs.stripe.com/api/checkout/sessions/object
//     (`status`: open, complete, expired; `payment_status`: paid,
//      unpaid, no_payment_required; `payment_intent` is an id)
//   https://docs.stripe.com/api/refunds/create
//     (an already refunded charge raises an error)
//   https://docs.stripe.com/api/webhook_endpoints/create
//     (the signing `secret` is returned by the creation only)
//   https://docs.stripe.com/api/idempotent_requests
//   https://docs.stripe.com/keys/permissions-reference
// A restricted key needs write on Checkout Sessions, on Charges and
// Refunds and on Webhook Endpoints.
import type {
  DoorRequest, DoorSession, DoorStatus, PayDoor,
} from "@payroll/marketing-site-shop";
import { API, asObj, liveHttp, VERSION, type Http } from "./index";

/** A secret or restricted key, never a publishable one. */
export const SHOP_KEY = /^(sk|rk)_(live|test)_[A-Za-z0-9]{8,}$/;
/** What the shop asks to be told. */
export const SHOP_EVENTS = [
  "checkout.session.completed", "checkout.session.expired",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
];
/** A page stays open this long at least; Stripe asks 30 minutes. */
const OPEN_SECS = 31 * 60;
/** Expiry is rounded up, so two calls for one order send one form. */
const STEP_SECS = 5 * 60;

type Reply = { status: number; json: Record<string, unknown> };
type Method = "GET" | "POST" | "DELETE";

async function call(http: Http, key: string, method: Method,
  path: string, form?: URLSearchParams, once?: string): Promise<Reply> {
  const res = await http({ method, url: `${API}${path}`,
    ...(form ? { body: form.toString() } : {}),
    headers: { "authorization": `Bearer ${key}`,
      "stripe-version": VERSION,
      ...(form ? { "content-type": "application/x-www-form-urlencoded" }
        : {}),
      ...(once ? { "idempotency-key": once } : {}) } });
  let json: Record<string, unknown> = {};
  try { json = asObj(JSON.parse(res.body)); } catch { /* data only */ }
  return { status: res.status, json };
}

export type ShopDoorOptions = {
  /** The opaque reference the order and the settings carry. */
  account: string;
  client: string;
  key: () => Promise<string | null>;
  now: () => number;
  http?: Http | undefined;
};

/** The session form: one line, the order's whole total in AED. */
export function shopSessionForm(o: ShopDoorOptions, req: DoorRequest,
  expires: number): URLSearchParams {
  const f = new URLSearchParams({ mode: "payment",
    success_url: `${req.returnUrl}?back=1`, cancel_url: req.returnUrl,
    client_reference_id: req.orderId, expires_at: String(expires),
    "adaptive_pricing[enabled]": "false",
    "metadata[client]": o.client, "metadata[order]": req.orderId,
    "payment_intent_data[metadata][order]": req.orderId,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "aed",
    "line_items[0][price_data][unit_amount]": String(req.amountFils),
    "line_items[0][price_data][product_data][name]":
      `${req.descriptor}: order ${req.orderId}`.slice(0, 250) });
  return f;
}

export function shopDoor(o: ShopDoorOptions): PayDoor {
  const http = o.http ?? liveHttp;
  const keyed = async () => {
    const k = await o.key();
    if (!k) throw new Error("no Stripe key for this client");
    return k;
  };
  const session = async (key: string, ref: string) => {
    const r = await call(http, key, "GET",
      `/v1/checkout/sessions/${encodeURIComponent(ref)}`);
    if (r.status !== 200) throw new Error(`Stripe answered ${r.status}`);
    return r.json;
  };
  return {
    account: () => o.account,
    async begin(req): Promise<DoorSession> {
      const expires = Math.ceil((o.now() / 1000 + OPEN_SECS) / STEP_SECS)
        * STEP_SECS;
      const r = await call(http, await keyed(), "POST",
        "/v1/checkout/sessions", shopSessionForm(o, req, expires),
        `shop-${o.client}-${req.orderId}-${expires}`);
      const { id, url } = r.json;
      if (r.status !== 200 || typeof id !== "string"
        || typeof url !== "string") {
        throw new Error(`Stripe answered ${r.status}`);
      }
      return { ref: id, url };
    },
    async status(ref): Promise<DoorStatus> {
      const s = await session(await keyed(), ref);
      if (asObj(s.metadata).client !== o.client) {
        throw new Error("the session is not this shop's");
      }
      if (s.payment_status === "paid") return "paid";
      return s.status === "expired" ? "failed" : "unpaid";
    },
    async refund(ref, amountFils) {
      const key = await keyed();
      const intent = (await session(key, ref)).payment_intent;
      if (typeof intent !== "string") return false;
      const r = await call(http, key, "POST", "/v1/refunds",
        new URLSearchParams({ payment_intent: intent,
          amount: String(amountFils) }), `refund-${ref}`);
      if (asObj(r.json.error).code === "charge_already_refunded") {
        return true;
      }
      return r.status === 200 && (r.json.status === "succeeded"
        || r.json.status === "pending");
    },
  };
}

export type HookCode = "bad-key" | "no-right" | "provider";

/** Registers our address on the client's account and gives the signing
 * secret Stripe shows once. The key must also read sessions. */
export async function registerShopHook(key: string, url: string,
  http: Http = liveHttp): Promise<{ ok: true; id: string; secret: string }
| { ok: false; code: HookCode }> {
  const no = (status: number) => ({ ok: false as const, code: status === 401
    ? "bad-key" as const : status === 403 ? "no-right" as const
      : "provider" as const });
  try {
    const read = await call(http, key, "GET",
      "/v1/checkout/sessions?limit=1");
    if (read.status !== 200) return no(read.status);
    const form = new URLSearchParams({ url });
    for (const e of SHOP_EVENTS) form.append("enabled_events[]", e);
    const made = await call(http, key, "POST", "/v1/webhook_endpoints", form);
    const { id, secret } = made.json;
    return made.status === 200 && typeof id === "string"
      && typeof secret === "string" ? { ok: true, id, secret }
      : no(made.status);
  } catch {
    return { ok: false, code: "provider" };
  }
}

/** Takes our address off the account. False: Stripe did not confirm. */
export async function removeShopHook(key: string, id: string,
  http: Http = liveHttp): Promise<boolean> {
  try {
    const r = await call(http, key, "DELETE",
      `/v1/webhook_endpoints/${encodeURIComponent(id)}`);
    return r.status === 200;
  } catch {
    return false;
  }
}

/** The order a verified body is about, or null when it is not ours.
 * Only a pointer: whether money came is asked of Stripe itself. */
export function shopEventOf(body: string):
{ session: string; client: string; order: string } | null {
  let e: Record<string, unknown>;
  try { e = asObj(JSON.parse(body)); } catch { return null; }
  const o = asObj(asObj(e.data).object), meta = asObj(o.metadata);
  return SHOP_EVENTS.includes(String(e.type)) && typeof o.id === "string"
    && typeof meta.client === "string" && typeof meta.order === "string"
    ? { session: o.id, client: meta.client, order: meta.order } : null;
}
