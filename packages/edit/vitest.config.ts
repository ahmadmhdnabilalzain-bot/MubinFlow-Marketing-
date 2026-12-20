import { configDefaults, defineConfig } from "vitest/config";

/** Renders take a while: long timeouts, and one test file at a time so
 * the machine is not starved for the other packages' tests. */
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    globalSetup: ["./tests/support/assets.ts"],
    testTimeout: 300000, hookTimeout: 600000, fileParallelism: false,
    maxWorkers: 1 },
});
