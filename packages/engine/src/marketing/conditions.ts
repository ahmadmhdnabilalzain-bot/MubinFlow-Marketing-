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
 * when one is in scope; `plan` holds on the plan's ids, `agent` on
 * the agent's declaration and `client` on the client's own facts; an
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

/** The facts of a client that conditions read, from its languages and
 * how it came (`proposal` or `self-serve`). */
export function marketingClientFacts(languages: readonly string[],
  cameBy?: string): string[] {
  const r = marketingParse(z.array(z.string()), languages);
  return [...(r.ok && r.data.includes("ar") ? ["client-writes-arabic"] : []),
    ...(cameBy === "proposal" ? ["came-by-proposal"] : [])];
}

function holdsOn(id: string, rule: string | readonly string[],
  i: z.output<typeof Input>): boolean {
  if (rule === "plan") return i.planIds.includes(id);
  if (rule === "agent") return i.declared.includes(id);
  if (rule === "client") return i.clientFacts.includes(id);
  if (Array.isArray(rule)) {
    return rule.some((s) => (i.inScope as string[]).includes(s));
  }
  return false;
}
