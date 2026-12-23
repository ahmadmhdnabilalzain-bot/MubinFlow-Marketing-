import { describe, expect, it } from "vitest";
import { needFootage } from "../src/road";

describe("the road's test media", () => {
  it("says what to run when the footage was never fetched", () => {
    expect(() => needFootage(new URL("file:///no/such/scene.webm")))
      .toThrow("pnpm --filter @payroll/marketing-studio assets");
  });
  it("is satisfied by a file that is there", () => {
    expect(() => needFootage(new URL(import.meta.url))).not.toThrow();
  });
});
