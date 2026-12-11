// The local OCR: Tesseract through the Arabic checker's reader. Free,
// nothing leaves the machine. Its language data is a git-ignored cache
// (`pnpm --filter ./packages/arabic-check data` fetches it).
import fs from "node:fs";
import { hasOcrData, ocrWords, tokenise } from
  "@payroll/marketing-arabic-check";
import type { Ocr } from "./types";

export const ocrReady = (): boolean => hasOcrData();

export const localOcr: Ocr = {
  async words(png, lang) {
    const got = await ocrWords(fs.readFileSync(png),
      lang === "ar" ? "ara" : "ara+eng");
    return got.flatMap((w) => tokenise(w.text).map((t) => t.word));
  },
};

/** The words of `text` in the form the OCR's words are compared in. */
export const wordsOf = (text: string): string[] =>
  tokenise(text).map((t) => t.word);
