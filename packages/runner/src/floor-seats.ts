// The seats of the floor-guidelines step (LEDGER 4mj, 4mu): the
// creative director's seat on Claude Sonnet 5.6, the web developer's and
// the ruling managing director's on Claude Opus 5.6, each an agent that
// reads its packs and each
// metered by the usage gateway under `job`. No Gemini sits here. The
// checker may read the whole study, so its limits are wider than a
// council seat's.
import { marketingModelNow } from "@payroll/contract/ruling";
import { randomUUID } from "node:crypto";
import { gatedCommand, withUsage } from "../../../tools/lib/usage.mjs";
import { claudeUnits } from "../../../tools/lib/prompt-cache.mjs";
import type { MarketingCouncilMember } from "@payroll/marketing/marketing";
import {
  MARKETING_FLOOR_CHECKER, MARKETING_FLOOR_CHECKER_MODEL,
  MARKETING_FLOOR_WRITER, MARKETING_FLOOR_WRITER_MODEL,
  marketingFloorSeatsRefusal, marketingTestClock,
} from "@payroll/marketing/marketing";
import { marketingModelOf } from "@payroll/contract";
import { marketingTalkRuler } from "@payroll/engine/marketing";
import { marketingClaudeCouncilMember } from "./council-member";
import { knowledgeMessage, knowledgeSystem } from "./door-session";

// what these calls make or judge, for the guides (4zn)
// by the phase, not the seat: every member both writes and reviews
const actionsOf = (phase: string) => /review|judge|score|vote|rank/
  .test(phase) ? ["judge:web-copy"] : ["web-copy"];

type Agent = Parameters<typeof marketingClaudeCouncilMember>[0]["agent"];

export type MarketingFloorSeatsConfig = { root: string;
  /** What one call of the writer may spend, USD. */
  writerCallUsd: number;
  /** What one call of the checker may spend, USD. */
  checkerCallUsd: number };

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
      () => gatedCommand({ provider: inner.vendor, model: marketingModelNow(
        inner.model),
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

/** The writer, the checker and the ruler of the step. Throws when the
 * pair is not
 * allowed (a Gemini seat, the same model, a checker that is not Opus,
 * a cheap model). */
export function marketingFloorSeats(job: string, c: MarketingFloorSeatsConfig):
  { writer: MarketingCouncilMember; checker: MarketingCouncilMember;
    ruler: MarketingCouncilMember } {
  const seat = (agent: Agent, model: string, usd: number,
    id: string = agent) => marketingClaudeCouncilMember({ id,
    agent, model, root: c.root, client: "mubinflow-floor",
    clock: marketingTestClock().port, ids: () => randomUUID(),
    maxTurns: 60, maxCostUsd: usd, maxSeconds: 900 });
  const writer = seat(MARKETING_FLOOR_WRITER,
    MARKETING_FLOOR_WRITER_MODEL, c.writerCallUsd);
  const checker = seat(MARKETING_FLOOR_CHECKER,
    MARKETING_FLOOR_CHECKER_MODEL, c.checkerCallUsd);
  const above = marketingTalkRuler(MARKETING_FLOOR_WRITER,
    MARKETING_FLOOR_CHECKER);
  const ruler = seat(above, marketingModelOf(above), c.checkerCallUsd,
    `claude-${above}`);
  const bad = marketingFloorSeatsRefusal(writer, checker);
  if (bad !== null) throw new Error(`floor seats: ${bad}`);
  return { writer: marketingMeteredSeat(writer, { job,
    step: "floor-write", role: MARKETING_FLOOR_WRITER, service: "website",
    estimateUsd: c.writerCallUsd }),
  checker: marketingMeteredSeat(checker, { job,
    step: "floor-check", role: MARKETING_FLOOR_CHECKER, service: "website",
    estimateUsd: c.checkerCallUsd }),
  ruler: marketingMeteredSeat(ruler, { job, step: "floor-rule",
    role: above, service: "website", estimateUsd: c.checkerCallUsd }) };
}
