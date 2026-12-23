import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 60000,
    // beforeAll builds the demo and starts Chromium; under a full run
    // the default 10 s hook limit is passed and the file is skipped.
    hookTimeout: 120000,
  },
});
