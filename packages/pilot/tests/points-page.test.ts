import { describe, expect, it } from "vitest";
import { pointsBlock } from "../src/page-docs";

const point = { id: "ops-1", by: "operations-manager", version: 1,
  kind: "blocking", ground: "fact", wrong: "A <figure> with no basis",
  rule: "a figure has a basis", state: "fixed",
  closedBy: "operations-manager", closedIn: 2, notFixed: 1 };

describe("the points on the run page", () => {
  it("shows each point, who closed it and how, and the answers", () => {
    const h = pointsBlock({ returns: 2, ledger: [point,
      { ...point, id: "ops-2", kind: "note", ground: undefined,
        state: "recorded", closedBy: undefined, notFixed: 0 }],
    answers: [{ point: "ops-1", done: "Basis added." }] });
    for (const part of ["ops-1", "blocking (fact)", "fixed by "
      + "operations-manager in v2", "kept 1 time(s)", "recorded as an "
      + "open item", "Returned 2 time(s).", "ops-1: Basis added."]) {
      expect(h, part).toContain(part);
    }
    expect(h).toContain("A &lt;figure&gt; with no basis");
  });
  it("shows nothing for a document with no points", () => {
    expect(pointsBlock({})).toBe("");
  });
});
