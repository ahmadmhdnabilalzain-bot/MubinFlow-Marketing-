import { describe, expect, it } from "vitest";
import { flipAngle, flipTransform, otherFace } from "./flip";

describe("flip", () => {
  it("turns front to back and back to front", () => {
    expect(otherFace("front")).toBe("back");
    expect(otherFace(otherFace("front"))).toBe("front");
  });
  it("makes half a turn to the back, the other way in Arabic", () => {
    expect(flipAngle("front", false)).toBe(0);
    expect(flipAngle("back", false)).toBe(180);
    expect(flipAngle("back", true)).toBe(-180);
  });
  it("does not turn at all for reduced motion", () => {
    expect(flipTransform("back", false, true)).toBe("none");
    expect(flipTransform("back", false, false)).toBe("rotateY(180deg)");
  });
});
