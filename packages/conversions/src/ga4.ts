// GA4 Measurement Protocol. GA4 does not use an event id to keep one
// of two events: it de-duplicates a purchase by transaction_id, so the
// browser and the server must send the same one. Pass the client id
// and session id from the browser so the hit joins the same visit.
import { email, hashed, name, phoneDigits, alpha, postcode } from "./hash";
import type { Contact } from "./hash";
import { mayShareContact, type Consent } from "./consent";
import type { ConversionEvent } from "./event";

/** GA4 accepts events up to 72 hours old. */
export const GA4_MAX_AGE_S = 72 * 3600;

const NAMES: Record<ConversionEvent["name"], string> = {
  purchase: "purchase", lead: "generate_lead", add_to_cart: "add_to_cart",
  begin_checkout: "begin_checkout", view_content: "view_item",
  signup: "sign_up",
};

function userData(c: Contact) {
  const e = hashed(email(c.email, true));
  const p = phoneDigits(c.phone);
  const addr = {
    sha256_first_name: hashed(name(c.firstName)),
    sha256_last_name: hashed(name(c.lastName)),
    city: alpha(c.city) || undefined,
    region: alpha(c.state) || undefined,
    postal_code: postcode(c.postcode) || undefined,
    country: c.country?.trim().toUpperCase() || undefined,
  };
  const hasAddr = Object.values(addr).some((v) => v !== undefined);
  return Object.fromEntries(Object.entries({
    sha256_email_address: e ? [e] : undefined,
    sha256_phone_number: p ? [hashed(`+${p}`)] : undefined,
    address: hasAddr ? [addr] : undefined,
  }).filter(([, v]) => v !== undefined));
}

export function ga4Request(
  ev: ConversionEvent, consent: Consent,
  o: { measurementId: string; apiSecret: string },
) {
  const s = ev.signals;
  const params: Record<string, unknown> = {
    engagement_time_msec: 1,
    ...(s.gaSessionId ? { session_id: s.gaSessionId } : {}),
    ...(ev.value !== undefined ? { value: ev.value } : {}),
    ...(ev.currency ? { currency: ev.currency.toUpperCase() } : {}),
    ...(ev.transactionId ? { transaction_id: ev.transactionId } : {}),
    ...(ev.items.length ? { items: ev.items.map((i) => ({
      item_id: i.id, item_name: i.name, quantity: i.quantity,
      price: i.price,
    })) } : {}),
  };
  const share = mayShareContact(consent);
  const ud = share ? userData(ev.contact as Contact) : {};
  return {
    url: "https://www.google-analytics.com/mp/collect?" +
      `measurement_id=${encodeURIComponent(o.measurementId)}` +
      `&api_secret=${encodeURIComponent(o.apiSecret)}`,
    body: {
      client_id: s.gaClientId,
      timestamp_micros: ev.time * 1_000_000,
      consent: {
        ad_user_data: consent.ad_user_data.toUpperCase(),
        ad_personalization: consent.ad_personalization.toUpperCase(),
      },
      ...(Object.keys(ud).length ? { user_data: ud } : {}),
      events: [{ name: NAMES[ev.name], params }],
    },
  };
}
