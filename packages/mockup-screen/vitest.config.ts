import { configDefaults, defineConfig } from "vitest/config";

// Browser renders in software WebGL are slow on a busy machine.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 180_000,
  },
});
