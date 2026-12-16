// The link the client presses (spec: "Synchronous Flow", apply URL
// `{urlSyncUX}/v2/domainTemplates/providers/{providerId}/services/
// {serviceId}/apply?domain=&host=&redirect_uri=&state=&<variables>`).
// Every link carries a fresh random `state`; the provider hands it back
// on the return address, and `marketingCheckReturn` refuses anything
// else: no state, a different state, a late return, a second use, an
// error from the provider, or a return to an address we did not give.
import { randomBytes, timingSafeEqual } from "node:crypto";
import type { DcSettings } from "./discover";
import { marketingSignLink } from "./sign";
import type { MarketingTemplate } from "./template";

export type LinkContext = {
  settings: Pick<DcSettings, "urlSyncUX">;
  /** Where the provider sends the client back to. */
  redirectUri: string;
  /** The sub-domain the site sits on; absent for the root. */
  host?: string;
  now: Date;
  /** How long the link is good for, in minutes. */
  validForMinutes: number;
  /** A seam for tests; the default is 16 random bytes. */
  random?: () => string;
  /** Our private key: the template requires signed links. */
  signing?: { privatePem: string; key?: string };
};
export type PendingGrant = {
  state: string; zone: string; host?: string | undefined;
  redirectUri: string;
  issuedAt: string; expiresAt: string; usedAt?: string;
};
export type GrantLink = { url: string; pending: PendingGrant };

const hex = () => randomBytes(16).toString("hex");

function within(uri: string, domain: string): boolean {
  const h = new URL(uri).hostname.toLowerCase();
  return h === domain || h.endsWith(`.${domain}`);
}

function checkParams(t: MarketingTemplate, p: Record<string, string>) {
  const keys = Object.keys(p).sort().join(",");
  if (keys !== [...t.variables].sort().join(",")) {
    throw new Error(`the template takes exactly: ${t.variables.join(", ")}`);
  }
}

/** The apply URL for one zone, and the record to check it against. */
export function marketingGrantLink(
  zone: string, template: MarketingTemplate,
  params: Record<string, string>, ctx: LinkContext,
): GrantLink {
  checkParams(template, params);
  const ux = ctx.settings.urlSyncUX;
  if (!ux || !ux.startsWith("https://")) {
    throw new Error("the provider has no https synchronous flow");
  }
  if (!within(ctx.redirectUri, template.redirectDomain)) {
    throw new Error("the return address is outside the template's domain");
  }
  const state = (ctx.random ?? hex)();
  const q = new URLSearchParams({ domain: zone });
  if (ctx.host) q.set("host", ctx.host);
  q.set("redirect_uri", ctx.redirectUri);
  q.set("state", state);
  for (const [k, v] of Object.entries(params)) q.set(k, v);
  if (!ctx.signing) throw new Error("the template needs a signed link");
  const unsigned = `${ux.replace(/\/$/, "")}/v2/domainTemplates/providers/`
    + `${template.providerId}/services/${template.serviceId}/apply?${q}`;
  const url = marketingSignLink(unsigned, ctx.signing.privatePem,
    ctx.signing.key);
  const issuedAt = ctx.now.toISOString();
  const expiresAt = new Date(ctx.now.getTime()
    + ctx.validForMinutes * 60_000).toISOString();
  return { url, pending: { state, zone, host: ctx.host,
    redirectUri: ctx.redirectUri, issuedAt, expiresAt } };
}

export type ReturnCheck =
  | { ok: true; pending: PendingGrant }
  | { ok: false; reason: "no-state" | "state-mismatch" | "expired"
    | "already-used" | "declined" | "wrong-address" };

const same = (a: string, b: string) => a.length === b.length
  && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Is this the client coming back from the link we gave? */
export function marketingCheckReturn(
  pending: PendingGrant, returned: string, now: Date,
): ReturnCheck {
  const u = new URL(returned);
  const base = new URL(pending.redirectUri);
  if (u.origin !== base.origin || u.pathname !== base.pathname) {
    return { ok: false, reason: "wrong-address" };
  }
  const state = u.searchParams.get("state");
  if (!state) return { ok: false, reason: "no-state" };
  if (!same(state, pending.state)) {
    return { ok: false, reason: "state-mismatch" };
  }
  if (pending.usedAt) return { ok: false, reason: "already-used" };
  if (now.getTime() > Date.parse(pending.expiresAt)) {
    return { ok: false, reason: "expired" };
  }
  if (u.searchParams.get("error")) return { ok: false, reason: "declined" };
  return { ok: true, pending: { ...pending, usedAt: now.toISOString() } };
}
