import { z } from "zod";
import {
  MARKETING_AD_SERVES,
  MARKETING_ARTIFACTS,
  MARKETING_PLATFORM_KIND,
  MARKETING_SERVICES,
  MarketingAdPlatformId,
  MarketingBudgets,
  MarketingClientId,
  MarketingContentChoice,
  MarketingContentKind,
  MarketingPeriod,
  MarketingPlatformId,
  MarketingScope,
  MarketingServiceId,
  marketingKindsWithoutCatalogue,
} from "@payroll/contract";
import { marketingPaidReason, marketingParse, marketingRefuse }
  from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFilsOf } from "./spend";

/** Every reason the scope is refused. */
export const MARKETING_SCOPE_CODES = ["invalid-input"] as const;
/** A reason the scope is refused. */
export type MarketingScopeCode = (typeof MARKETING_SCOPE_CODES)[number];

const Capability = z.object({
  platform: MarketingPlatformId,
  contentKind: z.string().optional(),
  offered: z.boolean(),
});
const Input = z.object({
  client: MarketingClientId,
  period: MarketingPeriod,
  /** Unset: no budget is entered yet, which is not a budget of zero. */
  budgets: MarketingBudgets.optional(),
  ticked: z.array(MarketingPlatformId),
  connections: z.array(z.object({
    platform: MarketingPlatformId, state: z.string() })),
  capabilities: z.array(Capability),
  choice: MarketingContentChoice,
  /** The sector's verdict on advertising, derived by the host from the
   * client's profile. Missing is unknown. */
  paidAdvertising: z.enum(["allowed", "prohibited", "unknown"])
    .default("unknown"),
  /** The client bought a website. Nothing stores a purchase yet, so the
   * host sets it; unset, the website service is out. */
  website: z.boolean().default(false),
  /** The services the client's paid orders include (the services of each
   * bought route in org/services.json). A service with no budget, platform
   * or part to read it from is in scope only when it is here (4ri: every
   * service is on offer, so being on offer is not being bought). */
  purchased: z.array(MarketingServiceId).default([]),
  /** The client's own product catalogue is linked (4c). Unset: not. */
  catalogueLinked: z.boolean().default(false),
}).superRefine((f, ctx) => {
  const seen = new Set<string>();
  f.connections.forEach((c, i) => {
    if (seen.has(c.platform)) {
      ctx.addIssue({ code: "custom", path: ["connections", i],
        message: "one connection for each platform" });
    }
    seen.add(c.platform);
  });
});
/** What the scope is read from. */
export type MarketingScopeInput = z.input<typeof Input>;

/** The scope of a client for a period, or why it is refused. */
export type MarketingScopeAnswer =
  | { ok: true; scope: MarketingScope }
  | MarketingRefusal<MarketingScopeCode>;

type Service = {
  id: MarketingServiceId;
  available: boolean;
  partOf?: MarketingServiceId;
  inScopeWhenAny?: readonly MarketingServiceId[];
  artifacts: readonly string[];
};
type Facts = z.output<typeof Input>;

const SERVICES = MARKETING_SERVICES as unknown as readonly Service[];

function linked(f: Facts): Set<string> {
  const ticked = new Set<string>(f.ticked);
  return new Set(f.connections.filter((c) => c.state === "linked"
    && ticked.has(c.platform)).map((c) => c.platform));
}

/** The ticked kinds a plan may use: a kind that needs a catalogue is
 * left out until one is linked (4c). */
function usableKinds(kinds: readonly MarketingContentKind[],
  catalogue: boolean): MarketingContentKind[] {
  const out = marketingKindsWithoutCatalogue(kinds, catalogue);
  return kinds.filter((k) => !out.includes(k));
}

/** True when a linked publishing platform offers a kind of content the
 * client's choice allows: advertising and measurement accounts carry
 * none. */
function carries(f: Facts): boolean {
  const on = linked(f);
  const kinds = f.choice.mode === "boxes"
    ? usableKinds(f.choice.kinds, f.catalogueLinked) : null;
  return f.capabilities.some((c) => c.offered && on.has(c.platform)
    && MARKETING_PLATFORM_KIND[c.platform] === "publishing"
    && c.contentKind !== undefined
    && (kinds === null || (kinds as string[]).includes(c.contentKind)));
}

const PRODUCT: ReadonlyMap<string, boolean> = new Map(
  MARKETING_ARTIFACTS.map((a) => [a.id, a.inProduct]));

/** A service whose every document is outside the product. */
function agencyOnly(s: Service): boolean {
  return s.artifacts.length > 0
    && s.artifacts.every((a) => PRODUCT.get(a) === false);
}

/** The one reason a service is out while no budget is entered. */
export const MARKETING_NO_BUDGET = "No budget is entered yet.";

function paidWhy(s: Service, f: Facts): string | null {
  const verdict = marketingPaidReason(f.paidAdvertising);
  if (verdict !== null) return verdict;
  if (marketingFilsOf(f.budgets?.boostingAndOthers ?? "0.00") <= 0) {
    return "The boosting budget is zero.";
  }
  const on = linked(f);
  const hit = MarketingAdPlatformId.options.some((p) =>
    MARKETING_AD_SERVES[p].service === s.id && on.has(p));
  return hit ? null : "No linked advertising platform serves it.";
}

