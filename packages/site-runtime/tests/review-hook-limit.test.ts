// Review (LEDGER 4vd): the browser test files build the demo and start
// Chromium in beforeAll. In a full run the machine is busy and the old
// 10 s hook limit was passed, which skipped every test in the file. The
// hook limit must be at least the test limit.
import { describe, expect, it } from "vitest";
import config from "../vitest.config";

describe("browser tests under a busy machine", () => {
  it("lets the set-up hook take as long as a test may", () => {
    const t = (config as { test: { testTimeout: number;
      hookTimeout?: number } }).test;
    expect(t.hookTimeout ?? 10000).toBeGreaterThanOrEqual(t.testTimeout);
  });
});
