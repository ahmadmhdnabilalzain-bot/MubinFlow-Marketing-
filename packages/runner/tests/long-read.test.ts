// No history or message is left out of a chat agent's call (LEDGER
// 5dp): the profile and earlier talks are in the prompt, and what is
// too long for one call is read in parts before the agent answers.
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runnerIntakeAgent, type ModelSession, type SessionRequest }
  from "../src";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const LIMITS = { maxTurns: 6, maxSeconds: 30, maxCostMicros: 100_000 };
const state = { turns: [], floor: {}, brief: {}, uploads: [],
  scenario: null, service: "website", benchmarks: [] } as never;
const input = (profile: string) => ({ state, profile, floorMissing: [],
  prefilled: [], open: [], sectors: ["health"], siteFacts: [],
  turnFiles: [] });

function agent(steps: (r: SessionRequest) => Promise<void>,
  seen: SessionRequest[]) {
  const session: ModelSession = { run: async (r) => {
    seen.push(r);
    await steps(r);
    return { reason: "finished", turns: 2, costMicros: 0,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } };
  return runnerIntakeAgent({ root: ROOT, limits: LIMITS, session });
}

describe("what the chat agent is given", () => {
  it("has the profile and earlier talks in the prompt", async () => {
    const seen: SessionRequest[] = [];
    await agent(async (r) => { await r.dispatch("reply", { say: "Hi" }); },
      seen)(input("Earlier talks: client: we deliver on Fridays only"));
    expect(seen[0]!.first).toContain("we deliver on Fridays only");
  });

  it("reads what is too long for one call in parts, all of it, before "
    + "it may answer", async () => {
    const lines = Array.from({ length: 9000 }, (_, i) =>
      `client: line number ${i} of the old talk`).join("\n");
    const seen: SessionRequest[] = [];
    let got = "";
    let early = "";
    const t = await agent(async (r) => {
      early = (await r.dispatch("reply", { say: "too soon" })).text;
      const n = Number(/(\d+) parts/.exec(r.first)![1]);
      for (let part = 1; part <= n; part += 1) {
        got += (await r.dispatch("read_rest", { part })).text;
      }
      await r.dispatch("reply", { say: "read it all" });
    }, seen)(input(lines));
    expect(early).toMatch(/read part/i);
    expect(t.say).toBe("read it all");
    const all = seen[0]!.first + got;
    for (const i of [0, 4321, 8999]) {
      expect(all).toContain(`line number ${i} of`);
    }
    expect(seen[0]!.tools.map((x) => x.name)).toContain("read_rest");
    expect(seen[0]!.limits.maxTurns).toBeGreaterThan(LIMITS.maxTurns);
  });
});
