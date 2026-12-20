// The two open fonts the type tests use, shared with packages/vector-kit:
// fetched once into its git-ignored cache (same names, same sources).
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const NOTO = "https://raw.githubusercontent.com/notofonts/notofonts"
  + ".github.io/main/fonts";
const FONTS: Record<string, string> = {
  "noto-sans-bold.ttf": `${NOTO}/NotoSans/hinted/ttf/NotoSans-Bold.ttf`,
  "noto-naskh-arabic-bold.ttf": `${NOTO}/NotoNaskhArabic/hinted/ttf/`
    + "NotoNaskhArabic-Bold.ttf",
};

export const FONT_DIR = path.resolve(__dirname,
  "../../../vector-kit/.cache/fonts");

/** The folder holding both fonts, fetching what is missing. */
export async function ensureFonts(): Promise<string> {
  mkdirSync(FONT_DIR, { recursive: true });
  for (const [file, url] of Object.entries(FONTS)) {
    const at = path.join(FONT_DIR, file);
    if (existsSync(at)) continue;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`fetch ${url}: ${res.status}`);
    writeFileSync(at, Buffer.from(await res.arrayBuffer()));
  }
  return FONT_DIR;
}
