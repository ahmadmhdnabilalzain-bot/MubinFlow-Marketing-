// The fonts a page embeds, read from disk once, so a render never
// reaches for the network and Arabic joins the same way every time.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { FontKey } from "./types";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "..", "fonts");

export const FONT_FILES: Record<FontKey, { file: string; name: string;
  weights: string; fallback: string }> = {
  fraunces: { file: "fraunces.woff2", name: "Fraunces", weights: "100 900",
    fallback: "Georgia, serif" },
  bricolage: { file: "bricolage.woff2", name: "Bricolage Grotesque",
    weights: "200 800", fallback: "Arial, sans-serif" },
  roboto: { file: "roboto-flex.woff2", name: "Roboto Flex",
    weights: "100 1000", fallback: "Arial, sans-serif" },
  kufi: { file: "kufi.woff2", name: "Noto Kufi Arabic", weights: "100 900",
    fallback: "sans-serif" },
  noto: { file: "noto-arabic.woff2", name: "Noto Sans Arabic",
    weights: "100 900", fallback: "sans-serif" },
};

const cache = new Map<FontKey, string>();

function face(k: FontKey): string {
  let css = cache.get(k);
  if (!css) {
    const f = FONT_FILES[k];
    const b = fs.readFileSync(path.join(DIR, f.file)).toString("base64");
    css = `@font-face{font-family:"${f.name}";font-weight:${f.weights};`
      + `src:url(data:font/woff2;base64,${b}) format("woff2")}`;
    cache.set(k, css);
  }
  return css;
}

/** The @font-face rules for the keys, each once. */
export const facesOf = (keys: FontKey[]): string =>
  [...new Set(keys)].map(face).join("\n");

export const stackOf = (k: FontKey): string =>
  `"${FONT_FILES[k].name}", ${FONT_FILES[k].fallback}`;
