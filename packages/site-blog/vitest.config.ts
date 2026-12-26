import { configDefaults, defineConfig } from "vitest/config";

// the publish tests stand for our own site, with the made-up order
export default defineConfig({
  test: {
    setupFiles: ["../site-deploy/tests/own-site-setup.ts"],
    exclude: [...configDefaults.exclude, ".claude/**"],
  },
});
