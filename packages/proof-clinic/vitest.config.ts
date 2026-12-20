import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: { MARKETING_ARABIC_TEST_SHOW: "1" },
    testTimeout: 120000,
    globalSetup: ["./tests/global-setup.ts"],
  },
});
