// The watcher's run over a model session: what it is given and how its
// answer comes back. No model is called here.
import { describe, expect, it } from "vitest";
import { newStats, runnerIntakeWatch, type ModelSession }
  from "../src";

const INPUT = { service: "website" as const, reply: "Where are you?",
  turns: [{ from: "client" as const, text: "We are in Ajman." }],
  brief: {}, deliverables: [], ready: false, sold: ["Website"],
  again: false, figures: [] };
const LIMITS = { maxTurns: 2, maxSeconds: 30, maxCostMicros: 100_000 };

const session = (answer: unknown, seen: string[]): ModelSession => ({
  run: async (r) => {
    seen.push(r.system, r.first);
    if (answer !== undefined) await r.dispatch("reading", answer);
    return { reason: "finished", turns: 1, costMicros: 10, usage: {
      inputTokens: 5, outputTokens: 2, cachedTokens: 3 } };
  } });

describe("the intake watcher", () => {
  it("is given the talk, the reply and what we sell", async () => {
    const seen: string[] = [];
    const stats = newStats();
    const read = runnerIntakeWatch({ root: ".", model: "m", limits: LIMITS,
      session: session({ ok: false, lost: false, reason: "asked again",
  words: "I have read it and this is my finding." },
        seen) }, stats);
    await expect(read(INPUT)).resolves.toEqual({ ok: false, lost: false,
      reason: "asked again", words: "I have read it and this is my finding." });
    expect(seen[1]).toContain("We are in Ajman.");
    expect(seen[1]).toContain("Where are you?");
    expect(seen[1]).toContain("Website");
    expect(stats.perCall.at(-1)?.agent).toBe("watch");
  });

  it("stops a rewritten reply only for harm", async () => {
    const seen: string[] = [];
    const read = runnerIntakeWatch({ root: ".", model: "m", limits: LIMITS,
      session: session({ ok: true, lost: false, reason: "",
  words: "I have read it and this is my finding." }, seen) },
    newStats());
    await read({ ...INPUT, again: true });
    expect(seen[0]).toContain("`again` is true");
    expect(seen[1]).toContain('"again": true');
  });

  it("fails loudly when the watcher gives no answer", async () => {
    const read = runnerIntakeWatch({ root: ".", model: "m", limits: LIMITS,
      session: session(undefined, []) }, newStats());
    await expect(read(INPUT)).rejects.toThrow("no reading");
  });
});
