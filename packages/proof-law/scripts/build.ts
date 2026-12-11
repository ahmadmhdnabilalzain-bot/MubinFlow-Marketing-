// Builds the site into dist/site: pages, app.js and the fonts.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { FONT_FILES } from "../src/css-base";
import { buildPages } from "../src/site";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = join(root, "dist", "site");
const FONTS = join(root, "node_modules", "@fontsource-variable");

const SOURCES: Record<string, string> = {
  [FONT_FILES.latin]: join(FONTS, "newsreader", "files",
    "newsreader-latin-wght-normal.woff2"),
  [FONT_FILES.arabic]: join(FONTS, "noto-naskh-arabic", "files",
    "noto-naskh-arabic-arabic-wght-normal.woff2"),
};

export async function buildSite(out = OUT): Promise<string> {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "fonts"), { recursive: true });
  await build({
    entryPoints: [join(root, "src", "client", "app.ts")],
    outfile: join(out, "app.js"), bundle: true, format: "esm",
    minify: true, target: "es2022", platform: "browser", logLevel: "error",
  });
  for (const [to, from] of Object.entries(SOURCES)) {
    copyFileSync(from, join(out, to));
  }
  for (const [path, html] of Object.entries(buildPages())) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), html);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log("built", await buildSite());
}
