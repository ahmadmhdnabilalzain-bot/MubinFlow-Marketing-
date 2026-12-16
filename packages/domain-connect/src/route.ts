// The simplest grant that exists for the client's DNS provider (LEDGER
// 4mb): our Domain Connect template when the provider has onboarded
// it; else Cloudflare's scoped token from a pre-filled link; else the
// provider's delegate-access invite; else the manual steps, written for
// that provider. The client never pastes a password. Facts: see
// SOURCES.md (what was read, and what was left out).
import type { MarketingGrantMethod } from "@payroll/contract";
import { registrarSteps } from "@payroll/marketing-site-deploy";
import type { Discovery } from "./discover";
import { marketingGrantLink, type LinkContext } from "./link";
import { MARKETING_TEMPLATE } from "./template";

const guideOf = (d: Discovery) => d.offer.now.find((o) => o.guide)?.guide
  ?? "guide needed";

export type Route = {
  method: MarketingGrantMethod; provider: string;
  /** The link the client presses, when there is one. */
  url?: string; pending?: ReturnType<typeof marketingGrantLink>["pending"];
  steps: string[]; note: string;
  /** The set-up guide's id, or "guide needed for <provider>". */
  guide: string;
};
export type RouteInput = {
  discovery: Discovery;
  /** The site host's records: the A address and the CNAME target. */
  records: { ip: string; cname: string };
  link: LinkContext;
  /** The address the provider's invite is sent to (our operations). */
  inviteTo: string;
};

const TOKEN_NAME = "Website hosting (expires)";
const DNS_EDIT = JSON.stringify([{ key: "dns", type: "edit" }]);

function cloudflareToken(i: RouteInput): Route {
  const q = new URLSearchParams({ permissionGroupKeys: DNS_EDIT,
    accountId: "*", zoneId: "all", name: TOKEN_NAME });
  return { method: "scoped-token", provider: "Cloudflare",
    url: `https://dash.cloudflare.com/profile/api-tokens?${q}`,
    steps: ["Press the link: Cloudflare opens a token form already "
      + "filled in with DNS edit only.",
    `In the form, pick only ${i.discovery.zone} as the zone.`,
    "Set an end date (24 hours is enough), then create the token.",
    "Paste the token into our secure form, never into the chat."],
    guide: guideOf(i.discovery),
    note: "OAuth is not built; the token is the simplest grant now" };
}

function delegate(i: RouteInput): Route {
  const p = i.discovery.provider.name;
  return { method: "delegate-invite", provider: p,
    steps: [`Sign in to ${p} yourself and open the Delegate Access page `
      + "(account.godaddy.com/access).",
    "Under People who can access my account, select Invite to Access.",
    `Enter our name and this email: ${i.inviteTo}.`,
    "Choose an access level, then select Invite. GoDaddy emails us.",
    "Tell us in the chat when it is sent. You can change our access or "
      + "remove us at any time."],
    guide: guideOf(i.discovery),
    note: "GoDaddy Delegate Access (help page read 16 Dec 2026)" };
}

function manual(i: RouteInput): Route {
  const { ip, cname } = i.records;
  const s = registrarSteps(i.discovery.provider.name, { kind: "records",
    rows: [`A ${i.discovery.zone} -> ${ip}`,
      `CNAME www.${i.discovery.zone} -> ${cname}`] });
  return { method: "manual-steps", provider: s.registrar,
    steps: s.steps, note: s.report, guide: guideOf(i.discovery) };
}

/** Picks the route; the Domain Connect link is built here too. */
export function marketingRoute(i: RouteInput): Route {
  const d = i.discovery;
  const dc = d.domainConnect;
  if (dc.settings?.urlSyncUX && dc.template === "supported") {
    const g = marketingGrantLink(d.zone, MARKETING_TEMPLATE,
      { ip: i.records.ip, cname: i.records.cname },
      { ...i.link, settings: dc.settings });
    return { method: "domain-connect", provider: d.provider.name,
      url: g.url, pending: g.pending, note: "one link, one approval",
      guide: guideOf(d),
      steps: ["Press the link and sign in to your provider.",
        "Check the two records shown and press Approve."] };
  }
  if (d.provider.id === "cloudflare") return cloudflareToken(i);
  if (d.provider.fallback === "delegate-invite") return delegate(i);
  return manual(i);
}
