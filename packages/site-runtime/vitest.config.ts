import { configDefaults, defineConfig } from "vitest/config";
import alone from "./alone.json";

// tools/test-alone.mjs runs alone.json's files by themselves (ALONE=1)
const only = process.env["ALONE"] === "1";

export default defineConfig({
  test: {
    ...(only ? { include: alone } : {}),
    exclude: [...configDefaults.exclude, ".claude/**",
      ...(only ? [] : alone)],
    testTimeout: 60000,
    // beforeAll builds the demo and starts Chromium; under a full run
    // the default 10 s hook limit is passed and the file is skipped.
    hookTimeout: 120000,
  },
});
