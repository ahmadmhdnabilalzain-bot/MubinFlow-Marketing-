import { z } from "zod";
import { MARKETING_LIFECYCLE, MarketingServiceId } from "@payroll/contract";
import { marketingParse, marketingRefuse } from "./common";
import type { MarketingNeed, MarketingRefusal } from "./common";

/** Every reason the conditions are refused. */
export const MARKETING_CONDITION_CODES = ["invalid-input"] as const;
/** A reason the conditions are refused. */
export type MarketingConditionCode =
  (typeof MARKETING_CONDITION_CODES)[number];

type Row = { needsWhen?: readonly MarketingNeed[] };
const ROWS = Object.values(MARKETING_LIFECYCLE) as unknown as readonly Row[];

/** Every conditional need of the lifecycle data, by its `whenId`. */
export const MARKETING_CONDITIONS: ReadonlyMap<string,
  string | readonly string[]> = new Map(ROWS.flatMap((r) =>
  (r.needsWhen ?? []).flatMap((n) => n.whenId === undefined
    || n.holdsWhen === undefined ? [] : [[n.whenId, n.holdsWhen] as const])));

const Input = z.object({
  inScope: z.array(MarketingServiceId),
  planIds: z.array(z.string()),
  declared: z.array(z.string()),
  clientFacts: z.array(z.string()).default([]),
});
/** What the conditions are read from: the scope, the ids the host
 * derived from the released plan, the producing agent's own, and the
 * ids the host read from the client's profile (`client`). */
export type MarketingConditionsInput = z.input<typeof Input>;

/** The `whenId`s that hold, sorted, or why the input is refused. */
export type MarketingConditionsAnswer =
  | { ok: true; held: string[] }
  | MarketingRefusal<MarketingConditionCode>;

/** The conditions that hold. A `holdsWhen` that lists services holds
 * when one is in scope (a route-only service, such as the logo
 * route's, only when the scope is that route's alone); `plan` holds
 * on the plan's ids, `agent` on the agent's declaration and `client`
 * on the client's own facts; an
 * id is only taken from the source its row names, and a row whose rule
 * is not known never holds. */
export function marketingConditions(input: MarketingConditionsInput):
  MarketingConditionsAnswer {
  const r = marketingParse(Input, input);
  if (!r.ok) {
    return marketingRefuse("invalid-input",
      "The conditions input is not valid.");
  }
  const i = r.data;
  const held: string[] = [];
  for (const [id, rule] of MARKETING_CONDITIONS) {
    if (holdsOn(id, rule, i)) held.push(id);
  }
  return { ok: true, held: held.sort() };
}

const JobFacts = z.object({
  scenario: z.enum(["new", "upgrade"]).optional(),
  motion: z.enum(["live-3d", "film", "made-3d"]).optional(),
  brand: z.enum(["existing", "none"]).optional(),
  brandConfirmed: z.boolean().optional(),
  brandGuidelinesOrdered: z.boolean().optional(),
});

/** What the website job itself says (LEDGER 4lm, 4lo): whether it
 * upgrades a site that exists, and the motion the client chose. */
export type MarketingJobFacts = {
  scenario?: "new" | "upgrade";
  motion?: "live-3d" | "film" | "made-3d";
  /** The signed intake's brand source (LEDGER 4lu): an existing brand
   * (and whether the client confirmed it) or none; and whether the
   * order includes a brand-guidelines document. */
  brand?: "existing" | "none";
  brandConfirmed?: boolean;
  brandGuidelinesOrdered?: boolean;
};

/** The facts of a client that conditions read, from its languages, how
 * it came (`proposal` or `self-serve`) and the website job's facts. */
export function marketingClientFacts(languages: readonly string[],
  cameBy?: string, job: MarketingJobFacts = {}): string[] {
  const r = marketingParse(z.array(z.string()), languages);
  const j = marketingParse(JobFacts, job);
  const f = j.ok ? j.data : {};
  return [...(r.ok && r.data.includes("ar") ? ["client-writes-arabic"] : []),
    ...(cameBy === "proposal" ? ["came-by-proposal"] : []),
    ...(f.scenario === "upgrade" ? ["site-is-upgrade"] : []),
    ...(f.motion === "film" || f.motion === "made-3d"
      ? ["motion-is-moving"] : []),
    ...(f.brand === "existing" && f.brandConfirmed === true
      ? ["brand-is-existing"] : []),
    ...(f.brand === "none" ? ["brand-is-none"] : []),
    ...(f.brandGuidelinesOrdered === true
      ? ["brand-guidelines-ordered"] : [])];
}

/** Services sold as a route of their own, not part of the marketing
 * route: a condition that lists one holds only for a client who bought
 * that route, never for a marketing client. */
const ROUTE_ONLY: readonly string[] = ["logo-identity", "standalone"];

/** True when the scope is a sold route's alone: it lists a route-only
 * service and no marketing service beyond "always". */
function routeAlone(scope: readonly string[]): boolean {
  return scope.every((s) => s === "always" || ROUTE_ONLY.includes(s));
}

function holdsOn(id: string, rule: string | readonly string[],
  i: z.output<typeof Input>): boolean {
  if (rule === "plan") return i.planIds.includes(id);
  if (rule === "agent") return i.declared.includes(id);
  if (rule === "client") return i.clientFacts.includes(id);
  if (Array.isArray(rule)) {
    const scope = i.inScope as string[];
    return rule.some((s) => scope.includes(s)
      && (!ROUTE_ONLY.includes(s) || routeAlone(scope)));
  }
  return false;
}
