import { z } from "zod";
import {
  MARKETING_ARTIFACTS,
  MARKETING_SERVICES,
  MarketingAdPlatformId,
  MarketingBudgets,
  MarketingClientId,
  MarketingContentChoice,
  MarketingPeriod,
  MarketingPlatformId,
  MarketingScope,
  MarketingServiceId,
} from "@payroll/contract";
import { marketingParse, marketingRefuse } from "./common";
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
  budgets: MarketingBudgets,
  ticked: z.array(MarketingPlatformId),
  connections: z.array(z.object({
    platform: MarketingPlatformId, state: z.string() })),
  capabilities: z.array(Capability),
  choice: MarketingContentChoice,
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

// contract: missing. A platform's kind, and the paid service each
// advertising platform serves, belong in the contract. Until they are
// there they are written here, in one place, typed over the contract's
// own platform lists so a new platform fails the build.
const PLATFORM_KIND: Record<MarketingPlatformId,
  "publishing" | "advertising" | "measurement"> = {
  instagram: "publishing", facebook: "publishing", tiktok: "publishing",
  x: "publishing", youtube: "publishing", linkedin: "publishing",
  snapchat: "publishing", "google-business-profile": "publishing",
  "meta-ads": "advertising", "tiktok-ads": "advertising",
  "google-ads": "advertising", "linkedin-ads": "advertising",
  "snapchat-ads": "advertising", "x-ads": "advertising",
  "google-analytics": "measurement", "search-console": "measurement",
  "tag-manager": "measurement",
};
const AD_SERVES: Record<MarketingAdPlatformId, MarketingServiceId> = {
  "meta-ads": "paid-social", "tiktok-ads": "paid-social",
  "google-ads": "paid-search", "linkedin-ads": "paid-social",
  "snapchat-ads": "paid-social", "x-ads": "paid-social",
};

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

/** True when a linked publishing platform offers a kind of content the
 * client's choice allows: advertising and measurement accounts carry
 * none. */
function carries(f: Facts): boolean {
  const on = linked(f);
  const kinds = f.choice.mode === "boxes" ? f.choice.kinds : null;
  return f.capabilities.some((c) => c.offered && on.has(c.platform)
    && PLATFORM_KIND[c.platform] === "publishing"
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

function paidWhy(s: Service, f: Facts): string | null {
  if (marketingFilsOf(f.budgets.boostingAndOthers) <= 0) {
    return "The boosting budget is zero.";
  }
  const on = linked(f);
  const hit = MarketingAdPlatformId.options.some((p) =>
    AD_SERVES[p] === s.id && on.has(p));
  return hit ? null : "No linked advertising platform serves it.";
}

function contentWhy(f: Facts): string | null {
  if (marketingFilsOf(f.budgets.contentCreating) <= 0) {
    return "The content creating budget is zero.";
  }
  return carries(f) ? null
    : "No linked platform carries the content the client chose.";
}

function why(s: Service, f: Facts, held: ReadonlySet<string>): string | null {
  if (s.id === "always") return null;
  if (agencyOnly(s)) return "The agency's own work: no client has it.";
  if (!s.available) return "The product does not offer this service yet.";
  const parts = SERVICES.filter((x) => x.partOf === s.id);
  if (parts.length > 0) {
    return parts.some((p) => held.has(p.id)) ? null
      : "No part of this service is in scope.";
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
