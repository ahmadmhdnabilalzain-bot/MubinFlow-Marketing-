import { defineConfig } from "vitest/config";

/** Pictures are decoded and checked with ffmpeg: one file at a time. */
export default defineConfig({
  test: { testTimeout: 120000, fileParallelism: false },
});
