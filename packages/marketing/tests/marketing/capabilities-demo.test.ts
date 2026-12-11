import { describe, expect, it } from "vitest";
import { marketingDemoCapabilities }
  from "../../src/marketing/memory/capabilities-demo";

describe("the demonstration capabilities", () => {
  it("state a daily limit on every row", () => {
    const rows = marketingDemoCapabilities({});
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.quota, `${r.platform}/${r.operation}`).toBeDefined();
      expect(r.quota?.per).toBe("day");
    }
  });
});
