// The council's seats for the live runs through the flow
// (`tools/visual-flow.mjs council <order> --members this-file`). The
// creative director's seat is Gemini 4 Carbon (LEDGER 4ly); the Claude
// seats are Sonnet, never a cheap model (4db). Every question and
// answer is filed under COUNCIL_RUN_DIR.
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { marketingGeminiCouncilMember } from
  "../../packages/media-gen/src/council-member";
import { fetchHttp } from "../../packages/media-gen/src/http";
import { marketingClaudeCouncilMember } from
  "../../packages/runner/src/council-member";
import { marketingCheckCouncilSeats } from
  "../../packages/runner/src/council-seats";
import { marketingTestClock, type MarketingCouncilMember } from
  "../../packages/marketing/src/marketing";

const RELAY = "https://mf-gemini-relay.mubinflow.workers.dev";

export function councilMembers(job: string): MarketingCouncilMember[] {
  const out = path.resolve(process.env["COUNCIL_RUN_DIR"] ?? "lab/w-council/"
    + "runs/unnamed");
  fs.mkdirSync(path.join(out, "agent-events"), { recursive: true });
  const log = (f: string, v: unknown) => fs.appendFileSync(
    path.join(out, f), `${JSON.stringify(v)}\n`);
  const claude = (id: string, agent: string) => marketingClaudeCouncilMember({
    id, agent: agent as never, model: "claude-sonnet-5-5",
    root: path.resolve("."), client: "mubinflow-council",
    clock: marketingTestClock().port, ids: () => randomUUID(),
    maxTurns: 20, maxCostUsd: 0.35, maxSeconds: 150,
    onEvent: (m, e) => log(`agent-events/${m}.jsonl`, e.kind === "start"
      ? { ...e, system: `[${e.system.length} chars: the agent file]` } : e) });
  const seats = [
    marketingGeminiCouncilMember({ id: "gemini-creative-director",
      http: fetchHttp, relay: RELAY, job }),
    claude("claude-sonnet", "marketing-strategist"),
    claude("claude-sonnet-web", "web-developer"),
  ];
  marketingCheckCouncilSeats(seats);
  return seats.map((m) => ({ id: m.id, vendor: m.vendor, model: m.model,
    ...(m.readsPacks === undefined ? {} : { readsPacks: m.readsPacks }),
    async ask(a) {
      const t0 = Date.now();
      try {
        const r = await m.ask(a);
        log("members.jsonl", { member: m.id, phase: a.phase,
          ms: Date.now() - t0, costUsd: r.costUsd, answer: r.text });
        return r;
      } catch (e) {
        log("members.jsonl", { member: m.id, phase: a.phase,
          ms: Date.now() - t0, error: String(e) });
        throw e;
      }
    } }));
}
