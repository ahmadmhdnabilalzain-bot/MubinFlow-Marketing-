// Asking Telr for an order's state: the second route when a call-back
// is late or lost. Read 2026-12-11:
//   https://telr-api.readme.io/reference/check-status-1.md
// The page shows the status as a code and text ("Pending" is 1) and
// the transaction's own status `A`; it does not list every code, so a
// state is read from the transaction when there is one and from the
// text when not, and anything else is `unknown`: ask again later.
import { refuse, type PayCode, type R } from "@payroll/marketing-signup";
import { API } from "./create";
import { liveHttp, type HttpResponse } from "./http";
import { filsOf } from "./money";
import {
  asObj, AUTH_NAME, scrub, STORE_NAME, tidy, type TelrOptions,
} from "./options";

export type OrderState = "paid" | "pending" | "failed" | "unknown";
export type Checked = { state: OrderState; amount: number | null;
  currency: string; cart: string; test: boolean };

function stateOf(order: Record<string, unknown>): OrderState {
  const t = asObj(order.transaction);
  const status = String(t.status ?? "");
  const type = String(t.type ?? "").toLowerCase();
  if (status === "A" && (type === "sale" || type === "capture")) {
    return "paid";
  }
  if (status === "A" || status === "H") return "pending";
  if (status) return "failed";
  const text = String(asObj(order.status).text ?? "").toLowerCase();
  return text === "pending" ? "pending" : "unknown";
}

export async function checkOrder(o: TelrOptions, ref: string):
Promise<R<Checked, PayCode>> {
  const [store, authKey] = await Promise.all([o.store(), o.authKey()]);
  if (!store || !authKey) return refuse("not-connected",
    `No secret named ${!store ? STORE_NAME : AUTH_NAME} is stored.`);
  if (!/^[A-Za-z0-9]{8,128}$/.test(ref)) return refuse("bad-input",
    "That is not an order reference.");
  let res: HttpResponse;
  try {
    res = await (o.http ?? liveHttp)({ method: "POST", url: API,
      headers: { "content-type": "application/json",
        accept: "application/json" },
      body: JSON.stringify({ method: "check", store: Number(store),
        authkey: authKey, order: { ref } }) });
  } catch {
    return refuse("timeout", "Telr did not answer; ask again soon.");
  }
  let j: Record<string, unknown> = {};
  try { j = asObj(JSON.parse(res.body)); } catch { /* data only */ }
  const order = asObj(j.order);
  if (res.status !== 200 || !order.ref) {
    const e = asObj(j.error);
    return refuse("provider-refused", scrub(`Telr said: ${tidy(
      [e.message, e.note].filter(Boolean).join(": ")
        || `status ${res.status}`)}`, [authKey]));
  }
  return { ok: true, state: stateOf(order),
    amount: filsOf(String(order.amount ?? "")),
    currency: String(order.currency ?? "").toUpperCase(),
    cart: String(order.cartid ?? ""), test: Number(order.test) === 1 };
}
