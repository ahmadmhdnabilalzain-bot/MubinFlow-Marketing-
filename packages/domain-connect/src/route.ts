// The simplest grant that exists for the client's DNS provider (LEDGER
// 4mb): our Domain Connect template when the provider has onboarded
// it; else Cloudflare's scoped token from a pre-filled link; else the
// guide and "I have done this" (GoDaddy's delegate access is a person
// signing in, so no agent route); else the manual steps, written for
// that provider. The client never pastes a password here; the one
// exception is the assisted backup (LEDGER 4np, assisted-*.ts). Facts:
// see SOURCES.md (what was read, and what was left out).
import type { MarketingGrantMethod } from "@payroll/contract";
import { marketingStepAgent, type MarketingStepAgent }
  from "@payroll/marketing/marketing";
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
  /** True when our agent makes the changes itself (a token it holds,
   * or the provider applying our template); false when the client
   * makes them and tells us. */
  agentActs: boolean;
  /** The words of the button the client presses when they are done,
   * on a route where the client makes the changes. */
  confirm?: string;
  /** The agent that prepares this connection (LEDGER 4lx). */
  preparedBy: MarketingStepAgent;
};
export type RouteInput = {
  discovery: Discovery;
  /** The site host's records: the A address and the CNAME target. */
  records: { ip: string; cname: string };
  link: LinkContext;
  /** The address the provider's invite is sent to (our operations). */
  inviteTo: string;
};

/** The button's words on a route where the client does the work. */
export const MARKETING_DONE_BUTTON = "I have done this";
const prepared = () => marketingStepAgent("connection");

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
    "Paste the token into the secret field on the job page, never "
      + "into the chat."],
    guide: guideOf(i.discovery), agentActs: true, preparedBy: prepared(),
    note: "OAuth is not built; the token is the simplest grant now" };
}

/** GoDaddy: its Delegate Access is a person signing in, which our
 * agent cannot do, and its API tokens act as the account that made
 * them, for every domain on it, with no delegate form (GoDaddy's
 * developer pages, read 17 Dec 2026: see SOURCES.md). So the route is
 * the guide, and the client tells us when the records are made. */
function guideOnly(i: RouteInput): Route {
  const p = i.discovery.provider.name;
  return { method: "manual-steps", provider: p, agentActs: false,
    confirm: MARKETING_DONE_BUTTON, preparedBy: prepared(),
    steps: [`Open the ${p} set-up guide: it has your exact values.`,
      "Sign in to your account yourself and make the two records.",
      `Then press "${MARKETING_DONE_BUTTON}": we check the records and `
        + "the live site, and tell you what is still wrong."],
    guide: guideOf(i.discovery),
    note: `${p} gives an agent no way in that is limited to one domain: `
      + "the guide is the route" };
}

function manual(i: RouteInput): Route {
  const { ip, cname } = i.records;
  const s = registrarSteps(i.discovery.provider.name, { kind: "records",
    rows: [`A ${i.discovery.zone} -> ${ip}`,
      `CNAME www.${i.discovery.zone} -> ${cname}`] });
  return { method: "manual-steps", provider: s.registrar,
    steps: s.steps, note: s.report, guide: guideOf(i.discovery),
    agentActs: false, confirm: MARKETING_DONE_BUTTON,
    preparedBy: prepared() };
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
      guide: guideOf(d), agentActs: true, preparedBy: prepared(),
      steps: ["Press the link and sign in to your provider.",
        "Check the two records shown and press Approve."] };
  }
  if (d.provider.id === "cloudflare") return cloudflareToken(i);
  if (d.provider.id === "godaddy") return guideOnly(i);
  return manual(i);
}
