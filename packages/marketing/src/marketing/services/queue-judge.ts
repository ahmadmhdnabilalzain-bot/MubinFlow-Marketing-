// The engine's judgement of stored actions, with the facts read inside
// the caller's transaction: who an action asks for, and whether a
// release would carry it out.
import type { MarketingAction, MarketingRelease } from "@payroll/contract";
import {
  marketingMayCarryOutBatch, type MarketingCarryAnswer,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingGatherFacts } from "./queue-facts";
import {
  marketingActRefuse, type MarketingActAnswer,
  type MarketingActPorts,
} from "./queue-types";

type Tx = Pick<MarketingStoreOps, "get" | "list">;

/** One judgement per action, in the order given. */
export type MarketingJudged = { action: string;
  answer: MarketingCarryAnswer }[];

/** The engine's answer for each action against these releases. The
 * facts are read here; one that cannot be read refuses the lot. */
export async function marketingJudge(
  s: Tx, ports: Pick<MarketingActPorts, "clock">, client: string,
  actions: readonly MarketingAction[],
  releases: readonly MarketingRelease[],
): Promise<MarketingActAnswer<{ judged: MarketingJudged }>> {
  const g = await marketingGatherFacts(s, ports.clock, client, actions);
  if (!g.ok) return g;
  const out = marketingMayCarryOutBatch({ usage: g.facts.usage,
    ...(g.facts.spend ? { spend: g.facts.spend } : {}),
    items: actions.map((a) => ({ action: a, releases,
      flags: g.facts.items.get(a.id)!.flags,
      facts: g.facts.items.get(a.id)!.facts })) });
  if (!out.ok) {
    return marketingActRefuse("rule-refused", `${out.code}: `
      + out.message);
  }
  return marketingOk({ judged: out.results });
}

/** The kinds of person an answer asks for; none when it asks no one. */
export function marketingAsked(a: MarketingCarryAnswer):
  readonly ("client" | "operator")[] | null {
  return !a.ok && "persons" in a && a.persons ? a.persons : null;
}
