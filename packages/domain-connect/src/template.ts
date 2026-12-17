// Our Domain Connect template (spec: github.com/Domain-Connect/spec,
// "Domain Connect Spec Draft"; template format in its Template
// Definition section). The file in templates/ is what a provider
// would be given. It is NOT submitted to any provider: that is the
// owner's call. It holds an A and a CNAME for the site host and
// nothing else: no MX, TXT or NS, so mail can never be touched.
export type MarketingTemplate = {
  providerId: string; serviceId: string;
  /** The variables the template takes, in the records' own words. */
  variables: readonly string[];
  /** The only record types the template may write. */
  recordTypes: readonly string[];
  /** The only domain a return address may be on. */
  redirectDomain: string;
  /** Where our public key is published; links must be signed. */
  pubKeyDomain: string;
};

export const MARKETING_TEMPLATE: MarketingTemplate = {
  providerId: "mubinflow.ae",
  serviceId: "site-host",
  variables: ["ip", "cname"],
  recordTypes: ["A", "CNAME"],
  redirectDomain: "mubinflow.ae",
  pubKeyDomain: "mubinflow.ae",
};

export const MARKETING_TEMPLATE_FILE =
  "templates/mubinflow.ae.site-host.json";
