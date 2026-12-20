import { configDefaults, defineConfig } from "vitest/config";

/** The 3D unit is a package of its own and runs its own tests. */
export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, ".claude/**", "three-d/**"],
  },
});
