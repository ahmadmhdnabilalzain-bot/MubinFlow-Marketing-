// Builds the proof site into dist/: index.html (English, with the
// ?lang=ar swap), ar/index.html, 404.html, the script and the fonts.
// Fonts come from the @fontsource packages (SIL OFL 1.1) at build
// time; they are not committed.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync }
  from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { renderNotFound, renderPage, type Assets } from "../src/page";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DIST = join(root, "dist");
const req = createRequire(import.meta.url);

const FACES = [
  { pkg: "ibm-plex-sans", file: "ibm-plex-sans-latin-400-normal.woff2",
    family: "Plex Sans", weight: 400, range: "U+0000-00FF,U+2013-2014," +
      "U+2018-201D,U+2026,U+2192" },
  { pkg: "ibm-plex-sans", file: "ibm-plex-sans-latin-600-normal.woff2",
    family: "Plex Sans", weight: 600, range: "U+0000-00FF,U+2013-2014," +
      "U+2018-201D,U+2026,U+2192" },
  { pkg: "ibm-plex-sans-arabic",
    file: "ibm-plex-sans-arabic-arabic-400-normal.woff2",
    family: "Plex Arabic", weight: 400, range: "U+0600-06FF,U+0750-077F," +
      "U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F" },
  { pkg: "ibm-plex-sans-arabic",
    file: "ibm-plex-sans-arabic-arabic-600-normal.woff2",
    family: "Plex Arabic", weight: 600, range: "U+0600-06FF,U+0750-077F," +
      "U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F" },
];

function fontCss(prefix: string): string {
  return FACES.map((f) => `@font-face{font-family:"${f.family}";` +
    `font-weight:${f.weight};font-display:swap;` +
    `src:url(${prefix}fonts/${f.file}) format("woff2");` +
    `unicode-range:${f.range}}`).join("");
}

function copyFonts(): void {
  mkdirSync(join(DIST, "fonts"), { recursive: true });
  for (const f of FACES) {
    const dir = dirname(req.resolve(`@fontsource/${f.pkg}/package.json`));
    copyFileSync(join(dir, "files", f.file), join(DIST, "fonts", f.file));
  }
}

export async function buildSite(): Promise<string> {
  mkdirSync(join(DIST, "ar"), { recursive: true });
  await build({ entryPoints: [join(root, "src", "main.ts")],
    outfile: join(DIST, "app.js"), bundle: true, format: "esm",
    minify: true, target: "es2022", platform: "browser",
    logLevel: "error" });
  copyFonts();
  const css = readFileSync(join(root, "src", "site.css"), "utf8");
  const en: Assets = { css: fontCss("") + css,
    fonts: ["ibm-plex-sans-latin-600-normal.woff2",
      "ibm-plex-sans-latin-400-normal.woff2"] };
  const ar: Assets = { css: fontCss("../") + css,
    fonts: ["ibm-plex-sans-arabic-arabic-600-normal.woff2",
      "ibm-plex-sans-arabic-arabic-400-normal.woff2"] };
  writeFileSync(join(DIST, "index.html"), renderPage("en", en));
  writeFileSync(join(DIST, "ar", "index.html"),
    renderPage("ar", ar, "../"));
  writeFileSync(join(DIST, "404.html"), renderNotFound("en", en));
  writeFileSync(join(DIST, "ar", "404.html"),
    renderNotFound("ar", ar, "../"));
  return DIST;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log("built", await buildSite());
}
