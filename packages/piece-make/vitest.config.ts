import { defineConfig } from "vitest/config";

/** Renders take a while: long timeouts, one test file at a time. */
export default defineConfig({
  test: { testTimeout: 600000, hookTimeout: 600000,
    fileParallelism: false, maxWorkers: 1 },
});
