// Where the site is hosted (LEDGER 4lo): the agency asks once, during
// the build, and the code picks the connect path from the answer. A
// path names the adapter, what the client is asked for (nothing more
// than that path needs) and how: a secret goes only through the
// secure form (purpose `site-host`, see credential.ts). A host we have
// no adapter for falls back to DNS records the client or we set.
import { HOSTS, HOST_PURPOSE, type HostType } from "./hosts";

export const HOST_ANSWERS = ["cloudflare", "uae-registrar", "godaddy",
  "cpanel", "other", "none-yet"] as const;
export type HostAnswer = (typeof HOST_ANSWERS)[number];
export const DNS_HOLDERS = ["cloudflare", "godaddy", "uae-registrar",
  "host", "unknown"] as const;
export type DnsHolder = (typeof DNS_HOLDERS)[number];

/** What the job records about hosting (the contract's field). */
export type HostingAnswer = {
  host: HostAnswer; registrar: string; dnsHolder: DnsHolder;
};

export type DnsPath =
  | { kind: "api"; provider: "cloudflare" | "godaddy" }
  | { kind: "records"; by: "client" };

export type Ask = {
  what: string; fields: readonly string[]; where: string;
  /** A secret goes only through the secure form, never a message. */
  via: "secure-form" | "client-hand"; purpose?: typeof HOST_PURPOSE;
};

export type ConnectPath = {
  host: HostAnswer;
  /** The file adapter, or null when we have none for this host. */
  hostType: HostType | null;
  dns: DnsPath; asks: Ask[];
  /** True when no adapter fits: DNS records are all we can set. */
  fallback: boolean; notes: string[];
  /** No host yet (LEDGER 4qt): the site is handed over as a zip, and
   * the order is closed on our side. We never host and never buy. */
  zip: boolean; zipSteps: string[];
};

const FILE_HOST: Record<HostAnswer, HostType | null> = {
  cloudflare: "cloudflare", cpanel: "cpanel",
  // [unverified] shared hosting at these two is cPanel or an FTP
  // account; the probe (adapter.probe) confirms before anything is set.
  godaddy: "cpanel", "uae-registrar": "sftp", other: null,
  "none-yet": null,
};

const GODADDY_ASK: Ask = {
  what: "a GoDaddy API key and secret for this domain's DNS",
  fields: ["domain"], where: "GoDaddy developer portal, API Keys",
  via: "secure-form", purpose: HOST_PURPOSE };

function dnsPath(h: HostingAnswer): DnsPath {
  if (h.dnsHolder === "cloudflare") {
    return { kind: "api", provider: "cloudflare" };
  }
  if (h.dnsHolder === "godaddy") {
    return { kind: "api", provider: "godaddy" };
  }
  return { kind: "records", by: "client" };
}

function hostAsk(t: HostType): Ask {
  const f = HOSTS[t];
  return { what: `${f.grant} (${f.label})`, fields: f.fields,
    where: f.where, via: "secure-form", purpose: HOST_PURPOSE };
}

const RECORDS_ASK: Ask = {
  what: "the DNS records we give you, added at your own registrar",
  fields: [], where: "your registrar's DNS settings",
  via: "client-hand" };

const ZIP_STEPS = [
  "We give you the finished website as a zip file, with a note in "
  + "English and Arabic saying what is inside.",
  "This is your website. The guide folder shows, step by step, how to "
  + "put it online with your own domain name and hosting. For any "
  + "question, contact support.",
  "We never host your site, never buy anything for you and never "
  + "hold your payment."];

/** No host yet (LEDGER 4qt): the site goes out as a zip and the order
 * closes on our side. Nothing waits on the client getting a host; when
 * they have one, the same hosting answer connects it. */
function noneYet(h: HostingAnswer): ConnectPath {
  return { host: h.host, hostType: null, dns: dnsPath(h), asks: [],
    fallback: true, zip: true, zipSteps: ZIP_STEPS,
    notes: ["delivered as a zip; a follow-up reminds the client to "
      + "send the host when they have one"] };
}

/** The connect path for one hosting answer; a pure choice, no call. */
export function connectPath(h: HostingAnswer): ConnectPath {
  if (h.host === "none-yet") return noneYet(h);
  const hostType = FILE_HOST[h.host];
  const dns = dnsPath(h);
  const asks: Ask[] = [];
  const notes: string[] = [];
  if (hostType) asks.push(hostAsk(hostType));
  if (dns.kind === "api" && dns.provider === "godaddy") {
    asks.push(GODADDY_ASK);
    notes.push("GoDaddy may not offer the DNS API on this account; if it "
      + "refuses, the DNS records are given to the client instead");
  }
  // Cloudflare's one token already covers DNS edit and Pages.
  if (dns.kind === "records") asks.push(RECORDS_ASK);
  if (hostType === null) {
    notes.push("no adapter for this host: we set DNS records only, and "
      + "check that they resolve");
  }
  return { host: h.host, hostType, dns, asks, notes,
    fallback: hostType === null, zip: false, zipSteps: [] };
}
