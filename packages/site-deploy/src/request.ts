// The secure access request (step 2) and the form it opens (step 3).
// The request is shown in the app, never sent by email or chat. It
// names what to create, where, for how long and how to take it away.
// A secret is never an input here: the form seals it under the purpose
// `site-host` and hands back only a reference.
import { marketingClientLine } from "@payroll/contract";
import { HOSTS, type HostType } from "./hosts";

export type AccessRequest = {
  hostType: HostType; purpose: "site-host";
  titleEn: string; bodyEn: string;
  /** Arabic wording: read from the gated store (4me); English while
   * its record is not filed. */
  titleAr: string; arStatus: "needs-attested-usage-check";
  fields: readonly string[]; expiresBy: string;
  ownerTick: string; secretVia: "secure-form-only";
};

/** Builds the request for one host type. `expiresBy` is an ISO date. */
export function buildAccessRequest(
  hostType: HostType, expiresBy: string,
): AccessRequest {
  const h = HOSTS[hostType];
  const broad = h.broad
    ? " This is the narrowest grant this host offers. We will advise you "
      + "to rotate or remove it at hand-over." : "";
  return { hostType, purpose: "site-host",
    titleEn: `Give us access to your ${h.label}`,
    bodyEn: `Please create ${h.grant}. You make it at: ${h.where}. `
      + `Set it to end by ${expiresBy}. Paste it only into the secure `
      + `form in the app, never in a message or an email. We use it to `
      + `set your site up; we never change who owns your domain, its `
      + `contacts, or transfer it. At hand-over we tell you exactly what `
      + `to delete.${broad}`,
    titleAr: marketingClientLine("hosting.access-title").ar,
    arStatus: "needs-attested-usage-check",
    fields: h.fields, expiresBy,
    ownerTick: "I own this account or I am authorised to give this access",
    secretVia: "secure-form-only" };
}
