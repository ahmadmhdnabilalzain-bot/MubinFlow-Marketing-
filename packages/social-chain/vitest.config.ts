import { defineConfig } from "vitest/config";

export default defineConfig({ test: { testTimeout: 280000,
  hookTimeout: 280000 } });
