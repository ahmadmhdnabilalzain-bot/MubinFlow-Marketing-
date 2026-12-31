import { describe, expect, it } from "vitest";
import {
  marketingAddWorkingDays, 
  marketingWorkingDaysBetween, 
} from "../../src/marketing";

describe("working days", () => {
  it("skips the weekend and listed dates", () => {
    expect(marketingAddWorkingDays("2026-12-10", 3)).toBe("2026-12-15");
    expect(marketingAddWorkingDays("2026-12-10", 3, { weekend: [0, 6],
      holidays: ["2026-12-11"] })).toBe("2026-12-16");
    expect(marketingAddWorkingDays("2026-12-12", 0)).toBe("2026-12-14");
    expect(marketingAddWorkingDays("2026-12-15", -3)).toBe("2026-12-10");
  });
  it("counts days between, signed", () => {
    expect(marketingWorkingDaysBetween("2026-12-10", "2026-12-15")).toBe(3);
    expect(marketingWorkingDaysBetween("2026-12-15", "2026-12-10"))
      .toBe(-3);
    expect(marketingWorkingDaysBetween("2026-12-10", "nope")).toBeNull();
  });
});



