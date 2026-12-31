// The door of the agent tools that speak to another agent (`consult`,
// `consult_answer`, `talk_close`): a call that lacks a point of its kind
// files nothing. The reasons go back whole to the caller, the talk stays
// open and marks it apart from silence; after the last asking the record
// says who left out what (org/talk-content.json).
import {
  marketingPointsAsk, marketingPointsHoles, type MarketingMove,
} from "@payroll/contract/holding";
import { marketingTalkSentBack } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

export type MarketingLack = { move: MarketingMove; why: string[];
  reply?: string };

/** What the call of `move` lacks, or null. `said`: the flag it gave. */
export function marketingToolLacks(move: MarketingMove,
  said: Record<string, unknown>, points: unknown): MarketingLack | null {
  const why = marketingPointsHoles(move, { ...said, points });
  return why.length ? { move, why } : null;
}

/** The refusal the caller reads; on an open talk it is marked there. */
export async function marketingToolSentBack(env: MarketingToolEnv,
  lack: MarketingLack, talk?: string): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  const now = await ports.clock.now();
  if (talk !== undefined && now.ok) {
    await ports.store.transaction(run.client, async (tx) => {
      const got = await tx.get(run.client, "consult", talk);
      if (!got.ok) return marketingOk({});
      const next = marketingTalkSentBack(got.record, run.agent, lack.why,
        now.instant, lack.reply);
      const w = await tx.replace(run.client, "consult", next, got.version);
      return w.ok ? marketingOk({}) : w;
    });
  }
  return marketingToolNo("bad-input", "Nothing is filed: send the call "
    + `again with \`points\`.\n${marketingPointsAsk(lack.move, lack.why)}`);
}
