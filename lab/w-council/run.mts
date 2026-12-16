// Live run of the concept council (LEDGER 4lm steps 3 and 4).
// Usage: NODE_USE_ENV_PROXY=1 MF_JOBS_ROOT=lab/w-council/jobs \
//   node --import tsx lab/w-council/run.mts <client-zero|invented>
// Files to lab/w-council/runs/<name>/: record.json, five.md, timings,
// per-member output and the agents' own run events.
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { marketingGeminiCouncilMember } from
  "../../packages/media-gen/src/council-member";
import { fetchHttp } from "../../packages/media-gen/src/http";
import { marketingClaudeCouncilMember } from
  "../../packages/runner/src/council-member";
import { marketingTestClock, marketingRunCouncil,
  type MarketingCouncilMember } from "../../packages/marketing/src/marketing";
import { MarketingCouncilInput } from "../../packages/contract/src";
import { clientZero, invented } from "./inputs";

const which = process.argv[2] ?? "";
const JOB = "INT-council";
const RELAY = "https://mf-gemini-relay.mubinflow.workers.dev";
const out = path.resolve("lab/w-council/runs", which);
fs.mkdirSync(path.join(out, "agent-events"), { recursive: true });
const log = (f: string, v: unknown) => fs.appendFileSync(path.join(out, f),
  `${JSON.stringify(v)}\n`);

const claude = (id: string, agent: string, model: string) =>
  marketingClaudeCouncilMember({ id, agent: agent as never, model,
    root: path.resolve("."), client: "mubinflow-council",
    clock: marketingTestClock().port, ids: () => randomUUID(),
    maxTurns: 20, maxCostUsd: 0.35, maxSeconds: 150,
    onEvent: (m, e) => log(`agent-events/${m}.jsonl`, e.kind === "start"
      ? { ...e, system: `[${e.system.length} chars: the agent file]` }
      : e) });

/** Files every question and answer of a member as it happens. */
const tap = (m: MarketingCouncilMember): MarketingCouncilMember => ({
  id: m.id, vendor: m.vendor, model: m.model,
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
  } });

const members = [
  claude("claude-sonnet", "creative-director", "claude-sonnet-5-5"),
  marketingGeminiCouncilMember({ id: "gemini", http: fetchHttp,
    relay: RELAY, job: JOB }),
  claude("claude-haiku", "marketing-strategist", "claude-haiku-5-5"),
].map(tap);

const input = MarketingCouncilInput.parse(
  which === "client-zero" ? clientZero(JOB) : invented(JOB));
const record = await marketingRunCouncil(input, members);
fs.writeFileSync(path.join(out, "record.json"),
  JSON.stringify(record, null, 1));
const five = record.picks.map((p, i) => `## ${i + 1}. ${p.draft.headline}\n`
  + `Drafted by ${p.draft.drafter}; backed by ${p.backers.join(", ")}.\n\n`
  + `- message: ${p.draft.message}\n- idea: ${p.draft.idea}\n`
  + `- layout: ${p.draft.layout}\n- sections: ${p.draft.sections
    .join(" > ")}\n- type: ${p.draft.type}\n- colour: ${p.draft.colour}\n`
  + `- hero: ${p.draft.hero}\n- product and work: ${p.draft
    .productAndWork}\n- motion: ${p.draft.motion}\n- shows: ${p.draft
    .shows} ${p.draft.screenIds.join(", ")}\n`).join("\n");
fs.writeFileSync(path.join(out, "five.md"), `# ${which}: ${record.status}\n`
  + `${record.refusedWhy ?? ""}\n\n${five}`);
console.log(JSON.stringify({ status: record.status, why: record.refusedWhy,
  elapsedMs: record.elapsedMs, withinTarget: record.withinTarget,
  phaseMs: record.phaseMs, costUsd: record.costUsd,
  bench: record.bench?.result,
  seats: record.seats.map((s) => ({ id: s.id, vendor: s.vendor,
    ms: s.ms, costUsd: s.costUsd, failures: s.failures })),
  dropped: record.dropped.length }, null, 1));
