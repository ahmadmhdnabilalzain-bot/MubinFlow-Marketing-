// A council seat behind the usage gateway (LEDGER 4mm).
import { randomUUID } from "node:crypto";
import { gatedCommand, withUsage } from "../../../tools/lib/usage.mjs";
import { claudeUnits } from "../../../tools/lib/prompt-cache.mjs";
import type { MarketingCouncilMember } from "@payroll/marketing/marketing";
import { knowledgeMessage, knowledgeSystem } from "./door-session";

// what these calls make or judge, for the guides (4zn)
// by the phase, not the seat: every member both writes and reviews
const actionsOf = (phase: string) => /review|judge|score|vote|rank/
  .test(phase) ? ["judge:web-copy"] : ["web-copy"];

/** A seat whose every call goes through the usage gateway (LEDGER 4mm):
 * the call is held against the job's cap at its ceiling before it is made,
 * and a line with the cost the seat reports is added to the job's
 * usage.jsonl, so one cap covers the writer and the checker. */
export function marketingMeteredSeat(inner: MarketingCouncilMember,
  c: { job: string; step: string; role: string; estimateUsd: number;
    /** The service(s) of the job: the door (4tz) refuses a call with none. */
    service?: string | readonly string[] | undefined;
    /** What an ask may cost at most, when it is not one figure. */
    estimateOf?: (a: Parameters<MarketingCouncilMember["ask"]>[0]) =>
      number }):
  MarketingCouncilMember {
  const renew = inner.renew;
  return { ...inner,
    ...(renew ? { renew: () => marketingMeteredSeat(renew.call(inner), c) }
      : {}),
    async ask(a) {
    const r = await withUsage({ actions: actionsOf(a.phase),
      job: c.job, step: c.step, role: c.role,
      service: c.service },
      () => gatedCommand({ provider: inner.vendor, model: inner.model,
        stepKind: a.phase === "review" ? "review" : "make",
        estimateUsd: a.maxCostUsd ?? c.estimateOf?.(a)
          ?? c.estimateUsd }, async (k) => {
        // the door's knowledge, rules and sector bar go into the seat's
        // system: a council question holds 2,000 characters
        const answer = await inner.ask({ ...a,
          system: [knowledgeSystem(a.system, k),
            knowledgeMessage("", k)].filter(Boolean).join("\n\n") });
        return { costUsd: answer.costUsd, requestId: randomUUID(), answer,
          units: (answer as { units?: object }).units ?? claudeUnits({}) };
      }));
    return r.answer;
  } };
}
