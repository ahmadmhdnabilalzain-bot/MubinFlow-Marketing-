// A live host refuses paid renders without lasting storage for the jobs.
import { describe, expect, it } from "vitest";
import { paidRendersRefused } from "../src/paid-renders";

const live = { MARKETING_OUTSIDE_TOOLS: "required" };

describe("paid renders on a live host", () => {
  it("are refused without the folder, in words", () => {
    expect(paidRendersRefused(live)).toContain("MARKETING_PAID_JOBS");
  });
  it("go with it, and on a developer's machine without it", () => {
    expect(paidRendersRefused({ ...live, MARKETING_PAID_JOBS: "/d" }))
      .toBeNull();
    expect(paidRendersRefused({})).toBeNull();
  });
});
