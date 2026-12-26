// An approved lesson is shown to no task before each proposer has
// confirmed the decision (the talk rule).
import { describe, expect, it } from "vitest";
import { marketingLessonMatch } from "../../../src/marketing";
import {
  ART, CLIENT, approved, confirmDecisions, rig,
} from "./lesson-kit";

describe("an approved lesson", () => {
  it("is in force only once its proposer has confirmed", async () => {
    const x = await rig();
    const id = await approved(x, {}, true);
    const shown = () => marketingLessonMatch(x.lessons.list(CLIENT),
      x.lessons.agency(), "marketing-strategist", ART).map((l) => l.id);
    expect(shown()).toEqual([]);
    await confirmDecisions(x);
    expect(shown()).toEqual([id]);
  });
});
