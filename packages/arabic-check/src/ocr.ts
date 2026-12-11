// OCR through tesseract.js (Apache-2.0). One worker is kept and reused.
import { PSM, createWorker, type Worker } from "tesseract.js";
import { TESSDATA_DIR, hasOcrData, missingReason } from "./data";
import type { Box } from "./render";

export type OcrWord = { text: string; box: Box; confidence: number };

export type OcrLang = "ara" | "ara+eng";

const workers = new Map<OcrLang, Promise<Worker>>();

/** Page segmentation 6: one uniform block. The default mode finds
 *  nothing in a one-word image. */
async function start(lang: OcrLang): Promise<Worker> {
  if (!hasOcrData()) throw new Error(missingReason());
  const w = await createWorker(lang, 1, { langPath: TESSDATA_DIR,
    gzip: false, cacheMethod: "none" });
  // No learning between images: one word read in one block must not
  // change how the next block is read, so order cannot change counts.
  await w.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
    classify_enable_learning: "0", classify_enable_adaptive_matcher: "0" });
  return w;
}

/** Arabic-only text is read with Arabic data alone: mixing in English
 *  makes the engine invent Latin words for Arabic ones. */
export async function ocrWords(png: Buffer,
  lang: OcrLang = "ara"): Promise<OcrWord[]> {
  if (!workers.has(lang)) workers.set(lang, start(lang));
  const w = await (workers.get(lang) as Promise<Worker>);
  const res = await w.recognize(png, {}, { blocks: true });
  const out: OcrWord[] = [];
  for (const b of res.data.blocks ?? []) {
    for (const p of b.paragraphs) {
      for (const l of p.lines) {
        for (const x of l.words) {
          out.push({ text: x.text, box: x.bbox, confidence: x.confidence });
        }
      }
    }
  }
  return out;
}

export async function closeOcr(): Promise<void> {
  const all = [...workers.values()];
  workers.clear();
  for (const w of all) await (await w).terminate();
}
