// The weekly voice check is on the scheduler beside the other weekly
// jobs, and off until the host has the key.
import { describe, expect, it } from "vitest";
import { dueSlot, JOBS } from "../src/jobs-table";

describe("the weekly voice check", () => {
  const row = JOBS.find((j) => j.id === "voice-watch")!;
  it("is a weekly job of Monday morning", () => {
    expect(row.every).toBe("week");
    expect(dueSlot(row, "2026-12-07T06:00:00+04:00", "Asia/Dubai"))
      .toBe("2026-12-07");
  });
});
