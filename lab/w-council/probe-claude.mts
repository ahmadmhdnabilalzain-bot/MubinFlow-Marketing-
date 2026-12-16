import path from "node:path";
import { randomUUID } from "node:crypto";
import { marketingClaudeCouncilMember } from "../../packages/runner/src/council-member";
import { marketingTestClock } from "../../packages/marketing/src/marketing";
import { brainstormPrompt, COUNCIL_SYSTEM } from "../../packages/marketing/src/marketing/services/council-prompts";
const model = process.argv[2] ?? "claude-haiku-5-5";
const agent = (process.argv[3] ?? "marketing-strategist") as any;
const m = marketingClaudeCouncilMember({ id: "claude", agent, model,
  root: path.resolve("."), client: "mubinflow-council",
  clock: marketingTestClock().port, ids: () => randomUUID(),
  maxTurns: 14, maxCostUsd: 0.15, maxSeconds: 90, onEvent: (id, e) => console.log(e.kind, e.kind === 'tool' ? e.name + ' ' + JSON.stringify(e.input).slice(0,80) : e.kind === 'message' ? e.text.slice(0,200) : e.kind==='end' ? e.reason + ' ' + e.turns : '') });
const t0 = Date.now();
const r = await m.ask({ phase: "brainstorm", system: COUNCIL_SYSTEM,
  prompt: brainstormPrompt({ job: "INT-council", brief: "A UAE dental clinic in Dubai.",
    statements: [], screens: [], software: false, benchReference: "" } as any),
  signal: new AbortController().signal });
console.log(Date.now() - t0, "ms", r.costUsd, "\n", r.text.slice(0, 1500));
