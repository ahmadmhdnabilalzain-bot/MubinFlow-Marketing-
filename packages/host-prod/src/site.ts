// Site set-up on the client's own host (round 32): what the production
// host gives the site-deploy package. The client's host login and
// integration keys are sealed by the secure form under the purposes
// `site-host` and `site-integration` and opened for one call each; the
// host holds only the login of the protected staging copy. Off or
// without that login, the part says which secret is missing, and the
// tools that need a host say "not connected" (no dead end, 4ea).
import {
  fetchHttp, HOST_PURPOSE, withTimeout, type DeployOptions,
} from "@payroll/marketing-site-deploy";
import type { MarketingAdapterCapability, MarketingPorts }
  from "@payroll/marketing/marketing";
import type { HostConfig } from "./config";
import type { PartBook } from "./parts";
import type { Vault } from "./vault";

/** The purpose of a client's integration key (Shopify and the like). */
export const INTEGRATION_PURPOSE = "site-integration";

export type SiteWiring = {
  /** The options `withHost` takes; undefined while not connected. */
  deploy: DeployOptions | undefined;
  purposes: { host: string; integration: string };
};

export type SiteDeps = { config: HostConfig; parts: PartBook;
  vault: Vault; ports: Pick<MarketingPorts, "secrets">;
  adapter: MarketingAdapterCapability;
  http?: DeployOptions["http"] | undefined;
  sftp?: DeployOptions["sftp"] | undefined };

/** Reports the three site parts and builds the deploy options. */
export async function siteOf(d: SiteDeps): Promise<SiteWiring> {
  const c = d.config.site;
  const purposes = { host: HOST_PURPOSE, integration: INTEGRATION_PURPOSE };
  d.parts.on("site-runtime", "open tools only (Motion, Lenis, Three.js; "
    + "no GSAP); it ships inside each built site, nothing runs here");
  if (!c.on) {
    d.parts.off("site-host"); d.parts.off("site-integration");
    return { deploy: undefined, purposes };
  }
  const lacking = [c.reviewUserSecret, c.reviewPassSecret]
    .filter((n) => !d.vault.has(n)).map((n) => n ?? "(not named)");
  if (lacking.length > 0) {
    const why = "the staging login is missing: the secrets "
      + `${lacking.map((n) => `"${n}"`).join(", ")} are not stored`;
    d.parts.notConnected("site-host", why);
    d.parts.notConnected("site-integration", why);
    return { deploy: undefined, purposes };
  }
  const user = await d.vault.open(c.reviewUserSecret);
  const pass = await d.vault.open(c.reviewPassSecret);
  if (!user || !pass) {
    d.parts.notConnected("site-host", "the staging login does not open");
    d.parts.notConnected("site-integration", "the staging login does "
      + "not open");
    return { deploy: undefined, purposes };
  }
  d.parts.on("site-host", "sealed by the client's secure form, purpose "
    + HOST_PURPOSE + ", opened for one call");
  d.parts.on("site-integration", "sealed by the client's secure form, "
    + `purpose ${INTEGRATION_PURPOSE}, opened for one call`);
  return { purposes, deploy: { secrets: d.ports.secrets,
    // no call to a client's host is left to hang
    adapter: d.adapter, http: d.http ?? withTimeout(fetchHttp, 120_000),
    review: { user, pass }, ...(d.sftp ? { sftp: d.sftp } : {}) } };
}
