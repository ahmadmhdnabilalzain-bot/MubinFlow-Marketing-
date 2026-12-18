import { defineConfig } from "vitest/config";

/** Browser tests take a while: long timeouts, one file at a time. */
export default defineConfig({
  test: { testTimeout: 300000, hookTimeout: 300000, fileParallelism: false,
    maxWorkers: 1 },
});
