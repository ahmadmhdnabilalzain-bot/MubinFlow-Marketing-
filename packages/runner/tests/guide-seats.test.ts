// The seats of a guide's talk (guide-agents.ts) over a scripted session:
// each side's words and yes or no come from its own call. No model.
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  newStats, runnerGuideSeats, type ModelSession, type SessionRequest,
} from "../src";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const seatsOf = (said: Record<string, unknown>) => {
  const seen: SessionRequest[] = [];
  const session: ModelSession = { run: async (r) => {
    seen.push(r); await r.dispatch("say", said);
    return { reason: "finished", turns: 1, costMicros: 1,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } };
  return { seen, seats: runnerGuideSeats({ root: ROOT, session,
    limits: { maxTurns: 4, maxSeconds: 30, maxCostMicros: 100_000 } },
  newStats()) };
};
const TALK = { ruler: "operations-manager",
  turns: [{ text: "Step two is not on the page." }] } as never;

describe("the seats of a guide's talk", () => {
  it("the ruling is the manager's own words over the talk", async () => {
    const { seen, seats } = seatsOf({ said: "Hold the guide." });
    expect(await seats.rule(TALK, { brief: "THE BRIEF",
      client: "CLIENT WORDS", work: "THE WORK" }))
      .toEqual({ stands: null, words: "Hold the guide." });
    for (const part of ["THE BRIEF", "CLIENT WORDS", "THE WORK",
      "Step two is not on the page."]) {
      expect(seen[0]!.first).toContain(part);
    }
  });
  it("a side answers yes or no in its own words", async () => {
    const { seats } = seatsOf({ confirmed: false, said: "I do not." });
    expect(await seats.have("web-developer", TALK))
      .toEqual({ confirmed: false, words: "I do not." });
  });
  it("planted: an answer with no yes or no fails loudly", async () => {
    const { seats } = seatsOf({ said: "I have it." });
    await expect(seats.have("web-developer", TALK)).rejects.toThrow();
  });
});
