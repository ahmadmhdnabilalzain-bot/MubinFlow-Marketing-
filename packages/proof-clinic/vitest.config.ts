import { defineConfig } from "vitest/config";

// A build the test starts must draw the Arabic too (LEDGER 4me).
process.env["MARKETING_ARABIC_TEST_SHOW"] = "1";

export default defineConfig({
  test: {
    env: { MARKETING_ARABIC_TEST_SHOW: "1" },
    testTimeout: 120000,
    globalSetup: ["./tests/global-setup.ts"],
  },
});
