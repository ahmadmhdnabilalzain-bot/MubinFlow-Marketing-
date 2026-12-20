import { configDefaults, defineConfig } from "vitest/config";

/** A film is finished in Blender: long timeouts, one file at a time. */
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 1500000, hookTimeout: 600000,
    fileParallelism: false, maxWorkers: 1 },
});
