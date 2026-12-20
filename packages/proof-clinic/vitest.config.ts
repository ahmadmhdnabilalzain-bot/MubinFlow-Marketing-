import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 120000,
    globalSetup: ["./tests/global-setup.ts"],
  },
});
