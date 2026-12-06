import { defineConfig } from "vitest/config";

/** Renders take a while: tests have their own long timeouts. */
export default defineConfig({
  test: { testTimeout: 300000, hookTimeout: 600000 },
});
