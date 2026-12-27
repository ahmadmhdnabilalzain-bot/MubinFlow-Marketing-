import { configDefaults, defineConfig } from "vitest/config";
import { keptFolders }
  from "../../tools/lib/test-kept-folders.mjs";

// Starting the in-process PostgreSQL takes a few seconds on a busy
// machine, and the first test of a file pays for it.
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    testTimeout: 60_000, hookTimeout: 60_000,
    setupFiles: ["./tests/setup.ts"],
    // the folders the server and the web app share
    env: keptFolders() },
});
