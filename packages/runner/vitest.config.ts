import { configDefaults, defineConfig } from "vitest/config";

// Timeout: the first dynamic import of src loads @payroll/contract and
// @payroll/marketing, which takes several seconds on a loaded machine
// (tsx transform; prompt-cache itself is cheap). 5 s is too tight.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 30_000,
    setupFiles: ["./tests/setup-spend.ts"],
  },
});
