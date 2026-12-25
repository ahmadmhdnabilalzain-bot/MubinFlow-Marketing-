// A closing move carries the reviewer's or signer's own words; code
// writes none. Without them the verdict is refused and asked again.
import { describe, expect, it } from "vitest";
import {
  block, decide, note, review, revise, rigB, talks,
} from "./talk-share-b-kit";
import { marketingTodoOf }
  from "../../../src/marketing/services/orchestrator-todo";

const WORDS = "The price line now matches the order.";

describe("closing a point takes the closer's words", () => {
  const open = async () => {
    const r = await rigB();
    const a = await review(r, 1, { points: [block("p-1")] });
    expect(a.ok, a.message).toBe(true);
    const b = await decide(r, 1, "return", { items: ["Say the area."] });
    expect(b.ok, b.message).toBe(true);
    const c = await revise(r, 2, ["p-1", "s1-1"]);
    expect(c.ok, c.message).toBe(true);
    return r;
  };
  it("refuses a review that closes with none", async () => {
    const r = await open();
    const no = await review(r, 2, { closes: [{ point: "p-1",
      how: "fixed" }] });
    expect(no.ok).toBe(false);
    expect(no.message).toContain("words");
    expect((await talks(r, "review-point"))[0]!.state).not.toBe("confirmed");
  });
  it("keeps the reviewer's own words as the confirmation", async () => {
    const r = await open();
    const a = await review(r, 2, { closes: [{ point: "p-1",
      how: "fixed", words: WORDS }] });
    expect(a.ok, a.message).toBe(true);
    const t = (await talks(r, "review-point"))[0]!;
    expect(t.turns!.at(-1)!.text).toBe(WORDS);
  });
  it("refuses a signer's pass that settles with none", async () => {
    const r = await open();
    const seen = await review(r, 2, { closes: [{ point: "p-1",
      how: "fixed", words: WORDS }] });
    expect(seen.ok, seen.message).toBe(true);
    const no = await decide(r, 2, "pass");
    expect(no.ok).toBe(false);
    expect(no.message).toContain("words");
  });
});

describe("the task that asks for a close", () => {
  it("asks for the closer's own words", () => {
    const todo = marketingTodoOf({ kind: "review",
      artifact: "marketing-strategy",
      version: 2 } as never, [], { own: ["p-1: Fix it."] } as never);
    expect(todo).toContain("`words`");
  });
});

describe("the answer to a point passed over", () => {
  it("is the signer's own open item, nothing built around it", async () => {
    const r = await rigB();
    const a = await review(r, 1, { points: [note("p-2")] });
    expect(a.ok, a.message).toBe(true);
    const b = await decide(r, 1, "pass",
      { items: [{ item: "Do it later.", point: "p-2" }] });
    expect(b.ok, b.message).toBe(true);
    const t = (await talks(r, "override"))[0]!;
    expect(t.turns!.at(-1)!.text).toBe("Do it later.");
  });
});
