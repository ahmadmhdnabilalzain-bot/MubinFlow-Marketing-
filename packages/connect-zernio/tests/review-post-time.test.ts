// Independent review of the post door: a date that does not exist is not
// rolled over into another day, and an unclear answer is never read as a
// refusal (a refusal lets a later try send the same post again).
import { describe, expect, it } from "vitest";
import { postOutcome } from "../src/rules";
import { postTimeFault } from "../src/time";

const post = { content: "Fresh bread", idempotencyKey: "k",
  platforms: [{ platform: "instagram", accountId: "ig1" }] };
const NOW = "2026-12-21T06:00:00Z";

describe("a day that is not in the calendar", () => {
  it.each(["2027-02-30T10:00:00+04:00", "2027-04-31T10:00:00Z",
    "2027-01-07T24:00:00Z"])("refuses %s", (scheduledFor) => {
    expect(postTimeFault({ ...post, scheduledFor }, NOW))
      .toMatch(/not a real date/);
  });
  it("keeps the last day of a leap February", () => {
    expect(postTimeFault({ ...post,
      scheduledFor: "2028-02-29T23:30:00+04:00" }, NOW)).toBeNull();
  });
});

describe("an answer that does not say whether it was made", () => {
  it.each([408, 409])("tries %i again, never calls it refused", (s) => {
    expect(postOutcome(s, {})).toBe("retry");
  });
});
