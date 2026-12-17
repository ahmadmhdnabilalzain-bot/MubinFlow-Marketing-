// Telr's hosted payment page as the payment port's second real
// adapter. Pages read are listed at the top of `create.ts`,
// `verify.ts` and `check.ts`. The key and the store go only in the
// request body Telr's page asks for, never in an address; the card is
// entered on Telr's page. Test mode unless the host says `live`.
import {
  refuse, type PayPort, type PayCode, type R,
} from "@payroll/marketing-signup";
import { checkOrder, type Checked } from "./check";
import { cartIdOf, createPage, orderRefOf } from "./create";
import { WEBHOOK_NAME, type TelrOptions } from "./options";
import { telrHold } from "./hold";
import { eventOf, signatureOk } from "./verify";

export type { Http, HttpRequest, HttpResponse } from "./http";
export { AUTH_NAME, STORE_NAME, WEBHOOK_NAME } from "./options";
export type { Mode, TelrOptions } from "./options";
export type { Checked, OrderState } from "./check";
export { cartIdOf, orderRefOf, API } from "./create";
export { holdEventOf, remoteBody, REMOTE } from "./hold";
export { adviceCheck, SIGNED_FIELDS } from "./verify";
export { majorOf, filsOf } from "./money";
export { chooseTelr, PURPOSE, type TelrSecrets } from "./secrets";

/** The port, and the second route the port has no room for: ask Telr
 * about an order when its call-back is late. */
export type TelrPay = PayPort & {
  /** The state of the order behind a hosted address. */
  check(url: string): Promise<R<Checked, PayCode>>;
};

export function telrPay(o: TelrOptions): TelrPay {
  const made = new Map<string, { session: string; url: string }>();
  return {
    hold: telrHold(o),
    async create(i) {
      const had = made.get(i.idempotencyKey);
      if (had) return { ok: true, ...had };
      const r = await createPage(o, i);
      if (!r.ok) return r;
      made.set(i.idempotencyKey, { session: r.session, url: r.url });
      return { ok: true, session: r.session, url: r.url };
    },
    /** The signature is in the body (`tran_check`); the argument the
     * port passes is not used. */
    async verify(body, _signature, _nowMs) {
      const secret = await o.webhookSecret();
      if (!secret) return refuse("not-connected",
        `No secret named ${WEBHOOK_NAME} is stored.`);
      const f = new URLSearchParams(body);
      if (!signatureOk(f, secret)) {
        return refuse("bad-signature", "The call-back is not signed.");
      }
      return eventOf(f, { store: await o.store(),
        mode: o.mode ?? "test" });
    },
    async check(url) {
      const ref = orderRefOf(url);
      return ref ? checkOrder(o, ref) : refuse("bad-input",
        "The address holds no order reference.");
    },
  };
}
