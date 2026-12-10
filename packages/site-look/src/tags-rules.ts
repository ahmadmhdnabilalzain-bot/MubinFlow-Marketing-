// What a tag looks like on the wire: the hosts and paths each ad or
// analytics vendor loads its script from and sends its events to, so
// that a request can be named without running the vendor's code.
//
// Sources, with the date read (2026-12-10). The shapes of the vendors'
// own requests (Meta pixel `/tr?id=&ev=`, Google tag `gtag/js?id=` and
// `/g/collect?tid=`, TikTok `pixel/events.js?sdkid=`, Snapchat
// `scevent.min.js` and `tr.snapchat.com/p?pid=`) are as the vendors'
// public scripts have sent them; no vendor page was read for them in
// this unit, so a vendor change shows as a tag not named, never as a
// wrong claim. Tests use their own rules table on a local host.
export type Vendor = "meta" | "google" | "tiktok" | "snapchat";

/** One way of recognising a vendor's request. */
export type Rule = {
  vendor: Vendor;
  /** `script` loads the vendor's library; `event` sends a hit. */
  kind: "script" | "event";
  host: RegExp;
  path: RegExp;
  /** Query fields that carry the account id, in order of trust. */
  idFields: readonly string[];
  /** The query field that names the event, if there is one. */
  eventField?: string;
};

export const RULES: readonly Rule[] = [
  { vendor: "meta", kind: "script", host: /(^|\.)connect\.facebook\.net$/,
    path: /\/fbevents\.js$/, idFields: [] },
  { vendor: "meta", kind: "event", host: /(^|\.)facebook\.(com|net)$/,
    path: /^\/tr\/?$/, idFields: ["id"], eventField: "ev" },
  { vendor: "google", kind: "script",
    host: /(^|\.)googletagmanager\.com$/, path: /\/(gtag\/js|gtm\.js)$/,
    idFields: ["id"] },
  { vendor: "google", kind: "event",
    host: /(^|\.)(google-analytics|analytics\.google)\.com$/,
    path: /\/(g\/)?collect$/, idFields: ["tid"], eventField: "en" },
  { vendor: "google", kind: "event",
    host: /(^|\.)(doubleclick\.net|google\.com)$/,
    path: /\/(pagead\/(viewthrough)?conversion|ccm\/collect)/,
    idFields: ["tid", "id"] },
  { vendor: "tiktok", kind: "script", host: /(^|\.)tiktok\.com$/,
    path: /\/pixel\/(events|static\/main)\.js$/, idFields: ["sdkid"] },
  { vendor: "tiktok", kind: "event", host: /(^|\.)tiktok\.com$/,
    path: /\/api\/v\d+\/pixel/, idFields: ["pixel_code", "sdkid"],
    eventField: "event" },
  { vendor: "snapchat", kind: "script", host: /(^|\.)sc-static\.net$/,
    path: /\/scevent(\.min)?\.js$/, idFields: [] },
  { vendor: "snapchat", kind: "event", host: /(^|\.)snapchat\.com$/,
    path: /^\/(p|tr)\/?$/, idFields: ["pid"], eventField: "ev" },
];

/** A request named as one vendor's. */
export type Hit = { vendor: Vendor; kind: Rule["kind"]; id: string | null;
  event: string | null; address: string;
  /** Google's own consent signal on a hit (`gcs`), if it sent one. */
  consent: string | null };

/** Names one request, or null if it is nobody's we know. */
export function classify(address: string,
  rules: readonly Rule[] = RULES): Hit | null {
  let u: URL;
  try { u = new URL(address); } catch { return null; }
  for (const r of rules) {
    if (!r.host.test(u.hostname) || !r.path.test(u.pathname)) continue;
    const id = r.idFields.map((f) => u.searchParams.get(f))
      .find((v) => v !== null && v !== "") ?? null;
    const event = r.eventField ? u.searchParams.get(r.eventField) : null;
    return { vendor: r.vendor, kind: r.kind, id,
      event: event === "" ? null : event, address: address.slice(0, 300),
      consent: u.searchParams.get("gcs") };
  }
  return null;
}

/** Kinds of Google id, from the id's own prefix. */
export function googleKind(id: string) {
  if (/^GTM-/.test(id)) return "tag-manager" as const;
  if (/^G-/.test(id)) return "ga4" as const;
  if (/^(AW|DC)-/.test(id)) return "ads" as const;
  if (/^UA-/.test(id)) return "universal-analytics" as const;
  return "other" as const;
}
