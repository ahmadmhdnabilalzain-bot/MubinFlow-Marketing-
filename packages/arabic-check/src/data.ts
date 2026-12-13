// OCR language data is fetched at run time into a git-ignored cache.
// None is committed. Tesseract and its data are Apache-2.0.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const CACHE_DIR = join(
  dirname(fileURLToPath(import.meta.url)), "..", ".cache");
export const TESSDATA_DIR = join(CACHE_DIR, "tessdata");

const BASE =
  "https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/main";
export const LANGS = ["ara", "eng"] as const;
export type Lang = (typeof LANGS)[number];

export function langPath(l: Lang): string {
  return join(TESSDATA_DIR, `${l}.traineddata`);
}

/** True when every OCR language file is in the cache. */
export function hasOcrData(): boolean {
  return LANGS.every((l) => existsSync(langPath(l)));
}

export function missingReason(): string {
  return `OCR data is not in ${TESSDATA_DIR}; run "pnpm --filter `
    + `./packages/arabic-check data" to fetch it`;
}

async function get(url: string): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`fetch ${url}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

export async function fetchOcrData(): Promise<void> {
  mkdirSync(TESSDATA_DIR, { recursive: true });
  for (const l of LANGS) {
    if (existsSync(langPath(l))) continue;
    writeFileSync(langPath(l), await get(`${BASE}/${l}.traineddata`));
  }
  const licence = await get(`${BASE}/LICENSE`);
  writeFileSync(join(TESSDATA_DIR, "LICENSE-Apache-2.0.txt"), licence);
}
