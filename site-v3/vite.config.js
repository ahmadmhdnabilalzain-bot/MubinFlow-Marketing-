import { defineConfig } from "vite";

// One entry per page and language, as tools/render-pages.mjs writes them.
const pages = ["", "about", "marketing", "contact", "privacy", "terms"];
const input = {};
for (const lang of ["en", "ar"]) {
  for (const p of pages) {
    const dir = `${lang === "ar" ? "ar/" : ""}${p ? `${p}/` : ""}`;
    input[`${lang}-${p || "home"}`] = `${dir}index.html`;
  }
}

export default defineConfig({
  build: { target: "es2022", rollupOptions: { input } },
});
