// The council's seats (LEDGER 4ly, 4db): the creative director's seat
// is Gemini 4 Neon through the owner's relay, and two seats are
// Claude Sonnet on agents that read their packs. No cheap model sits;
// `marketingCheckCouncilSeats` refuses a list that has one. Every
// question and answer can be filed under `dir`.
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { MarketingCouncilPhase } from "@payroll/contract";
import type { MarketingCouncilMember } from "@payroll/marketing/marketing";
import { marketingTestClock } from "@payroll/marketing/marketing";
import { marketingGeminiCouncilMember } from
  "../../media-gen/src/council-member";
import { fetchHttp } from "../../media-gen/src/http";
import { marketingCheckCouncilSeats } from "./council-seats";
import { marketingClaudeCouncilMember } from "./council-member";

export const MARKETING_COUNCIL_RELAY_ENV = "MARKETING_GEMINI_RELAY";
const DEFAULT_RELAY = "https://mf-gemini-relay.mubinflow.workers.dev";

export type MarketingCouncilSeatsConfig = {
  root: string; relay?: string; dir?: string;
};

/** Files each question and answer of a seat under `dir`. */
function filed(m: MarketingCouncilMember, dir: string | undefined):
  MarketingCouncilMember {
  if (dir === undefined) return m;
  const log = (v: unknown) => fs.appendFileSync(path.join(dir,
    "members.jsonl"), `${JSON.stringify(v)}\n`);
  return { id: m.id, vendor: m.vendor, model: m.model,
    ...(m.readsPacks === undefined ? {} : { readsPacks: m.readsPacks }),
    ...(m.worstAskUsd === undefined ? {}
      : { worstAskUsd: (p: MarketingCouncilPhase, n: number) =>
          m.worstAskUsd!(p, n) }),
    async ask(a) {
      const t0 = Date.now();
      try {
        const r = await m.ask(a);
        log({ member: m.id, phase: a.phase, ms: Date.now() - t0,
          costUsd: r.costUsd, answer: r.text });
        return r;
      } catch (e) {
        log({ member: m.id, phase: a.phase, ms: Date.now() - t0,
          error: String(e) });
        throw e;
      }
    } };
}

/** The three seats of a council for a job. Throws if one is cheap. */
export function marketingCouncilMembers(job: string,
  c: MarketingCouncilSeatsConfig): MarketingCouncilMember[] {
  const dir = c.dir;
  if (dir !== undefined) {
    fs.mkdirSync(path.join(dir, "agent-events"), { recursive: true });
  }
  const claude = (id: string, agent: string) => marketingClaudeCouncilMember({
    id, agent: agent as never, model: "claude-sonnet-5-5", root: c.root,
    client: "mubinflow-council", clock: marketingTestClock().port,
    ids: () => randomUUID(), maxTurns: 20, maxCostUsd: 0.35,
    maxSeconds: 150,
    ...(dir === undefined ? {} : { onEvent: (m, e) => fs.appendFileSync(
      path.join(dir, "agent-events", `${m}.jsonl`), `${JSON.stringify(
        e.kind === "start" ? { ...e, system: `[${e.system.length} chars: `
          + "the agent file]" } : e)}\n`) }) });
  const seats = [
    marketingGeminiCouncilMember({ id: "gemini-creative-director",
      http: fetchHttp, job, relay: c.relay
        ?? process.env[MARKETING_COUNCIL_RELAY_ENV] ?? DEFAULT_RELAY }),
    claude("claude-sonnet", "marketing-strategist"),
    claude("claude-sonnet-web", "web-developer"),
  ];
  marketingCheckCouncilSeats(seats);
  return seats.map((m) => filed(m, dir));
}
