import { configDefaults, defineConfig } from "vitest/config";

// Timeout: the first dynamic import of src loads @payroll/contract and
// @payroll/marketing, which takes several seconds on a loaded machine
// (tsx transform; prompt-cache itself is cheap). 5 s is too tight.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 30_000,
    // the reranker is on wherever its runtime is; a test of the plain
    // order does not depend on the machine it runs on
    env: { RERANK: "off" },
    setupFiles: ["./tests/setup-spend.ts"],
  },
});
