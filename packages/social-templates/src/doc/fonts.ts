// The faces a designed frame may be set in, read from the repository so
// a render never reaches for the network.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Face } from "./types";

const PACKAGES = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..", "..");
const WEB = path.join(PACKAGES, "brand-kit", "fonts", "web");
const STUDIO = path.join(PACKAGES, "studio", "assets", "fonts");

type File = [family: string, weight: string, file: string];
const FACE_FILES: Record<Face, File[]> = {
  sans: [["Doc Latin", "100 900", path.join(WEB, "inter-latin-wght.woff2")],
    ["Doc Arabic", "100 900",
      path.join(WEB, "noto-sans-arabic-arabic-wght.woff2")]],
  plex: [["Doc Latin", "400 500",
    path.join(STUDIO, "IBMPlexSans-Regular.woff2")],
  ["Doc Latin", "600 800", path.join(STUDIO, "IBMPlexSans-Bold.woff2")],
  ["Doc Arabic", "400 500",
    path.join(STUDIO, "IBMPlexSansArabic-Regular.woff2")],
  ["Doc Arabic", "600 800",
    path.join(STUDIO, "IBMPlexSansArabic-Bold.woff2")]],
};

export function faceCss(face: Face): string {
  return FACE_FILES[face].map(([family, weight, file]) => {
    if (!fs.existsSync(file)) throw new Error(`font missing: ${file} (run `
      + "node packages/studio/scripts/fetch-assets.mjs)");
    const b = fs.readFileSync(file).toString("base64");
    return `@font-face{font-family:"${family}";font-weight:${weight};`
      + `src:url(data:font/woff2;base64,${b}) format("woff2")}`;
  }).join("\n");
}
