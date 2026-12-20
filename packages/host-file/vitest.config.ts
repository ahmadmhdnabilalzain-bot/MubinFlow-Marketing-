import { configDefaults, defineConfig } from "vitest/config";

// These tests write and read real folders; on a busy machine the
// default five seconds is too short for the damaged-folder cases.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 30_000,
  },
});
