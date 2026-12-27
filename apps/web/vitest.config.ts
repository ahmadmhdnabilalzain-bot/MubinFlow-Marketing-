import { configDefaults, defineConfig } from "vitest/config";
import { keptFolders }
  from "../../tools/lib/test-kept-folders.mjs";

// The browser tests each start the application from this folder, and
// Next allows one development server for a folder: files run in turn.
// Components are read with the automatic JSX runtime (Next's own
// setting is "preserve", which a test cannot parse).
export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    // many tests open a whole host with its own database: two to three
    // seconds alone, past the default five on a busy machine
    testTimeout: 30_000,
    exclude: [...configDefaults.exclude, ".claude/**"],
    globalSetup: "tests/root-clean.ts",
    fileParallelism: false,
    // the folders the server and the web app share
    env: keptFolders() },
});
