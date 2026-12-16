// What the chat can offer this client for this domain: the working
// methods today, and what changes once a provider accepts our template.
// Nothing is promised that does not exist: a provider with no checked
// guide is named as "guide needed", not given a generic one.
import type { MarketingGrantMethod } from "@payroll/contract";
import { marketingGuideByNameServers } from "./guide";
import type { Provider } from "./providers";

export type Offer = {
  method: MarketingGrantMethod | "guide";
  /** The guide's id, or "guide needed for <provider>". */
  guide?: string;
  note: string;
};
export type MarketingOffer = {
  now: Offer[];
  /** Said plainly: what changes once our template is accepted. */
  afterTemplate: string;
};

export function marketingOffer(
  provider: Provider, nameServers: readonly string[], dcOffered: boolean,
): MarketingOffer {
  const g = marketingGuideByNameServers(nameServers);
  const label = provider.id === "other" ? (nameServers[0] ?? "this provider")
    : provider.name;
  const guide: Offer = { method: "guide",
    guide: g?.id ?? `guide needed for ${label}`,
    note: g ? "set-up guide with your exact values"
      : "no checked guide yet: one is built from the provider's help pages" };
  const now: Offer[] = [];
  if (provider.id === "cloudflare") now.push({ method: "scoped-token",
    note: "a token you create from our pre-filled link, DNS edit, expiring" });
  if (provider.id === "godaddy") now.push({ method: "delegate-invite",
    note: "GoDaddy's Delegate Access: you invite us, and can remove us" });
  now.push(guide);
  return { now, afterTemplate: dcOffered
    ? `${provider.name} offers Domain Connect: one link and one approval`
    : `${provider.name} has no Domain Connect: the methods above stay` };
}
