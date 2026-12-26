// What a seat said keeps its line breaks in every record that holds it.
import { describe, expect, it } from "vitest";
import {
  MarketingGuideCheck, MarketingGuideTask,
  MarketingMeetingAction, MarketingMeetingCloseInput,
  MarketingMeetingContributeInput, MarketingMeetingDissent,
} from "../src";

const two = "first line\nsecond line";

describe("a seat's words of two lines", () => {
  it("are taken by every meeting field", () => {
    const d = { attendee: "copywriter", why: two };
    expect(MarketingMeetingDissent.parse(d).why).toBe(two);
    const a = { owner: "copywriter", what: two, due: "2026-02-01" };
    expect(MarketingMeetingAction.parse(a).what).toBe(two);
    expect(MarketingMeetingCloseInput.shape.decisions.parse([two]))
      .toEqual([two]);
    expect(MarketingMeetingContributeInput.shape.ideas.parse([two]))
      .toEqual([two]);
  });
  it("are taken as the reason a guide task is held", () => {
    expect(MarketingGuideTask.shape.heldBecause.parse(two)).toBe(two);
    const c = { round: 1, by: "reviewer", passed: false,
      at: "2026-02-01T00:00:00Z",
      steps: [{ id: "s1", ok: false, note: two }] };
    expect(MarketingGuideCheck.parse(c).steps[0]!.note).toBe(two);
  });
});
