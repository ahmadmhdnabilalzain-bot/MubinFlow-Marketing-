// Bundles the gallery page with esbuild into one HTML file.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const PLEX_DIR = resolve(here, "../../../node_modules/.pnpm/@fontsource+ibm-"
  + "plex-sans-arabic@5.3.1/node_modules/@fontsource/ibm-plex-sans-arabic/"
  + "files");

/** The brand's Arabic face, from the installed package, for the gallery
 * only (the library ships no font); nothing is added when it is not
 * installed, and the system face shows. */
function plexArabic(): string {
  if (!existsSync(PLEX_DIR)) return "";
  return [400, 500, 600, 700].map((w) => {
    const b = readFileSync(join(PLEX_DIR,
      `ibm-plex-sans-arabic-arabic-${w}-normal.woff2`)).toString("base64");
    return `@font-face{font-family:"IBM Plex Sans Arabic";font-weight:${w};`
      + `src:url(data:font/woff2;base64,${b}) format("woff2")}`;
  }).join("");
}
/** The brand's Latin face (OFL), embedded for the gallery page only. */
function montserrat(): string {
  const f = join(here, "../gallery/fonts/montserrat-latin-wght-normal.woff2");
  if (!existsSync(f)) return "";
  return `@font-face{font-family:"Montserrat Variable";font-weight:100 900;`
    + `src:url(data:font/woff2;base64,${readFileSync(f).toString("base64")})`
    + ` format("woff2")}`;
}

const PAGE_CSS = montserrat() + plexArabic() + "body{margin:0}"
  + ".gal-item:not(:only-child){border-block-end:1px solid #8883}"
  + ".gal-label{font:600 12px/1 ui-monospace,monospace;padding:6px 10px;"
  + "background:#8882;margin:0}"
  + ".gal-showcase{background:var(--mf-surface);padding:clamp(24px,4vw,56px)"
  + ";min-block-size:100vh}.gal-showcase .gal-item{border:0}"
  + ".gal-head{position:relative;isolation:isolate;overflow:hidden;"
  + "border-radius:24px;min-block-size:17rem;display:flex;"
  + "align-items:flex-end;padding:clamp(24px,4vw,48px);color:#f3f5f8;"
  + "margin-block-end:40px;box-shadow:var(--mf-shadow-3)}"
  + ".gal-cover{position:absolute;inset:0;z-index:-2}"
  + ".gal-head::after{content:'';position:absolute;inset:0;z-index:-1;"
  + "background:linear-gradient(90deg,oklch(0.194 0.016 256.8 / .88),"
  + "oklch(0.194 0.016 256.8 / .35) 70%,transparent)}"
  + ".gal-head-text{max-inline-size:40rem}"
  + ".gal-head h1{font-size:clamp(2rem,4vw,3rem);letter-spacing:-.04em;"
  + "line-height:1.1;margin:10px 0;font-weight:760}"
  + ".gal-head p{margin:0;color:#d4d9e0;font-size:1.0625rem}"
  + ".gal-head .gal-kicker{font-size:.8125rem;font-weight:650;"
  + "color:#f2c230;letter-spacing:.04em;text-transform:uppercase}"
  + ".gal-spec{margin-block:44px}.gal-spec-head{display:flex;"
  + "flex-wrap:wrap;align-items:baseline;gap:4px 16px;margin-block-end:14px}"
  + ".gal-spec-head h2{margin:0;font-size:1.0625rem;font-weight:650}"
  + ".gal-spec-head p{margin:0;color:var(--mf-fg-2);font-size:.9375rem}"
  + ".gal-showcase .mf-dialog:not([open]){display:none}"
  + ".gal-showcase div.mf-dialog{display:block;margin:8px auto 40px}"
  + ".gal-spec[data-spec=accordion] .gal-frame{padding:clamp(24px,5vw,64px)}"
  + ".gal-usage{display:grid;gap:16px;margin-block-start:14px;"
  + "grid-template-columns:minmax(0,1fr)}"
  + "@media(min-width:56rem){.gal-usage{grid-template-columns:"
  + "minmax(0,.9fr) minmax(0,1.1fr)}}"
  + ".gal-code{margin:0;padding:16px 18px;border-radius:14px;"
  + "background:var(--mf-ink-2);color:#e9edf2;overflow:auto;"
  + "font:500 .8125rem/1.65 ui-monospace,SFMono-Regular,Menlo,monospace;"
  + "box-shadow:var(--mf-shadow-1)}"
  + ".gal-props{border-collapse:collapse;font-size:.8125rem;inline-size:100%;"
  + "background:var(--mf-card-bg);border-radius:14px;overflow:hidden;"
  + "box-shadow:0 0 0 1px var(--mf-hair)}"
  + ".gal-props th,.gal-props td{padding:8px 12px;text-align:start;"
  + "border-block-end:1px solid var(--mf-hair);vertical-align:top}"
  + ".gal-props th{font-size:.75rem;letter-spacing:.04em;"
  + "text-transform:uppercase;color:var(--mf-fg-2)}"
  + ".gal-props code{font:600 .75rem ui-monospace,monospace}"
  + ".gal-frame{--mf-block:clamp(2.25rem,4vw,3.75rem);"
  + "border:1px solid var(--mf-hair);border-radius:18px;"
  + "overflow:hidden;background:var(--mf-bg);box-shadow:var(--mf-shadow-2)}";

/** Writes `<outDir>/index.html` and returns its path. */
export async function buildGallery(outDir: string): Promise<string> {
  mkdirSync(outDir, { recursive: true });
  const r = await build({
    entryPoints: [resolve(here, "../gallery/page.tsx")], bundle: true,
    write: false, minify: true, format: "iife", platform: "browser",
    jsx: "automatic", target: "es2022",
    define: { "process.env.NODE_ENV": '"production"' },
    // a test run draws Arabic pages with the Arabic shown (LEDGER 4me)
    ...(process.env["MARKETING_ARABIC_TEST_SHOW"] === "1" ? { banner: {
      js: "globalThis.__MARKETING_ARABIC_SHOW__=true;" } } : {}),
  });
  const js = r.outputFiles[0]!.text.replace(/<\/script/g, "<\\/script");
  const html = `<!doctype html><html><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<title>MubinFlow marketing components</title>`
    + `<style>${PAGE_CSS}</style></head><body><div id="app"></div>`
    + `<script>${js}</script></body></html>`;
  const file = join(outDir, "index.html");
  writeFileSync(file, html);
  return file;
}
