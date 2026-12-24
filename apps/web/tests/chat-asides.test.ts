// "Are you there?" reads where it was said: after the words the agent
// was working on, before the answer (LEDGER 5bz).
import { describe, expect, it } from "vitest";
import { withAsides } from "../src/lib/thread";

const turn = (from: "client" | "agent", text: string) =>
  ({ from, text, at: "2026-12-24T10:00:00.000Z" });
const talk = [turn("agent", "tell me"), turn("client", "a bakery"),
  turn("agent", "noted")];
const texts = (t: { text: string }[]) => t.map((x) => x.text);

describe("a question asked while we worked", () => {
  it("sits before the answer it waited for", () => {
    expect(texts(withAsides(talk, [{ base: 1, text: "there?" }])))
      .toEqual(["tell me", "a bakery", "there?", "noted"]);
  });
  it("is last when no answer is recorded", () => {
    expect(texts(withAsides(talk, [{ base: 3, text: "there?" }])))
      .toEqual(["tell me", "a bakery", "noted", "there?"]);
    expect(texts(talk)).toHaveLength(3);
  });
});
