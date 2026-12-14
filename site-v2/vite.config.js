import { defineConfig } from "vite";
import { resolve } from "node:path";

// Two pages, one per language. `npm run render` writes their HTML.
export default defineConfig({
  build: {
    target: "es2022",
    rollupOptions: {
      input: {
        en: resolve(import.meta.dirname, "en/index.html"),
        ar: resolve(import.meta.dirname, "ar/index.html"),
        root: resolve(import.meta.dirname, "index.html"),
      },
    },
  },
});
