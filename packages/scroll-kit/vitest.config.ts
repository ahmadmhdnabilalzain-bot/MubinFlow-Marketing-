import { defineConfig } from "vitest/config";

/** The tests make a small film with ffmpeg: allow it time. */
export default defineConfig({
  test: { testTimeout: 60000, hookTimeout: 60000 },
});
