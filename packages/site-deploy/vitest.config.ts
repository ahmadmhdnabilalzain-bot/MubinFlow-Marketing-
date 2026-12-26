import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { setupFiles: ["./tests/own-site-setup.ts"] },
});