function contentWhy(f: Facts): string | null {
  if (marketingFilsOf(f.budgets?.contentCreating ?? "0.00") <= 0) {
    return "The content creating budget is zero.";
  }
  if (f.choice.mode === "boxes"
    && usableKinds(f.choice.kinds, f.catalogueLinked).length === 0) {
    return "The ticked kinds need a linked product catalogue.";
  }
  return carries(f) ? null
    : "No linked platform carries the content the client chose.";
}

/** The one reason a service is out when the client did not buy it. */
export const MARKETING_NOT_BOUGHT = "The client did not buy this service.";

/** Services the client has only by buying them. */
const ORDERED: readonly string[] = ["search-optimisation", "logo-identity"];

function why(s: Service, f: Facts, held: ReadonlySet<string>): string | null {
  if (s.id === "always") return null;
  if (agencyOnly(s)) return "The agency's own work: no client has it.";
  if (!s.available) return "The product does not offer this service yet.";
  if (ORDERED.includes(s.id) && !f.purchased.includes(s.id)) {
    return MARKETING_NOT_BOUGHT;
  }
  if (f.budgets === undefined) return MARKETING_NO_BUDGET;
  if (s.id === "website") {
    return f.website ? null : "The client did not buy a website.";
  }
  const parts = SERVICES.filter((x) => x.partOf === s.id);
  if (parts.length > 0) {
    return parts.some((p) => held.has(p.id)) ? null
      : marketingPaidReason(f.paidAdvertising)
        ?? "No part of this service is in scope.";
  }
  if (s.partOf !== undefined) return paidWhy(s, f);
  if (s.inScopeWhenAny !== undefined) {
    return s.inScopeWhenAny.some((x) => held.has(x)) ? null
      : "None of the services it supports is in scope.";
  }
  return contentWhy(f);
}

/** Parts first, then plain services, then those that depend on others. */
function rank(s: Service): number {
  if (s.partOf !== undefined) return 0;
  const dependent = s.inScopeWhenAny !== undefined
    || SERVICES.some((x) => x.partOf === s.id);
  return dependent ? 2 : 1;
}

/** The services in scope and, for each one out, why. `always` is always
 * in; an unavailable or agency-only service never; a service with parts
 * is in when a part is; a paid part needs a boosting budget above zero
 * and a linked advertising platform that serves it. */
export function marketingScope(input: MarketingScopeInput):
  MarketingScopeAnswer {
  const r = marketingParse(Input, input);
  if (!r.ok) {
    return marketingRefuse("invalid-input", "The scope input is not valid.");
  }
  const f = r.data;
  const held = new Set<string>();
  const reasons = new Map<string, string>();
  for (const s of [...SERVICES].sort((a, b) => rank(a) - rank(b))) {
    const reason = why(s, f, held);
    if (reason === null) held.add(s.id); else reasons.set(s.id, reason);
  }
  const inScope = SERVICES.filter((s) => held.has(s.id)).map((s) => s.id);
  const out = SERVICES.filter((s) => !held.has(s.id)).map((s) => ({
    service: s.id, reason: reasons.get(s.id) ?? "Not in scope." }));
  const scope = MarketingScope.safeParse({ client: f.client,
    period: f.period, inScope, out });
  return scope.success ? { ok: true, scope: scope.data }
    : marketingRefuse("invalid-input", "The scope input is not valid.");
}

/** Every reason a boost is refused. */
export const MARKETING_BOOST_CODES = [
  "invalid-input", "advertising-prohibited", "sector-not-known",
  "ad-platform-not-linked", "post-platform-not-linked", "cannot-boost",
] as const;
/** A reason a boost is refused. */
export type MarketingBoostCode = (typeof MARKETING_BOOST_CODES)[number];

const BoostDoor = z.object({
  linked: z.array(MarketingPlatformId),
  ad: MarketingAdPlatformId,
  post: MarketingPlatformId,
  verdict: z.enum(["allowed", "prohibited", "unknown"]).default("unknown"),
});

/** Whether one boost of a post is possible: the advertising platform
 * and the publishing platform the post is on are both linked, and the
 * first boosts posts of the second, and the sector allows advertising.
 * It is not a scope question. */
export function marketingCanBoost(
  linked: readonly string[],
  adPlatform: string,
  publishingPlatform: string,
  paidAdvertising?: string,
): { ok: true } | MarketingRefusal<MarketingBoostCode> {
  const r = marketingParse(BoostDoor, { linked, ad: adPlatform,
    post: publishingPlatform, verdict: paidAdvertising });
  if (!r.ok) {
    return marketingRefuse("invalid-input", "The boost input is not valid.");
  }
  const { linked: on, ad, post, verdict } = r.data;
  if (verdict === "prohibited") {
    return marketingRefuse("advertising-prohibited",
      "Advertising is prohibited for this client's sector.");
  }
  if (verdict === "unknown") {
    return marketingRefuse("sector-not-known",
      "The client's sector is not yet known.");
  }
  if (!on.includes(ad)) {
    return marketingRefuse("ad-platform-not-linked",
      "The advertising platform is not linked.");
  }
  if (!on.includes(post)) {
    return marketingRefuse("post-platform-not-linked",
      "The platform the post is on is not linked.");
  }
  const boosts: readonly string[] = MARKETING_AD_SERVES[ad].boosts;
  return boosts.includes(post) ? { ok: true } : marketingRefuse(
    "cannot-boost", "This advertising platform cannot boost that post.");
}
