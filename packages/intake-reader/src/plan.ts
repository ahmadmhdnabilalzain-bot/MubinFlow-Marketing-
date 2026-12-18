// What a file is, decided from its bytes as well as its extension,
// and the plan of its pages. A file that says it is one kind and is
// another is unreadable, never guessed at.
import { sheetPlan, slidesPlan, wordPlan } from "./office";
import { pdfPlan } from "./pdf";
import { svgPlan } from "./svg";
import type { FileKind, Plan, ReaderLimits } from "./types";

const starts = (b: Uint8Array, s: string, at = 0) =>
  [...s].every((c, i) => b[at + i] === c.charCodeAt(0));

/** The media type of a picture by its first bytes, or null. */
export function pictureType(b: Uint8Array): string | null {
  if (b[0] === 0x89 && starts(b, "PNG", 1)) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (starts(b, "RIFF") && starts(b, "WEBP", 8)) return "image/webp";
  return null;
}

const TEXT = new Set(["txt", "md", "csv", "json", "js", "ts",
  "css"]);
const PIC = new Set(["png", "jpg", "jpeg", "webp"]);
const OFFICE: Record<string, FileKind> = { docx: "word", pptx: "slides",
  xlsx: "sheet" };

/** The kind a file's extension names; "unknown" if none. */
export function kindOf(ext: string): FileKind {
  if (TEXT.has(ext)) return "text";
  if (PIC.has(ext)) return "picture";
  if (ext === "pdf") return "pdf";
  if (ext === "svg") return "picture";
  return OFFICE[ext] ?? "unknown";
}

function textPlan(b: Uint8Array): Plan | null {
  try {
    const t = new TextDecoder("utf-8", { fatal: true }).decode(b)
      .replace(/^﻿/, "");
    return { kind: "text", pages: [{ n: 1, text: t }], leftOut: [] };
  } catch { return null; }
}

/** The plan of a file's pages; null if the file is not what its
 * extension says or cannot be opened. */
export async function planOf(
  b: Uint8Array, ext: string, lim: ReaderLimits,
): Promise<Plan | null> {
  switch (kindOf(ext)) {
    case "text": return textPlan(b);
    case "pdf": return starts(b, "%PDF") ? pdfPlan(b, lim) : null;
    case "word": return wordPlan(b);
    case "slides": return slidesPlan(b);
    case "sheet": return sheetPlan(b, lim);
    case "picture": {
      if (ext === "svg") return svgPlan(b);
      const mediaType = pictureType(b);
      return mediaType ? { kind: "picture", leftOut: [], pages: [{
        n: 1, text: "", see: { mediaType, data: b } }] } : null;
    }
    default: return null;
  }
}
