// The event-name checker against the taxonomy we hold
// (skills/measurement/event-taxonomy.md, verified 2026-12-06). Limits
// read from Google's "Event collection limits" page on 2026-12-10:
// event and parameter names 40 characters, 25 parameters per event,
// parameter values 100 characters (page_title 300, page_referrer
// 420, page_location 1,000). Reserved names and prefixes read from
// the Measurement Protocol reference the same day: the page bars
// `firebase_`, `ga_`, `google_` and a leading underscore for
// parameters; the stricter rule is used here, for events too.

/** One event of the taxonomy. */
export type MarketingEventRow = { name: string;
  kind: "recommended" | "custom" | "offline"; required: readonly string[] };

const rows = (kind: MarketingEventRow["kind"],
  list: [string, string[]?][]): MarketingEventRow[] =>
  list.map(([name, required]) => ({ name, kind, required: required ?? [] }));

/** The events the taxonomy holds, and what each must carry. */
export const MARKETING_EVENT_TAXONOMY: readonly MarketingEventRow[] = [
  ...rows("recommended", [["page_view"], ["generate_lead"], ["sign_up"],
    ["login"], ["search", ["search_term"]], ["view_item_list"],
    ["select_item"], ["view_item", ["currency", "value", "items"]],
    ["add_to_cart", ["currency", "value", "items"]],
    ["view_cart", ["currency", "value", "items"]],
    ["begin_checkout", ["currency", "value", "items"]],
    ["add_shipping_info", ["currency", "value", "items"]],
    ["add_payment_info", ["currency", "value", "items"]],
    ["purchase", ["currency", "value", "transaction_id", "items"]],
    ["refund", ["currency", "value", "transaction_id"]]]),
  ...rows("custom", [["view_service", ["service"]], ["form_start"],
    ["booking_start"], ["click_to_call"], ["call_connected", ["duration"]],
    ["chat_started"], ["chat_lead"], ["click_whatsapp"],
    ["booking_confirmed", ["service", "value"]]]),
  ...rows("offline", [["lead_qualified"], ["appointment_attended"],
    ["deal_won"]]),
];

const RESERVED_EVENTS = ["ad_activeview", "ad_reward", "adunit_exposure",
  "app_install", "app_store_refund", "firebase_campaign",
  "firebase_in_app_message_action", "firebase_in_app_message_dismiss",
  "firebase_in_app_message_impression", "first_open",
  "notification_receive"];
const RESERVED_PREFIX = ["firebase_", "ga_", "google_"];
const PERSONAL_NAMES = new RegExp("^(e_?mail|phone|mobile|name|"
  + "first_?name|last_?name|full_?name|address|eid|emirates_?id|"
  + "passport)$");
const LONG_VALUE: Record<string, number> = { page_title: 300,
  page_referrer: 420, page_location: 1000 };

/** One fault of an event. */
export type MarketingEventFault = { where: string; code: string;
  message: string };

/** What an event is, as the page would send it. */
export type MarketingEventCall = { name: string;
  params?: Record<string, unknown> };

function nameFaults(name: string, where: string, reserved: boolean):
  MarketingEventFault[] {
  const out: MarketingEventFault[] = [];
  const add = (code: string, message: string) =>
    out.push({ where, code, message });
  if (!/^[a-z][a-z0-9_]*$/.test(name)) add("not-snake-case", "use "
    + "lowercase snake_case: letters, digits and underscores, starting "
    + "with a letter");
  if (name.length > 40) add("too-long", "names are 40 characters or "
    + "fewer, or Analytics does not log them");
  if (reserved && RESERVED_PREFIX.some((p) => name.startsWith(p))) {
    add("reserved-prefix", "firebase_, ga_ and google_ are reserved");
  }
  return out;
}

function paramFaults(p: Record<string, unknown>): MarketingEventFault[] {
  const out: MarketingEventFault[] = [];
  const keys = Object.keys(p);
  if (keys.length > 25) out.push({ where: "params", code: "too-many",
    message: "an event carries 25 parameters at most" });
  for (const k of keys) {
    out.push(...nameFaults(k, k, true));
    if (k.startsWith("_")) out.push({ where: k, code: "reserved-prefix",
      message: "a parameter name does not start with an underscore" });
    if (PERSONAL_NAMES.test(k)) out.push({ where: k, code: "personal",
      message: "no personal data in a parameter" });
    const v = p[k];
    if (typeof v === "string" && v.length > (LONG_VALUE[k] ?? 100)) {
      out.push({ where: k, code: "value-too-long", message: "this value "
        + `is over ${LONG_VALUE[k] ?? 100} characters` });
    }
    if (typeof v === "string" && /@/.test(v)) out.push({ where: k,
      code: "personal", message: "this value looks like an email address" });
  }
  return out;
}

function carried(row: MarketingEventRow, p: Record<string, unknown>):
  MarketingEventFault[] {
  const out: MarketingEventFault[] = [];
  for (const k of row.required) {
    if (p[k] === undefined) out.push({ where: k, code: "missing-param",
      message: `${row.name} needs ${k}` });
  }
  if ("value" in p && typeof p.value !== "number") out.push({
    where: "value", code: "value-not-number", message: "value is a "
      + "number with no symbol or thousands separator" });
  if ("currency" in p && !/^[A-Z]{3}$/.test(String(p.currency))) {
    out.push({ where: "currency", code: "bad-currency",
      message: "currency is a three-letter code like AED" });
  }
  return out;
}

/** Checks one event against the taxonomy. An event the taxonomy does
 * not hold is a fault unless its name is in `plan`, the client's
 * measurement plan (rule 7: an event not in the plan is removed). */
export function marketingCheckEvent(call: MarketingEventCall,
  plan: readonly string[] = []):
  { ok: boolean; known: boolean; faults: MarketingEventFault[] } {
  const faults = nameFaults(call.name, "name", true);
  if (RESERVED_EVENTS.includes(call.name)) faults.push({ where: "name",
    code: "reserved", message: "this name is reserved by Analytics" });
  const p = call.params ?? {};
  faults.push(...paramFaults(p));
  const row = MARKETING_EVENT_TAXONOMY.find((e) => e.name === call.name);
  if (row) faults.push(...carried(row, p));
  else if (!plan.includes(call.name)) faults.push({ where: "name",
    code: "not-in-taxonomy", message: "not in the taxonomy or the "
      + "client's plan: add it to the measurement plan first" });
  return { ok: faults.length === 0, known: row !== undefined, faults };
}

const NOT_PRIMARY = ["page_view", "scroll", "user_engagement", "view_item",
  "view_item_list", "form_start", "booking_start"];

/** Checks which events are marked primary (key): one to three, and
 * not a page view, scroll or other signal on the way. */
export function marketingCheckPrimary(primary: readonly string[]):
  MarketingEventFault[] {
  const out: MarketingEventFault[] = [];
  if (primary.length < 1 || primary.length > 3) out.push({ where: "plan",
    code: "primary-count", message: "keep one to three primary "
      + "conversions per client" });
  for (const n of primary) {
    if (NOT_PRIMARY.includes(n)) out.push({ where: n,
      code: "weak-primary", message: "a signal on the way is secondary, "
        + "never primary" });
  }
  return out;
}
