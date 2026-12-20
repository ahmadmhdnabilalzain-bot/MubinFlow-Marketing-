import { defineConfig } from "vitest/config";

// A build the test starts must draw the Arabic too (LEDGER 4me).
process.env["MARKETING_ARABIC_TEST_SHOW"] = "1";

/** Browser tests take a while: long timeouts, one file at a time. */
export default defineConfig({
  test: {
    env: { MARKETING_ARABIC_TEST_SHOW: "1" },
    testTimeout: 300000, hookTimeout: 300000, fileParallelism: false,
    maxWorkers: 1 },
});
