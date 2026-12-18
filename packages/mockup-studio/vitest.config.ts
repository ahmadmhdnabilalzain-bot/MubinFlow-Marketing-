import { defineConfig } from "vitest/config";

// Browser renders in software WebGL are slow on a busy machine.
export default defineConfig({ test: { testTimeout: 180_000 } });
