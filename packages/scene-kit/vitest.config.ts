import { configDefaults, defineConfig } from "vitest/config";

// Blender and ffmpeg runs are slow on a busy machine.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 120_000,
  },
});
