// A made-up root: one agent file, one pack, two scenarios, a rubric.
import {
  cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type {
  ModelSession, SessionEnd, SessionRequest,
} from "@payroll/marketing-runner";
import { runEval } from "../src/run";
import { indexFiles } from "../../../tools/lib/knowledge-index.mjs";

export const REAL = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "../../..");

const AGENT = `---
name: marketing-copywriter
description: A test agent.
model: claude-sonnet-5-5
skills:
  - "../../skills/test-pack"
tools:
  - type: agent_toolset_20260401
    configs:
      - name: read
        enabled: true
  - type: custom
    name: artifact_submit
    description: "Store your document."
    input_schema:
      type: object
  - type: custom
    name: escalate
    description: "Hand a matter on."
    input_schema:
      type: object
---
# Operating protocol

## Your role

You are the test agent. TESTBODY

## Core protocol

Do the task asked.
`;

const SCENARIOS = `# Scenarios: test

## Scenario 1: first (Made-up Bakery)

Input: the bakery wants three captions. Task: write them.

## Scenario 2: second (Made-up Bakery)

Input: the bakery wants a price. Task: decline and say why.
`;

const RUBRIC = `# Rubric: test

## Scenario 1

- 0: wrong.
- 1: junior.
- 2: competent.
- 3: Senior tells: names the baking date; offers an Arabic line;
  no discount claim.

## Scenario 2

- 0: wrong.
- 3: Senior tells: declines with a reason; points to the owner.
`;

/** A root with `agents/copywriter`, `skills/test-pack`, `evals`. */
export function madeUpRoot(): string {
  const root = mkdtempSync(path.join(tmpdir(), "eval-root-"));
  const put = (rel: string, text: string) => {
    mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    writeFileSync(path.join(root, rel), text);
  };
  put("agents/copywriter/agent.md", AGENT);
  put("skills/test-pack/SKILL.md",
    "---\nname: test-pack\ndescription: A test pack.\n---\n# Pack\n");
  put("evals/copywriter/scenarios.md", SCENARIOS);
  put("evals/copywriter/rubric.md", RUBRIC);
  // the runner reads each pack through its knowledge index (LEDGER 4lp)
  for (const [rel, text] of Object.entries(indexFiles(root,
    ["test-pack"]))) put(rel, text as string);
  cpSync(path.join(REAL, "org"), path.join(root, "org"),
    { recursive: true });
  // the made-up pack serves every service (LEDGER 4on)
  const map = JSON.parse(readFileSync(path.join(root,
    "org/pack-services.json"), "utf8")) as { packs: Record<string, string> };
  map.packs["test-pack"] = "all";
  put("org/pack-services.json", JSON.stringify(map));
  return root;
}

const END: SessionEnd = { reason: "finished", turns: 2,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 },
  costMicros: 1000 };

/** A scripted model; `seen` holds every request it was given. */
export function scripted(script: (r: SessionRequest) => Promise<
  Partial<SessionEnd> | void>): ModelSession & { seen: SessionRequest[] } {
  const seen: SessionRequest[] = [];
  return { seen, run: async (r) => {
    seen.push(r);
    return { ...END, ...(await script(r)) };
  } };
}

/** An agent that says `text` as its last words. */
export const says = (text: string, cost = 1000) =>
  scripted(async (r) => {
    r.emit({ kind: "message", text });
    return { costMicros: cost };
  });

/** The answer part of a judge's first message. */
export function answerOf(r: SessionRequest): string {
  const m = /\[ANSWER\]\n\n([\s\S]*?)\n\n\[END ANSWER\]/.exec(r.first);
  return m?.[1] ?? "";
}

/** A judge that scores by a rule and quotes the answer's first words. */
export function judge(rule: (answer: string) => number,
  cost = 500) {
  return scripted(async (r) => {
    const a = answerOf(r);
    const ids = [...r.first.matchAll(/^- (level|tell-\d+):/gm)]
      .map((m) => m[1]!);
    const g = a.slice(0, 12);
    await r.dispatch("submit_scores", { scores: ids.map((id) => ({ id,
      score: rule(a), ground: g })) });
    return { costMicros: cost };
  });
}

/** The first run of a file loads and hashes the knowledge pool, seconds
 * of work: it is done here, once, before any test is timed. */
export async function warm(root: string): Promise<void> {
  await runEval({ root, pack: "copywriter", only: ["1"],
    agentSession: says("warm"), judgeSession: says("warm") });
}
