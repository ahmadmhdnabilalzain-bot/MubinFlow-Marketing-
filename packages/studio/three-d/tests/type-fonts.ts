// The two open fonts the type tests use. packages/vector-kit fetches
// them: one source, its retry and its pinned sha-256. No font, no test:
// the error names the address.
import path from "node:path";
import { ensureFont, fontPath } from "../../../vector-kit/src/fonts";

const IDS = ["noto-sans-bold", "noto-naskh-arabic-bold"];

export const FONT_DIR = path.dirname(fontPath(IDS[0]!));

/** The folder holding both fonts, fetching what is missing. */
export async function ensureFonts(): Promise<string> {
  for (const id of IDS) await ensureFont(id);
  return FONT_DIR;
}
