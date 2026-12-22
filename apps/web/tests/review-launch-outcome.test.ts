// Cold review of the launch screens: the page says an act was done only
// when the record agrees. The outcome code travels in the address, so a
// reload or a bookmark must not claim more than happened.
import { describe, expect, it } from "vitest";
import { outcomeToShow } from "../src/lib/access-outcome";

const HELD = { held: true, at: "2026-12-22T10:00:00.000Z" } as const;
const GONE = { held: false, at: "2026-12-22T11:00:00.000Z" } as const;

describe("the outcome line of the host access card", () => {
  it("says saved only while access is held", () => {
    expect(outcomeToShow("saved", HELD)).toBe("saved");
    expect(outcomeToShow("saved", GONE)).toBeUndefined();
    expect(outcomeToShow("saved", null)).toBeUndefined();
  });
  it("says removed only once it is gone", () => {
    expect(outcomeToShow("removed", GONE)).toBe("removed");
    expect(outcomeToShow("removed", HELD)).toBeUndefined();
  });
  it("passes a refusal on, and nothing when there was no act", () => {
    expect(outcomeToShow("token-rejected", null)).toBe("token-rejected");
    expect(outcomeToShow(undefined, HELD)).toBeUndefined();
  });
});
