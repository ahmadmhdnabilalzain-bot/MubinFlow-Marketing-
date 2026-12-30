import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runnerAdjustAgent } from "../src/adjust-agent";
import { fiveServicesRule } from "../src/five-services";
import { newStats, runnerIntakeAgent } from "../src/intake-agents";
import type { ModelSession, SessionRequest } from "../src/types";

// every agent that reads a client's own words carries the one rule
const ROOT = path.resolve(__dirname, "../../..");
const src = (f: string) => readFileSync(
  path.join(__dirname, "../src", f), "utf8");

describe("the five services rule", () => {
  it("names the five services and the one sentence", () => {
    const rule = fiveServicesRule(ROOT);
    expect(rule.match(/^- /gm)).toHaveLength(5);
    expect(rule).toContain("we do not do that and why");
    expect(rule).toContain("what we can do for them among these five");
    expect(rule).toContain("never a bare no");
  });
  it("is in the instructions of each talking agent", () => {
    for (const f of ["intake-agents.ts", "adjust-agent.ts",
      "scene-agent.ts", "scope-agent.ts"]) {
      expect(src(f)).toContain("fiveServicesRule(cfg.root)");
    }
  });
});

const spy = (seen: SessionRequest[], answer: object): ModelSession => ({
  run: async (r) => {
    seen.push(r);
    await r.dispatch("reply", answer);
    return { reason: "finished", turns: 1, costMicros: 1,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } });
const SENTENCE = "We do not print banners; we can do your social posts.";
const LIMITS = { maxTurns: 4, maxSeconds: 30, maxCostMicros: 1_000_000 };

describe("a talking agent with a scripted session", () => {
  it("the adjustment chat: answers and takes no request",
    async () => {
      const seen: SessionRequest[] = [];
      const t = await runnerAdjustAgent({ root: ROOT, limits: LIMITS,
        session: spy(seen, { say: SENTENCE }) })({
        turns: [{ from: "client", text: "Send us a photographer" }],
        roundsLeft: 2, delivered: ["website"] });
      expect(seen[0]!.system).toContain("never a bare no");
      expect(t.say).toBe(SENTENCE);
      expect(t.request).toBeUndefined();
    });
  it("the intake chat: answers and writes nothing of it",
    async () => {
      const seen: SessionRequest[] = [];
      const t = await runnerIntakeAgent({ root: ROOT, limits: LIMITS,
        session: spy(seen, { say: SENTENCE }) }, newStats())({
        state: { service: "website", scenario: null, floor: {},
          brief: {}, turns: [], uploads: [], benchmarks: [] } as never,
        floorMissing: [], prefilled: [], open: [], sectors: [],
        turnFiles: [] });
      expect(seen[0]!.system).toContain("never a bare no");
      expect(t.say).toBe(SENTENCE);
      expect(t.brief).toBeUndefined();
      expect(t.floor).toBeUndefined();
    });
});
