import { defineConfig } from "vitest/config";

/** Renders take a while: long timeouts, one test file at a time. The
 * set-up fetches the studio's fonts when a fresh clone lacks them. */
export default defineConfig({
  test: { globalSetup: ["./tests/support/assets.ts"],
    testTimeout: 600000, hookTimeout: 600000,
    fileParallelism: false, maxWorkers: 1 },
});
