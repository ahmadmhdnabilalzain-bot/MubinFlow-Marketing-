import { describe, expect, it } from "vitest";
import { confusionCheck, nearest } from "../src/confusion";
import { GENERIC_MARKS } from "../src/generic";
import { silhouetteCheck, survival } from "../src/silhouette";
import { BARS, DISC, HAIR, RING } from "./fixtures";

describe("silhouette", () => {
  it("holds for a bold mark", async () => {
    const c = await silhouetteCheck(BARS);
    expect(c.summary).toContain("holds");
    expect(c.verdict).toBe("passed");
  });
  it("fails for a hairline mark that fades", async () => {
    const items = await survival(HAIR);
    const s16 = items.find((i) => i.kind === "size" && i.value === 16)!;
    expect(s16.ok).toBe(false);
    expect((await silhouetteCheck(HAIR)).verdict).toBe("failed");
  });
  it("reports blur items; heavy blur is not gated", async () => {
    const items = (await survival(RING)).filter((i) => i.kind === "blur");
    expect(items.map((i) => i.value)).toEqual([2, 4, 8, 16]);
    expect(items[3]!.ok).toBeNull();
  });
});

describe("confusion", () => {
  it("keeps the generic marks apart", async () => {
    for (const g of GENERIC_MARKS) {
      const others = GENERIC_MARKS.filter((o) => o.id !== g.id);
      const [full] = await nearest(g.svg, others);
      expect(full!.distance, g.id).toBeGreaterThan(10);
    }
  });
  it("flags a plain disc as the circle", async () => {
    const c = await confusionCheck(DISC);
    expect(c.verdict).toBe("failed");
    expect(c.summary).toContain("circle");
  });
  it("passes a distinct mark", async () => {
    expect((await confusionCheck(BARS)).verdict).toBe("passed");
    expect((await confusionCheck(RING)).verdict).toBe("passed");
  });
});
