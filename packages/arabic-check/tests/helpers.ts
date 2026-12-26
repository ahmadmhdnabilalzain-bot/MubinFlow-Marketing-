// Fixtures are generated here from a font fetched into a git-ignored
// cache: without it they fail, naming the address. Tests that need OCR
// data skip when it is absent.
import { ensureFont } from "@payroll/marketing-vector-kit";
import { hasOcrData, missingReason } from "../src/data";
import { makeShaper, type Shaper } from "../src/shape";

export const KUFI = "noto-kufi-arabic-bold";
export const SANS = "noto-sans-bold";

export const kufiBytes = await ensureFont(KUFI);
export const ocrReady = hasOcrData();
export const skipWhy = missingReason();

export function kufi(): Shaper {
  return makeShaper(new Uint8Array(kufiBytes), KUFI);
}

export const CLEAN = "مرحبا بكم في مبين فلو\nنساعد شركتك على النمو في الإمارات";
