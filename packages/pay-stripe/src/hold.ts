// Stripe holds a card payment with `capture_method=manual` (LEDGER
// 4nq). Written from Stripe's own pages, read 2026-12-17:
//   https://docs.stripe.com/payments/place-a-hold-on-a-payment-method
//     (manual capture on a Checkout Session; capture the session's
//      PaymentIntent; "cancel the PaymentIntent" to let a hold go;
//      an online card hold lasts 7 days, Visa merchant-initiated 4 days
//      18 hours; after that the funds are released and it is cancelled)
//   https://docs.stripe.com/api/payment_intents/capture
//   https://docs.stripe.com/api/payment_intents/cancel
// The hold page is made by the same session address and form as a paid
// order, so it carries the same seller and invoice fields.
// Not found on the pages read: the `payment_status` a held session
// shows. So a held event is told by our own `metadata[hold]=1`, and the
// capture itself, which Stripe refuses unless the intent is
// `requires_capture`, is the check that money is held.
import {
  MARKETING_HOLD_WINDOW_DAYS, refuse, type CheckoutInput,
  type MarketingHoldCode, type MarketingHoldEvent, type MarketingHoldPort,
  type MarketingHoldRef, type R, type Refused,
} from "@payroll/marketing-signup";
import {
  API, asObj, SESSION_URL, sessionForm, signatureOk, VERSION, type Http,
  type HttpResponse, type StripeOptions,
} from "./index";

/** The form of a hold: the same page, authorising only. */
export function holdForm(i: CheckoutInput): string {
  const f = new URLSearchParams(sessionForm(i));
  f.set("payment_intent_data[capture_method]", "manual");
  f.set("metadata[hold]", "1");
  f.set("metadata[request]", i.period);
  return f.toString();
}

/** The hold event of a verified body, or a refusal. */
export function holdEventOf(body: string):
R<{ event: MarketingHoldEvent }, MarketingHoldCode> {
  let e: Record<string, unknown>;
  try { e = asObj(JSON.parse(body)); } catch {
    return refuse("bad-event", "The call-back is not JSON.");
  }
  const o = asObj(asObj(e.data).object), meta = asObj(o.metadata);
  const kind = e.type === "checkout.session.completed" ? "held"
    : e.type === "checkout.session.expired" ? "expired" : null;
  if (!kind || meta.hold !== "1") {
    return refuse("not-for-us", "Not a held request.");
  }
  const ref = o.payment_intent;
  if (typeof e.id !== "string" || typeof o.id !== "string"
    || typeof meta.client !== "string" || typeof meta.request !== "string"
    || !Number.isSafeInteger(o.amount_total)
    || typeof o.currency !== "string"
    || (kind === "held" && typeof ref !== "string")) {
    return refuse("bad-event", "The session lacks our fields.");
  }
  return { ok: true, event: { id: e.id, kind, session: o.id,
    client: meta.client, request: meta.request,
    amount: o.amount_total as number, currency: o.currency.toUpperCase(),
    ref: typeof ref === "string" ? ref : "" } };
}

const failed = (res: HttpResponse): Refused<MarketingHoldCode> => {
  let msg: unknown;
  try { msg = asObj(asObj(JSON.parse(res.body)).error).message; } catch {
    /* data only */
  }
  return refuse("provider-refused", typeof msg === "string"
    ? msg.slice(0, 300) : `Stripe answered ${res.status}.`);
};

export function stripeHold(o: StripeOptions, http: Http):
MarketingHoldPort {
  const call = async (path: string, key: string, body: string,
    idem: string): Promise<R<object, MarketingHoldCode>> => {
    let res: HttpResponse;
    try {
      res = await http({ method: "POST", url: `${API}${path}`, body,
        headers: { "authorization": `Bearer ${key}`,
          "content-type": "application/x-www-form-urlencoded",
          "idempotency-key": idem,
          "stripe-version": o.version ?? VERSION } });
    } catch {
      return refuse("timeout", "Stripe did not answer.");
    }
    return res.status >= 200 && res.status < 300 ? { ok: true }
      : failed(res);
  };
  const withKey = async (f: (k: string) => Promise<R<object,
    MarketingHoldCode>>) => {
    const key = await o.key();
    return key ? f(key) : refuse("not-connected",
      "No Stripe secret key is stored.");
  };
  const intent = (ref: string) => /^pi_[A-Za-z0-9_]{6,100}$/.test(ref);
  return {
    windowDays: MARKETING_HOLD_WINDOW_DAYS.stripe,
    async createHold(i) {
      const key = await o.key();
      if (!key) return refuse("not-connected", "No Stripe secret key.");
      let res: HttpResponse;
      try {
        res = await http({ method: "POST",
          url: SESSION_URL, body: holdForm(i),
          headers: { "authorization": `Bearer ${key}`,
            "content-type": "application/x-www-form-urlencoded",
            "idempotency-key": i.idempotencyKey,
            "stripe-version": o.version ?? VERSION } });
      } catch {
        return refuse("timeout", "Stripe did not answer.");
      }
      const j = asObj(safe(res.body));
      return res.status < 300 && typeof j.id === "string"
        && typeof j.url === "string" ? { ok: true, session: j.id,
          url: j.url } : failed(res);
    },
    async verifyHold(body, signature, nowMs) {
      const secret = await o.webhookSecret();
      if (!secret) return refuse("not-connected", "No signing secret.");
      if (!signatureOk({ body, header: signature, secret, nowMs,
        toleranceSecs: o.toleranceSecs ?? 300 })) {
        return refuse("bad-signature", "The call-back is not signed.");
      }
      return holdEventOf(body);
    },
    capture: (i: MarketingHoldRef) => withKey(async (k) => !intent(i.ref)
      ? refuse("bad-input", "Not a PaymentIntent reference.")
      : call(`/v1/payment_intents/${i.ref}/capture`, k,
        new URLSearchParams({ amount_to_capture: String(i.amount) })
          .toString(), i.idempotencyKey)),
    release: (i: MarketingHoldRef) => withKey(async (k) => !intent(i.ref)
      ? refuse("bad-input", "Not a PaymentIntent reference.")
      : call(`/v1/payment_intents/${i.ref}/cancel`, k, "",
        i.idempotencyKey)),
  };
}

const safe = (s: string): unknown => {
  try { return JSON.parse(s); } catch { return {}; }
};
