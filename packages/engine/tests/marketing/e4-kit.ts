import {
  MARKETING_ARTIFACTS,
  MARKETING_SERVICES,
  MarketingServiceId,
} from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type {
  MarketingHaveDoc,
  MarketingNextFacts,
  MarketingStep,
} from "../../src/marketing/lifecycle";
import { marketingScope } from "../../src/marketing/scope";
import type { MarketingScopeInput } from "../../src/marketing/scope";
import { marketingConditions } from "../../src/marketing/conditions";

export const PERIOD = "2026-12-01-31d";
export const TODAY = "2026-12-20";
export const CLIENT = "test-client";

/** Every service a client may have in the product. */
export const FULL = MarketingServiceId.options.filter((id) =>
  id !== "agency-only");

/** The facts of a client at level 1 with a full scope. */
export const facts = (over: Partial<MarketingNextFacts> = {}):
  MarketingNextFacts => ({ client: CLIENT, period: PERIOD, today: TODAY,
  level: 1, scope: FULL, major: false, conditions: [],
  paidAdvertising: "allowed", ...over });

/** The same, held at level 0 for the reason given. */
export const heldFacts = (hold: "no-plan" | "paused",
  over: Partial<MarketingNextFacts> = {}): MarketingNextFacts =>
  facts({ level: 0, hold, ...over });

/** The next steps, failing the test when they are refused. */
export function stepsOf(have: readonly MarketingHaveDoc[],
  over: Partial<MarketingNextFacts> = {}): MarketingStep[] {
  const r = marketingNextSteps(have, facts(over));
  if (!r.ok) throw new Error(r.message);
  return r.steps;
}

/** A document, with the status and period given. */
export const docOf = (artifact: string, over: Partial<MarketingHaveDoc> = {}):
  MarketingHaveDoc => ({ artifact: artifact as MarketingArtifactId,
  version: 1, status: "draft", clientApproved: false, period: PERIOD,
  ...over });

/** What a step does to the documents that exist. */
export function take(have: readonly MarketingHaveDoc[], s: MarketingStep):
  MarketingHaveDoc[] {
  const same = (d: MarketingHaveDoc) => d.artifact === s.artifact
    && d.version === s.version && d.period === s.period
    && d.key === s.key;
  const set = (patch: Partial<MarketingHaveDoc>) => have.map((d) =>
    (same(d) ? { ...d, ...patch } : d));
  const mine = have.find(same);
  switch (s.kind) {
    case "start": return [...have, docOf(s.artifact,
      { version: s.version, period: s.period, key: s.key })];
    case "submit": return set({ status: "in-review", reviewedBy: [] });
    case "review": return set({ reviewedBy: [...(mine?.reviewedBy ?? []),
      s.by as never] });
    case "sign-off": return set({ status: "signed-off" });
    case "approve": return set({ approved: true });
    case "client-approve": return set({ clientApproved: true });
    case "release":
    case "show": return set({ status: "released" });
    default: return [...have];
  }
}

/** A scope input: one linked social platform, content and boosting
 * budgets, every content kind. Pass `over` to change any part. */
export function scopeInput(over: Partial<MarketingScopeInput> = {}):
  MarketingScopeInput {
  return { client: CLIENT, period: PERIOD,
    budgets: { contentCreating: "1000.00", boostingAndOthers: "500.00" },
    ticked: ["instagram", "meta-ads", "google-ads"],
    connections: [{ platform: "instagram", state: "linked" },
      { platform: "meta-ads", state: "linked" },
      { platform: "google-ads", state: "linked" }],
    capabilities: [{ platform: "instagram", contentKind: "image",
      offered: true }],
    choice: { client: CLIENT, mode: "experts" },
    paidAdvertising: "allowed",
    // the client has bought the launch services that are bought alone
    purchased: ["search-optimisation", "logo-identity"],
    ...over };
}

/** The services a scope input puts in scope. */
export function scopeOf(over: Partial<MarketingScopeInput> = {}):
  MarketingServiceId[] {
  const r = marketingScope(scopeInput(over));
  if (!r.ok) throw new Error(r.message);
  return r.scope.inScope;
}

/** The conditions that hold for a scope, a plan and an agent. */
export function heldFor(inScope: readonly MarketingServiceId[],
  planIds: string[] = [], declared: string[] = []): string[] {
  const r = marketingConditions({ inScope: [...inScope], planIds, declared });
  if (!r.ok) throw new Error(r.message);
  return r.held;
}

/** The artifacts of the services given. */
export const artifactsOf = (services: readonly string[]): string[] =>
  MARKETING_SERVICES.filter((s) => services.includes(s.id))
    .flatMap((s) => [...s.artifacts]);

/** The catalogue entry of an artifact. */
export const entryOf = (id: string) =>
  MARKETING_ARTIFACTS.find((a) => a.id === id)!;

/** The catalogue. */
export const entries = MARKETING_ARTIFACTS;
