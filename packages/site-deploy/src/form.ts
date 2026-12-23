// The form's answer, checked before anything is sealed. Only the
// client owner submits; a team member may prepare it.
import { type Answer, ok, refuse } from "./answer";
import { HOSTS, isHostType, type HostType } from "./hosts";

export type FormAnswer = {
  hostType: HostType; submittedBy: "client-owner" | "client-member";
  ownerTick: boolean; expiresOn?: string;
  /** Non-secret facts, by field name. */
  facts: Record<string, string>;
  /** True when the grant is wider than the narrowest possible. */
  broad?: boolean;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
// A fact is a name or an address, never a key: a long unbroken run of
// token characters is refused so a secret cannot slip in as a fact.
const TOKENISH = /^[A-Za-z0-9_\-]{32,}$/;
/** Ids the hosts themselves print as long unbroken runs. */
const HEX32 = /^[0-9a-f]{32}$/i;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const IDS: Record<string, RegExp> = { accountId: HEX32, zoneId: HEX32,
  siteId: UUID };
// the last label may be written in punycode, as .امارات is
const NAME = new RegExp("^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+"
  + "([a-z]{2,63}|xn--[a-z0-9-]{2,59})$", "i");
const LOCAL = /\.(local|localhost|internal|lan|home|arpa)$/i;
const PRIVATE = new RegExp("^(0|10|127|169\\.254|192\\.168"
  + "|172\\.(1[6-9]|2\\d|3[01])|100\\.(6[4-9]|[7-9]\\d|1[01]\\d|12[0-7])"
  + "|22[4-9]|2[3-5]\\d)(\\.|$)");
const OCTET = "(25[0-5]|2[0-4]\\d|1?\\d?\\d)";
const IPV4 = new RegExp(`^(${OCTET}\\.){3}${OCTET}$`);

/** An address on the public internet: a domain name or a public IP. */
export function publicHost(h: string): boolean {
  if (IPV4.test(h)) return !PRIVATE.test(h);
  return NAME.test(h) && !LOCAL.test(h);
}

/** The secret is sent to these, so each must be a plain public one. */
function badAddress(facts: Record<string, string>): string | null {
  const host = facts["host"];
  if (host !== undefined && !publicHost(host)) return "host";
  const url = facts["siteUrl"];
  if (url === undefined) return null;
  if (!URL.canParse(url)) return "siteUrl";
  const u = new URL(url);
  return u.protocol === "https:" && !u.username && !u.password
    && publicHost(u.hostname) ? null : "siteUrl";
}

/** Free check before a secret is sealed or used. */
export function answerArgs(a: FormAnswer): Answer<{ facts: FormAnswer }> {
  if (!isHostType(a.hostType)) {
    return refuse("unknown-host", "that host type is not one we set up; "
      + "we will arrange a package for you to upload", "triage");
  }
  if (a.submittedBy !== "client-owner") {
    return refuse("owner-must-submit", "a team member may prepare the "
      + "form; the account owner submits it", "client");
  }
  if (!a.ownerTick) {
    return refuse("ownership-not-confirmed", "tick that you own the "
      + "account or are authorised to give this access", "client");
  }
  if (Object.entries(a.facts).some(([k, v]) => TOKENISH.test(v)
    && !IDS[k]?.test(v))) {
    return refuse("secret-in-fact", "a field holds something that looks "
      + "like a key; enter keys only in the secret box of the form",
    "client");
  }
  const missing = HOSTS[a.hostType].fields.filter((f) => !a.facts[f]);
  if (missing.length) {
    return refuse("fields-missing",
      `the form still needs: ${missing.join(", ")}`, "client");
  }
  const bad = badAddress(a.facts);
  if (bad) {
    return refuse("bad-address", `${bad} must be your host's public `
      + "address (a website address starts https://)", "client");
  }
  if (a.expiresOn !== undefined && !DATE.test(a.expiresOn)) {
    return refuse("bad-expiry", "the end date is not a date", "client");
  }
  return ok({ facts: a });
}
