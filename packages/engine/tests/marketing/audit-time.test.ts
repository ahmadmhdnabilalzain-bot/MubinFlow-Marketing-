import { describe, expect, it } from "vitest";
import { marketingWeekBehind } from "../../src/marketing/figures-path";


const move = (n: number, taskId: string, from: string, to: string,
  timestamp: string, owner = "copywriter") =>
  ({ n, taskId, owner, from, to, timestamp });



describe("a week that began before the targets did", () => {
  it("is read without failing", () => {
    const row = { measure: "reach", baseline: { value: 100 },
      low: { d30: 110, d60: 120, d90: 130 } } as never;
    const days = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"];
    const read = days.map((day) => ({ day, state: "read" as const,
      figures: { reach: 1 } }));
    expect(marketingWeekBehind(row, "2026-12-10", days, read).behind)
      .toBeNull();
  });
});
