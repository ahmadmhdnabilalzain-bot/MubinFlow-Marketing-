import { configDefaults, defineConfig } from "vitest/config";

// The journey tests (LEDGER 4sy): one end-to-end run for each launch
// service. They drive real code across packages, so they run one file
// at a time and are not part of any package's own suite.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    include: ["tests/journeys/*.test.ts"],
    setupFiles: ["tests/journeys/no-live-model.ts"],
    fileParallelism: false,
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});
