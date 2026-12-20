import { configDefaults, defineConfig } from "vitest/config";

// Starting the in-process PostgreSQL takes a few seconds on a busy
// machine, and the first test of a file pays for it. With
// MARKETING_TEST_NOW set the date is faked (tests/setup.ts).
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 60_000, hookTimeout: 60_000,
    setupFiles: ["./tests/setup.ts"] },
});
