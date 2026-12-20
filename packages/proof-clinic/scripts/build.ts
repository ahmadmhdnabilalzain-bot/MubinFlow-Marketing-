// Builds dist/: four pages in two languages, one stylesheet, one script.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync }
  from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build as bundle } from "esbuild";
import { book, messages } from "../src/book";
import { SERVICES } from "../src/content-data";
import { LANGS, PAGE_PATHS, hrefOf, type Lang, type PageId }
  from "../src/i18n";
import { shell } from "../src/layout";
import { doctors, home, services } from "../src/pages";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const FONTS = ["fraunces/files/fraunces-latin-500-normal",
  "ibm-plex-sans/files/ibm-plex-sans-latin-400-normal",
  "ibm-plex-sans/files/ibm-plex-sans-latin-600-normal",
  "ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal",
  "ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal"];

function write(file: string, body: string): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}

const json = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");

function bookScript(lang: Lang): string {
  return `<script type="application/json" id="msgs">${json(
    messages(lang))}</script>
<script type="application/json" id="svc">${json(
    SERVICES.map((s) => s.id))}</script>
<script src="/assets/form.js" defer></script>`;
}

function render(page: PageId, lang: Lang): string {
  if (page === "book") return shell(page, lang, book(lang),
    bookScript(lang));
  const main = { home, services, doctors }[page](lang);
  return shell(page, lang, main);
}

async function assets(): Promise<void> {
  const css = ["tokens", "base", "parts", "pages"].map((n) =>
    readFileSync(join(root, "src/css", n + ".css"), "utf8")).join("\n");
  write(join(dist, "assets/site.css"), css);
  for (const f of FONTS) {
    const name = f.split("/").pop() + ".woff2";
    const pkg = f.split("/")[0]!;
    cpSync(join(root, "node_modules/@fontsource", pkg, "files",
      name), join(dist, "assets/fonts", name));
  }
  await bundle({ entryPoints: [join(root, "src/form-client.ts")],
    outfile: join(dist, "assets/form.js"), bundle: true,
    minify: true, format: "iife", target: "es2020",
    // a test run draws Arabic pages with the Arabic shown (LEDGER 4me)
    ...(process.env["MARKETING_ARABIC_TEST_SHOW"] === "1" ? { banner: { js:
      "globalThis.__MARKETING_ARABIC_SHOW__=true;" } } : {}) });
}

async function main(): Promise<void> {
  rmSync(dist, { recursive: true, force: true });
  for (const lang of LANGS) {
    for (const page of Object.keys(PAGE_PATHS) as PageId[]) {
      write(join(dist, hrefOf(page, lang), "index.html"),
        render(page, lang));
    }
  }
  await assets();
  console.log("built", dist);
}

await main();
