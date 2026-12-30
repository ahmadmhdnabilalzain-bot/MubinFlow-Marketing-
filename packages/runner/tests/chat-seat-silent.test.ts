// A chat seat that is silent, or refuses our key, reaches the chat with
// its mark, by the one-answer call and through the reply loop, so it is
// counted as no try (tools/lib/seat-silence.mjs). Stand-ins only.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { chatSession } from "../src/loop-session";
import { runnerAdjustAgent } from "../src/adjust-agent";
import type { IntakeAgentsConfig } from "../src/intake-agents";
import { config } from "../../../tools/lib/gen-loop-testkit.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { END, ROOT } from "./kit";

const LIMITS = { maxTurns: 2, maxSeconds: 30, maxCostMicros: 100_000 };
const turn = { turns: [{ from: "client" as const, text: "Hello." }],
  roundsLeft: 2, delivered: ["website"] };
const SILENT = { ...END, reason: "error" as const, silent: true };
const KEY = { ...END, reason: "error" as const, account: true };

const agentOf = (end: object, loop: boolean) => {
  const inner = { run: async () => end };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "quiet-"));
  const cfg = { root: ROOT, limits: LIMITS, session: loop
    ? chatSession(inner as never, { config: config(false),
      services: ["support"] }) : inner } as IntakeAgentsConfig;
  const agent = runnerAdjustAgent(cfg);
  return () => withUsage({ job: "INT-intake-demo", dir,
    message: "demo/website/m1" }, () => agent(turn));
};

describe.each([false, true])("the reply loop: %s", (loop) => {
  it("a silent seat is silence", async () => {
    await expect(agentOf(SILENT, loop)()).rejects
      .toMatchObject({ noAnswer: true });
  });
  it("a refused key is ours", async () => {
    await expect(agentOf(KEY, loop)()).rejects
      .toMatchObject({ account: true });
  });
});
