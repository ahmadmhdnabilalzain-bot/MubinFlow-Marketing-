import { defineConfig } from "vitest/config";

// Blender and ffmpeg runs are slow on a busy machine.
export default defineConfig({ test: { testTimeout: 120_000 } });
