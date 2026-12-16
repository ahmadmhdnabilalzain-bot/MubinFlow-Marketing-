import { describe, expect, it } from "vitest";
import { MarketingServiceOrder } from "@payroll/contract";
import { marketingCapMirror } from "../../../src/marketing/services/job-folder";

describe("the cap of a job", () => {
  it("is a field of the order record", () => {
    const r = MarketingServiceOrder.safeParse({ capUsd: -1 });
    expect(r.success ? [] : r.error.issues.map((i) => i.path.join(".")))
      .toContain("capUsd");
  });
  it("is mirrored in order-file/cap.json, and only when held", () => {
    const base = "clients/C-0001/jobs/C-0001-J001-website";
    expect(marketingCapMirror(base, [{ id: "o1" }])).toEqual([]);
    const [f] = marketingCapMirror(base, [{ id: "o1", capUsd: 2.5 }]);
    expect(f?.path).toBe(`${base}/order-file/cap.json`);
    expect(JSON.parse(f?.content ?? "")).toEqual({ capUsd: 2.5 });
  });
});
