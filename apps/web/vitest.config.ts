import { configDefaults, defineConfig } from "vitest/config";

// The browser tests each start the application from this folder, and
// Next allows one development server for a folder: files run in turn.
// Components are read with the automatic JSX runtime (Next's own
// setting is "preserve", which a test cannot parse).
export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    exclude: [...configDefaults.exclude, ".claude/**"],
    fileParallelism: false },
});
