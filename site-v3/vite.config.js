import { defineConfig } from "vite";

export default defineConfig({
  build: {
    target: "es2022",
    rollupOptions: {
      input: { en: "index.html", ar: "ar/index.html" },
    },
  },
});
