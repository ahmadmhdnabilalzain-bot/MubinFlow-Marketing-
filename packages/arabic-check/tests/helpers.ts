// Fixtures are generated here from a font fetched into a git-ignored
// cache. Tests that need the font or OCR data skip when it is absent.
import { ensureFont } from "@payroll/marketing-vector-kit";
import { hasOcrData, missingReason } from "../src/data";
import { makeShaper, type Shaper } from "../src/shape";

export const KUFI = "noto-kufi-arabic-bold";
export const SANS = "noto-sans-bold";

export async function fontBytes(id: string): Promise<Buffer | null> {
  try { return await ensureFont(id); } catch { return null; }
}

export const kufiBytes = await fontBytes(KUFI);
export const fontReady = kufiBytes !== null;
export const ocrReady = fontReady && hasOcrData();
export const skipWhy = fontReady ? missingReason()
  : "the Arabic font could not be fetched into the vector-kit cache";

export function kufi(): Shaper {
  return makeShaper(new Uint8Array(kufiBytes as Buffer), KUFI);
}

export const CLEAN = "مرحبا بكم في مبين فلو\nنساعد شركتك على النمو في الإمارات";
