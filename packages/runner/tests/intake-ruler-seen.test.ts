// The managing director's ruling on a draft brief is asked with the
// draft, the client's words and the work in front of the talk.
import { describe, expect, it } from "vitest";
import { runnerIntakeRuler } from "../src/intake-ruler";
import { newStats } from "../src/intake-agents";
import { ROOT } from "./kit";

const LIMITS = { maxTurns: 2, maxSeconds: 30, maxCostMicros: 100_000 };

describe("the ruler of a brief talk", () => {
  it("is asked with what it rules on", async () => {
    const asked: string[] = [];
    const session = { run: async (q: { first: string }) => {
      asked.push(q.first);
      throw new Error("enough");
    } } as never;
    const ruler = runnerIntakeRuler({ root: ROOT, session,
      model: "claude-sonnet-5-6", limits: LIMITS }, newStats());
    await expect(ruler.rule({ turns: [{ by: "a", kind: "ask",
      text: "not clear" }] } as never, { brief: "THE BRIEF",
      client: "CLIENT WORDS", work: "THE WORK" })).rejects.toThrow();
    for (const part of ["THE BRIEF", "CLIENT WORDS", "THE WORK",
      "not clear"]) expect(asked[0]).toContain(part);
  });
});
