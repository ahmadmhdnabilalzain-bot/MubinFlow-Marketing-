// Telr holds with an `auth` transaction (LEDGER 4nq). Written from
// Telr's own pages, read 2026-12-17:
//   https://telr-api.readme.io/reference/payment-page.md
//     (the create call's optional `order.trantype`)
//   https://telr-api.readme.io/reference/transaction-types.md
//     (auth reserves funds; capture debits up to the auth; release lets
//      the reserved funds go; "void" cancels a sale or a refund, so a
//      hold is let go with a release, never a void)
//   https://telr-api.readme.io/reference/request-methods.md
//     (capture and release are follow-up calls to remote.xml, with no
//      card data: the page that took the card is Telr's)
//   https://telr-api.readme.io/reference/authorisation-response-1.md
//     (`<status>A</status>` is authorised, any other value is not)
// Not found on the pages read: how long an authorisation lasts, and
// whether the store's Remote API is on (Telr turns it on on request and
// gives the authentication key then). A refusal says so.
import {
  MARKETING_HOLD_WINDOW_DAYS, refuse, type MarketingHoldCode,
  type MarketingHoldEvent, type MarketingHoldPort, type MarketingHoldRef,
  type R,
} from "@payroll/marketing-signup";
import { createPage } from "./create";
import { liveHttp, type HttpResponse } from "./http";
import { filsOf, majorOf } from "./money";
import { AUTH_NAME, scrub, STORE_NAME, WEBHOOK_NAME, type TelrOptions }
  from "./options";
import { partsOf, signatureOk } from "./verify";

export const REMOTE = "https://secure.telr.com/gateway/remote.xml";
const xml = (s: string) => s.replace(/[<>&"']/g, "");

/** The remote request of a follow-up (capture or release). */
export function remoteBody(i: MarketingHoldRef, o: { store: string;
  authKey: string; test: boolean }, type: "capture" | "release"): string {
  return `<?xml version="1.0" encoding="UTF-8"?><remote>`
    + `<store>${xml(o.store)}</store><key>${xml(o.authKey)}</key>`
    + `<tran><type>${type}</type><class>ecom</class>`
    + `<currency>AED</currency><amount>${majorOf(i.amount)}</amount>`
    + `<ref>${xml(i.ref)}</ref><test>${o.test ? 1 : 0}</test></tran>`
    + `</remote>`;
}

/** Whether the answer says authorised: `<status>A</status>`. */
export const remoteOk = (res: HttpResponse): boolean =>
  res.status === 200 && /<status>\s*A\s*<\/status>/.test(res.body);

/** The hold event of a signed advice: an `auth` that is authorised is a
 * hold; a declined one fails. Anything else is not a hold. */
export function holdEventOf(f: URLSearchParams, o: { store: string | null;
  mode: "test" | "live" }): R<{ event: MarketingHoldEvent },
MarketingHoldCode> {
  const g = (k: string) => (f.get(k) ?? "").trim();
  const status = g("tran_status");
  if (g("tran_type").toLowerCase() !== "auth") {
    return refuse("not-for-us", "Not an authorisation.");
  }
  if (o.store && g("tran_store") !== o.store) {
    return refuse("bad-event", "The advice is for another store.");
  }
  if ((g("tran_test") === "1") !== (o.mode === "test")) {
    return refuse("not-for-us", "The advice's mode is not the setup's.");
  }
  const parts = partsOf(g("tran_cartid")), amount = filsOf(g("tran_amount"));
  if (!parts || amount === null || !g("tran_ref")) {
    return refuse("bad-event", "The advice lacks our fields.");
  }
  return { ok: true, event: { id: `${g("tran_ref")}:auth:${status}`,
    kind: status === "A" ? "held" : "failed", session: g("tran_cartid"),
    client: parts.client, request: parts.period, amount,
    currency: g("tran_currency").toUpperCase(), ref: g("tran_ref") } };
}

export function telrHold(o: TelrOptions): MarketingHoldPort {
  const follow = async (i: MarketingHoldRef, type: "capture" | "release"):
  Promise<R<object, MarketingHoldCode>> => {
    const [store, authKey] = await Promise.all([o.store(), o.authKey()]);
    if (!store || !authKey) return refuse("not-connected",
      `No secret named ${!store ? STORE_NAME : AUTH_NAME} is stored.`);
    if (!/^[A-Za-z0-9]{6,40}$/.test(i.ref) || !/^\d{1,10}$/.test(store)) {
      return refuse("bad-input", "A reference or the store is not valid.");
    }
    let res: HttpResponse;
    try {
      res = await (o.http ?? liveHttp)({ method: "POST", url: REMOTE,
        headers: { "content-type": "text/xml", accept: "text/xml" },
        body: remoteBody(i, { store, authKey, test: o.mode !== "live" },
          type) });
    } catch {
      return refuse("timeout", "Telr did not answer.");
    }
    return remoteOk(res) ? { ok: true } : refuse("provider-refused",
      scrub(`Telr did not authorise the ${type}: the store's Remote `
        + `API may be off (status ${res.status}).`, [authKey]));
  };
  return {
    windowDays: MARKETING_HOLD_WINDOW_DAYS.telr,
    async createHold(i) {
      const r = await createPage(o, i, "auth");
      return r.ok ? { ok: true, session: r.session, url: r.url } : r;
    },
    async verifyHold(body) {
      const secret = await o.webhookSecret();
      if (!secret) return refuse("not-connected",
        `No secret named ${WEBHOOK_NAME} is stored.`);
      const f = new URLSearchParams(body);
      if (!signatureOk(f, secret)) {
        return refuse("bad-signature", "The call-back is not signed.");
      }
      return holdEventOf(f, { store: await o.store(),
        mode: o.mode ?? "test" });
    },
    capture: (i) => follow(i, "capture"),
    release: (i) => follow(i, "release"),
  };
}
