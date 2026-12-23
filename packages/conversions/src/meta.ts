// Meta Conversions API: one event as the platform specifies it.
// The event id equals the browser pixel's eventID so Meta keeps one.
import { MARKETING_META_GRAPH_VERSION } from
  "@payroll/contract/meta-graph-version";
import {
  alpha, country, dobCompact, hashed, name, phoneDigits, postcode,
  email, type Contact,
} from "./hash";
import { mayShareContact, type Consent } from "./consent";
import type { ConversionEvent } from "./event";

const NAMES: Record<ConversionEvent["name"], string> = {
  purchase: "Purchase", lead: "Lead", add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout", view_content: "ViewContent",
  signup: "CompleteRegistration",
};
/** Meta drops events older than seven days. */
export const META_MAX_AGE_S = 7 * 86400;

function userData(c: Contact, ev: ConversionEvent, share: boolean) {
  const s = ev.signals;
  const h = share ? {
    em: hashed(email(c.email)), ph: hashed(phoneDigits(c.phone)),
    fn: hashed(name(c.firstName)), ln: hashed(name(c.lastName)),
    ct: hashed(alpha(c.city)), st: hashed(alpha(c.state)),
    zp: hashed(postcode(c.postcode)), country: hashed(country(c.country)),
    db: hashed(dobCompact(c.birthDate)), ge: hashed(c.gender ?? ""),
    external_id: hashed(c.externalId?.trim() ?? ""),
  } : {};
  return strip({
    ...h, client_ip_address: s.ip, client_user_agent: s.userAgent,
    fbp: s.fbp, fbc: s.fbc,
  });
}

function strip<T extends Record<string, unknown>>(o: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== ""),
  ) as Partial<T>;
}

export function metaEvent(ev: ConversionEvent, consent: Consent) {
  const share = mayShareContact(consent);
  const custom = strip({
    value: ev.value, currency: ev.currency?.toUpperCase(),
    order_id: ev.transactionId,
    content_ids: ev.items.length ? ev.items.map((i) => i.id) : undefined,
    content_type: ev.items.length ? "product" : undefined,
    contents: ev.items.length
      ? ev.items.map((i) => ({
        id: i.id, quantity: i.quantity, item_price: i.price,
      }))
      : undefined,
  });
  return {
    event_name: NAMES[ev.name], event_time: ev.time,
    event_id: ev.eventId, action_source: "website",
    event_source_url: ev.url,
    user_data: userData(ev.contact as Contact, ev, share),
    custom_data: custom,
  };
}

export function metaRequest(
  events: ConversionEvent[], consent: Consent,
  o: { pixelId: string; version?: string; testCode?: string },
) {
  const v = o.version ?? MARKETING_META_GRAPH_VERSION;
  return {
    url: `https://graph.facebook.com/${v}/${o.pixelId}/events`,
    body: strip({
      data: events.map((e) => metaEvent(e, consent)),
      test_event_code: o.testCode,
    }),
  };
}
