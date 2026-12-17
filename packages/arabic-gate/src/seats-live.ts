// The live seats (LEDGER 4me). The Claude seat is a headless `claude -p`
// run on Sonnet with a role's SKILL.md as its system text; the Gemini
// seat is tools/gemini-review.mjs, whose call goes through the metered
// gateway (tools/lib/usage.mjs) under an internal job. Each call is
// logged by `onCall` with its model and cost.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { MarketingSeat } from "./approve";

export type SeatCall = { seat: string; model: string; costUsd: number | null;
  inTokens?: number; outTokens?: number };
export type SeatOptions = { repo: string; role: string; step: string;
  onCall?: (c: SeatCall) => void; jobsRoot?: string; job?: string };

function run(cmd: string, args: string[], input: string,
  env: NodeJS.ProcessEnv, cwd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd, env, stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (c) => c === 0 ? resolve(out)
      : reject(new Error(`${cmd} exited ${c}: ${(err || out).slice(-400)}`)));
    p.stdin.end(input);
  });
}

const skill = (o: SeatOptions) => fs.readFileSync(path.join(o.repo,
  "skills", o.role, "SKILL.md"), "utf8");

/** A Claude seat on Sonnet (a worker never runs Opus). */
export function marketingClaudeSeat(name: string, o: SeatOptions):
MarketingSeat {
  return { seat: name, family: "claude", model: "claude-sonnet-5-5",
    ask: async (task) => {
      const out = await run("claude", ["-p", "--model", "sonnet",
        "--output-format", "json", "--tools", "", "--no-session-persistence",
        "--system-prompt", skill(o)], task, process.env, o.repo);
      const j = JSON.parse(out) as { result: string;
        total_cost_usd?: number; is_error?: boolean;
        usage?: { input_tokens: number; output_tokens: number } };
      if (j.is_error) throw new Error(`claude seat failed: ${j.result}`);
      o.onCall?.({ seat: name, model: "claude-sonnet-5-5",
        costUsd: j.total_cost_usd ?? null, inTokens: j.usage?.input_tokens,
        outTokens: j.usage?.output_tokens } as SeatCall);
      return j.result;
    } };
}

/** The text of a gemini-review file above its trailer. */
export function marketingGeminiAnswer(file: string): { text: string;
  model: string; costUsd: number | null } {
  const [text, ...rest] = file.split("\n\n---\n\n");
  const tail = rest.join("\n\n---\n\n");
  const cost = /^Cost: USD ([\d.]+)/m.exec(tail)?.[1];
  return { text: text!, model: /^Model: (\S+)/m.exec(tail)?.[1] ?? "unknown",
    costUsd: cost === undefined ? null : Number(cost) };
}

/** A Gemini seat: the metered review tool, one call for each task. */
export function marketingGeminiSeat(name: string, o: SeatOptions):
MarketingSeat {
  let n = 0;
  return { seat: name, family: "gemini", model: "gemini-4-carbon",
    ask: async (task) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "arabic-gate-"));
      const [t, out] = [path.join(dir, "task.md"), path.join(dir, "out.md")];
      fs.writeFileSync(t, task);
      await run("node", ["--import", "tsx", "tools/gemini-review.mjs",
        "--role", o.role, "--job", o.job ?? "INT-w-arabic", "--step",
        `${o.step}-${++n}`, "--task", t, "--out", out],
      "", { ...process.env, NODE_USE_ENV_PROXY: "1",
        ...(o.jobsRoot ? { MF_JOBS_ROOT: o.jobsRoot } : {}) }, o.repo);
      const a = marketingGeminiAnswer(fs.readFileSync(out, "utf8"));
      o.onCall?.({ seat: name, model: a.model, costUsd: a.costUsd });
      return a.text;
    } };
}
