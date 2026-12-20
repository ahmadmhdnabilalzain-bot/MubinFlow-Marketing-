import { configDefaults, defineConfig } from "vitest/config";

/** Pictures are decoded and checked with ffmpeg: one file at a time. */
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 120000, fileParallelism: false },
});
