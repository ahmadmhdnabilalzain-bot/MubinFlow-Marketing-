// Shared by the tests: made-up secrets and a scripted Telr. Nothing
// here makes a live call.
import { adviceCheck, telrPay, type Http, type HttpRequest } from "../src";

export const STORE = "12345";
export const AUTH = "auth-key-for-tests";
export const SECRET = "advice-secret-for-tests";
export const input = { client: "demo-bakery", period: "demo-2026-12",
  email: "a@b.test", idempotencyKey: "k1", amount: 10_500,
  successUrl: "https://x.test/ok", cancelUrl: "https://x.test/no",
  lines: [{ description: "Logo design", quantity: 2, unit: 5_000 },
    { description: "VAT 5%", quantity: 1, unit: 500 }] };

export const ok = (ref = "REF123456789") => ({ status: 200,
  body: JSON.stringify({ method: "create", order: { ref,
    url: `https://secure.telr.com/gateway/process.html?o=${ref}` } }) });

export function rig(reply: (r: HttpRequest) => ReturnType<Http> = async () =>
  ok(), extra: Partial<Parameters<typeof telrPay>[0]> = {}) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => { seen.push(r); return reply(r); };
  const pay = telrPay({ store: async () => STORE, authKey: async () => AUTH,
    webhookSecret: async () => SECRET, http, ...extra });
  return { pay, seen };
}

/** A signed advice, as Telr would post it. */
export function advice(over: Record<string, string> = {}, secret = SECRET):
string {
  const f = new URLSearchParams({ tran_store: STORE, tran_type: "sale",
    tran_class: "ecom", tran_test: "1", tran_ref: "040035754014",
    tran_prevref: "040035754014", tran_firstref: "040035754014",
    tran_currency: "AED", tran_amount: "105.00",
    tran_cartid: "demo-bakery.demo-2026-12.0123456789ab",
    tran_desc: "Logo design", tran_status: "A", tran_authcode: "078251",
    tran_authmessage: "Authorised", ...over });
  f.set("tran_check", adviceCheck(f, secret));
  return f.toString();
}
