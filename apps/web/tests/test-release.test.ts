// The release gate opens for a browser proof only by a test setting,
// and a production server will not start with it (LEDGER 5bz, 4cg).
import { describe, expect, it } from "vitest";
import { releaseOpenedForTest, testReleaseRefusal }
  from "../src/server/test-release";

const set = { MARKETING_TEST_OPEN_RELEASE: "1" };

describe("the test-only release setting", () => {
  it("leaves the gate shut when unset", () => {
    expect(releaseOpenedForTest({ NODE_ENV: "development" })).toBe(false);
    expect(testReleaseRefusal({ NODE_ENV: "production" })).toBeNull();
  });

  it("opens the gate on a development run", () => {
    expect(releaseOpenedForTest({ ...set, NODE_ENV: "development" }))
      .toBe(true);
  });

  it("stops a production server or host that carries it", () => {
    for (const env of [{ ...set, NODE_ENV: "production" },
      { ...set, MARKETING_HOST: "prod" }]) {
      expect(testReleaseRefusal(env)).toMatch(/not starting/);
      expect(releaseOpenedForTest(env)).toBe(false);
    }
  });
});
