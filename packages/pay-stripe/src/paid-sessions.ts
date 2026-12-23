// The sessions Stripe says are paid, read from Stripe itself, so that
// a call-back that never came loses no payment. Written from Stripe's
// own API reference (list Checkout Sessions: `status`, `created[gte]`,
// `limit`, `starting_after`, `has_more`; expire a Session).
import { refuse, type PayCode, type PayEvent, type R }
  from "@payroll/marketing-signup";
import {
  API, asObj, eventOf, KEY_NAME, VERSION, type Http, type StripeOptions,
} from "./index";

/** Pages of 100: enough for any week, and a pass always ends. */
const PAGES = 50;

export async function paidSessions(o: StripeOptions, http: Http,
  sinceMs: number): Promise<R<{ events: PayEvent[] }, PayCode>> {
  const key = await o.key();
  if (!key) return refuse("not-connected",
    `No secret named ${KEY_NAME} is stored.`);
  const events: PayEvent[] = [];
  let after = "";
  for (let page = 0; page < PAGES; page++) {
    const q = new URLSearchParams({ status: "complete", limit: "100",
      "created[gte]": String(Math.floor(sinceMs / 1000)),
      ...(after ? { starting_after: after } : {}) });
    let data: unknown[], more: boolean;
    try {
      const res = await http({ method: "GET",
        url: `${API}/v1/checkout/sessions?${q}`,
        headers: { "authorization": `Bearer ${key}`,
          "stripe-version": o.version ?? VERSION } });
      const j = asObj(JSON.parse(res.body));
      if (res.status !== 200 || !Array.isArray(j.data)) {
        return refuse("provider-refused", `Stripe answered ${res.status}.`);
      }
      data = j.data;
      more = j.has_more === true;
    } catch {
      return refuse("timeout", "Stripe did not answer.");
    }
    for (const s of data) {
      const r = eventOf(JSON.stringify({ type: "checkout.session.completed",
        id: `read:${String(asObj(s).id)}`, data: { object: s } }));
      if (r.ok) events.push(r.event);
    }
    after = String(asObj(data.at(-1)).id ?? "");
    if (!more || !after) return { ok: true, events };
  }
  console.error("paid sessions: the list was longer than one pass reads");
  return { ok: true, events };
}

/** Closes an open session. Stripe refuses one that is not open: an
 * expired one is closed already; a paid one is not. */
export async function expireSession(o: StripeOptions, http: Http,
  session: string): Promise<R<object, PayCode>> {
  const key = await o.key();
  if (!key) return refuse("not-connected",
    `No secret named ${KEY_NAME} is stored.`);
  const url = `${API}/v1/checkout/sessions/${encodeURIComponent(session)}`;
  const headers = { "authorization": `Bearer ${key}`,
    "stripe-version": o.version ?? VERSION };
  try {
    const res = await http({ method: "POST", url: `${url}/expire`,
      headers });
    if (res.status === 200) return { ok: true };
    const now = await http({ method: "GET", url, headers });
    return asObj(JSON.parse(now.body)).status === "expired" ? { ok: true }
      : refuse("provider-refused", "The page could not be closed.");
  } catch {
    return refuse("timeout", "Stripe did not answer.");
  }
}
