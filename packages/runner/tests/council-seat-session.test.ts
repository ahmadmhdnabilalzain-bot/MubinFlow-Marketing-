import { describe, expect, it, vi } from "vitest";
import { clock, ROOT } from "./kit";
import type { SessionRequest } from "../src/types";

const seen: SessionRequest[] = [];
const gemini = vi.fn();
vi.mock("../src/sdk-session", () => ({ sdkSession: () => ({
  run: async (r: SessionRequest) => {
    seen.push(r);
    r.emit({ kind: "message", text: "{\"ok\": true}" });
    return { reason: "finished", turns: 1, costMicros: 10,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } }) }));
vi.mock("../src/gemini-session", () => ({
  marketingGeminiSession: () => { gemini(); throw new Error("gemini"); } }));

describe("a Claude council seat sitting as a Gemini agent (4mn, 4mu)", () => {
  it("runs on the Claude session with its own model, never Gemini",
    async () => {
      const { marketingClaudeCouncilMember } = await import(
        "../src/council-member");
      let n = 0;
      const m = marketingClaudeCouncilMember({ id: "marketing-strategist",
        agent: "creative-director", model: "claude-sonnet-5-6",
        root: ROOT, client: "demo-bakery", clock,
        ids: () => `00000000-0000-4000-8000-${(n += 1).toString(16)
          .padStart(12, "0")}`,
        maxTurns: 5, maxCostUsd: 1, maxSeconds: 30 });
      const a = await m.ask({ phase: "draft", system: "s",
        prompt: "data\n\nQuestion: say ok",
        signal: new AbortController().signal } as never);
      expect(a.text).toContain("ok");
      expect(seen.length).toBeGreaterThan(0);
      expect(seen.every((r) => r.model === "claude-sonnet-5-6")).toBe(true);
      expect(gemini).not.toHaveBeenCalled();
    });
});
