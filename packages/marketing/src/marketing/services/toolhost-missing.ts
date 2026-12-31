// `escalate` with a missing input (5dq): after payment the client is asked
// for no new fact. A colleague or the manager answers from what is signed,
// what nobody has is left out, and the team gets one row. A legal must
// holds the step for the team.
import { MARKETING_AGENTS, type MarketingEscalateInput,
  type MarketingTask } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore }
  from "../ports";
import { marketingGapRow, marketingLegalMust } from "./asked-gap";
import { marketingAskPerson } from "./asked-person";
import { marketingAskers, marketingAskKind } from "./asked-row";
import { marketingMatterKey } from "./toolhost-matter";
import { marketingToAgent } from "./toolhost-misc";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Tx = Parameters<Parameters<MarketingStore["transaction"]>[1]>[0];
const SIGNED_ONLY = "Answer only from what is signed. If nobody has it, "
  + "answer that it is left out of the work. Ask the client nothing.";

/** The colleague named, or else the asker's manager. */
function colleague(env: MarketingToolEnv, to: string): string {
  const me = env.run.agent;
  if (to !== "person") return to;
  const lead = MARKETING_AGENTS.find((a) => a.id === me)?.reportsTo;
  return lead ?? "account-manager";
}

export async function marketingMissing(env: MarketingToolEnv,
  i: MarketingEscalateInput): Promise<MarketingToolAnswer> {
  if (!i.field) {
    return marketingToolNo("bad-input", "a missing input names its "
      + "`field`, so that our team can add it to the checklist");
  }
  if (marketingLegalMust(i.field)) return marketingAskPerson(env, i);
  const { run, ports } = env;
  const now = await ports.clock.now();
  if (!now.ok) return marketingToolNo("store-failed", "no clock");
  const row = await marketingGapRow(env, i.field, i.summary, now.instant);
  if (row === null) {
    return marketingToolNo("store-failed", "the gap was not saved");
  }
  const told = await ports.notify.put(run.client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [row], idempotencyKey: row });
  if (!told.ok) return marketingToolNo("store-failed", told.message);
  // a colleague asked in turn has nobody further to ask
  const to = colleague(env, String(i.to));
  if (run.task.artifact === "escalation" || to === run.agent) {
    return marketingOk({ output: { to: "answered", answer: "Nobody has "
      + `${i.field}: leave it out of the work.` } });
  }
  const next = { ...i, to: to as MarketingEscalateInput["to"],
    summary: `${SIGNED_ONLY} Missing: ${i.field}. ${i.summary.trim()}` };
  return marketingToAgent(env, next, await marketingMatterKey(env, next));
}

/** Whether a legal must that `task` met still waits for the team. */
export async function marketingLegalHolds(tx: Tx, task: MarketingTask) {
  const l = await tx.list(task.client, "task", (t) =>
    t.artifact === "escalation" && marketingAskKind(t) === "legal"
    && t.state === "waiting-for-person"
    && marketingAskers(t).includes(task.id));
  return l.ok ? marketingOk({ holds: l.records.length > 0 })
    : marketingRefuse("store-failed", l.message);
}
