import { describe, expect, it } from "vitest";
import { readOldTalk } from "../src/old-talks";

const old = { asker: "operations-manager", to: "account-manager",
  question: "Who supplied the screens?",
  askedAt: "2026-12-21T23:58:27.590Z", state: "open" };
const op = (record: object) => ({ op: "create",
  args: ["consult", record] });

describe("a consult from before talks had turns", () => {
  it("is read as an open talk, never a confirmed one", () => {
    const [, r] = readOldTalk(op(old)).args as [string, any];
    expect(r.state).toBe("open");
    expect(r.channel).toBe("consult");
    expect(r.turns).toEqual([{ by: old.asker, kind: "ask",
      text: old.question, at: old.askedAt }]);
  });
  it("keeps an answer it held as the answer turn", () => {
    const [, r] = readOldTalk(op({ ...old, state: "answered",
      answer: "The client.", answeredAt: old.askedAt })).args as any[];
    expect(r.turns.map((t: any) => t.kind)).toEqual(["ask", "answer"]);
  });
  it("leaves a record that has either field, or another kind", () => {
    const half = op({ ...old, turns: [] });
    expect(readOldTalk(half)).toBe(half);
    const task = { op: "create", args: ["task", old] };
    expect(readOldTalk(task)).toBe(task);
  });
});
