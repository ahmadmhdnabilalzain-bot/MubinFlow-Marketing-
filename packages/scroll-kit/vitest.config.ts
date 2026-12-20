import { configDefaults, defineConfig } from "vitest/config";

/** The tests make a small film with ffmpeg: allow it time. */
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 60000, hookTimeout: 60000 },
});
