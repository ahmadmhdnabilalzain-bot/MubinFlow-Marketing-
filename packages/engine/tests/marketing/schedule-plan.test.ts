import { describe, expect, it } from "vitest";
import {
  marketingAddWorkingDays, 
  marketingWorkingDaysBetween, 
} from "../../src/marketing";

// 2026-12-07 is a Monday. Weekend: Saturday and Sunday.
const T = (id: string, days: number, after: string[] = []) =>
  ({ id, days, after });
const tasks = [T("a", 2), T("b", 3, ["a"]), T("c", 1, ["a"]),
  T("d", 2, ["b", "c"])];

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



