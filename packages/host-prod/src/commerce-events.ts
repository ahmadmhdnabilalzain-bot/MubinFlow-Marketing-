// A signed event from a client's own Stripe account. The body is only a
// pointer to an order: whether money came is asked of Stripe, so a
// repeated or a late event changes nothing.
import { shopEventOf, signatureOk } from "@payroll/marketing-pay-stripe";
import type { ProdHost } from "./build";
import { hookSecretOf } from "./commerce-pay";
import { readSettings } from "./commerce-settings";
import {
  askDoor, doorOf, ordersOf, type CommerceDeps,
} from "./commerce-shop";

/** Stripe's page: 300 seconds is the usual tolerance. */
const TOLERANCE_SECS = 300;

/** The status to answer with: 2xx says it need not be sent again. */
export async function shopEvent(h: ProdHost, deps: CommerceDeps,
  client: string, body: string, signature: string): Promise<number> {
  const s = await readSettings(h, client);
  const secret = s?.shop ? await hookSecretOf(h, client) : null;
  if (!s?.shop || !secret) return 404;
  if (!signatureOk({ body, header: signature, secret, nowMs: h.time.ms(),
    toleranceSecs: TOLERANCE_SECS })) return 400;
  const event = shopEventOf(body);
  if (!event || event.client !== client) return 200;
  const order = await ordersOf(h, client).get(event.order);
  if (!order || order.payRef !== event.session) return 200;
  const door = await doorOf(h, deps, client, s);
  return door && await askDoor(h, client, door, order.id) ? 200 : 503;
}
