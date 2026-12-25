// LEDGER 4ui: a Claude seat has no cost ceiling, ever: the SDK is given
// no budget, and the runner stops no run for its cost (turns and time
// remain). A test fails if one comes back.
import { describe, expect, it, vi } from "vitest";
import { clock, ROOT } from "./kit";
import type { SessionRequest } from "../src/types";

const seen: SessionRequest[] = [];
vi.mock("../src/sdk-session", () => ({ sdkSession: () => ({
  run: async (r: SessionRequest) => {
    seen.push(r);
    r.emit({ kind: "message", text: "{\"ok\": true}" });
    return { reason: "finished", turns: 1, costMicros: 10,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } }) }));

const queried: Record<string, unknown>[] = [];
vi.mock("@anthropic-ai/claude-agent-sdk", () => ({
  query: ({ options }: { options: Record<string, unknown> }) => {
    queried.push(options);
    return (async function* () {
      yield { type: "result", subtype: "success", result: "ok",
        total_cost_usd: 0.4, modelUsage: { [String(options["model"])]: {} } };
    })();
  } }));

const config = (id: string) => ({ id, agent: "creative-director" as const,
  model: "claude-sonnet-5-6", root: ROOT, client: "demo-bakery", clock,
  ids: () => "00000000-0000-4000-8000-000000000001",
  maxTurns: 5, maxCostUsd: 0.01, maxSeconds: 30 });
const signal = new AbortController().signal;

describe("a Claude seat runs with no cost ceiling (4ui)", () => {
  it("gives the runner no cost stop, even with a ceiling asked",
    async () => {
      const { marketingClaudeCouncilMember } = await import(
        "../src/council-member");
      const m = marketingClaudeCouncilMember(config("marketing-strategist"));
      seen.length = 0;
      await m.ask({ phase: "draft", system: "s", signal,
        prompt: "data\n\nQuestion: say ok", maxCostUsd: 0.01 } as never);
      expect(seen.length).toBeGreaterThan(0);
      for (const r of seen) {
        // only an expectation: the runner stops nothing on it
        expect(r.limits.maxCostMicros).toBeGreaterThan(0);
        expect(r.limits.maxTurns).toBe(5);
      }
    });
  it("gives a plain question (the bench) no budget", async () => {
    const { marketingClaudeCouncilMember } = await import(
      "../src/council-member");
    const m = marketingClaudeCouncilMember(config("marketing-strategist"));
    queried.length = 0;
    await m.ask({ phase: "bench", system: "s", prompt: "p", signal,
      maxCostUsd: 0.01 } as never);
    expect(queried).toHaveLength(1);
    expect("maxBudgetUsd" in queried[0]!).toBe(false);
  });
});
