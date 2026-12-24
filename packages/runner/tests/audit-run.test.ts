import { existsSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { sdkSession } from "../src/sdk-session";

const dirs: string[] = [];
vi.mock("@anthropic-ai/claude-agent-sdk", () => ({
  query: (a: { options: { cwd: string } }) => {
    dirs.push(a.options.cwd);
    return (async function* () {
      yield { type: "result", subtype: "success", num_turns: 1,
        total_cost_usd: 0, usage: {} };
    })();
  } }));

describe("a run leaves nothing on the pod's disk", () => {
  it("removes its working folder when it ends", async () => {
    await sdkSession().run({ system: "s", first: "f",
      model: "claude-sonnet-5-6",
      
      tools: [], native: [], signal: new AbortController().signal,
      limits: { maxTurns: 1, maxSeconds: 5, maxCostMicros: 1 },
      dispatch: async () => ({ text: "", images: [] }), emit: () => {} });
    expect(dirs).toHaveLength(1);
    expect(existsSync(dirs[0]!)).toBe(false);
  });
});
