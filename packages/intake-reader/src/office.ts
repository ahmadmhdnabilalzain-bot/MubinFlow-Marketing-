// Word, PowerPoint and Excel files as plans: each is a zip of XML.
// Text is taken from it; a Word file or slide that holds only
// pictures has those pictures seen instead.
import { SLIDE, WORD, xmlLines } from "./office-text";
import { sheetPages } from "./office-sheet";
import type { PagePlan, Plan, ReaderLimits, SeePart } from "./types";
import { readZip, zipText, type ZipEntry } from "./zip";
import { attr, tokens } from "./xml";

const PIC: Record<string, string> = { png: "image/png",
  jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };

const MIN_TEXT = 12;
const num = (s: string) => Number(/(\d+)\.xml$/.exec(s)?.[1] ?? 0);
const byNum = (a: string, b: string) => num(a) - num(b);

function picture(z: Map<string, ZipEntry>, path: string): SeePart | null {
  const type = PIC[(/\.([a-z0-9]+)$/i.exec(path)?.[1] ?? "")
    .toLowerCase()];
  const d = z.get(path)?.read();
  return type && d ? { mediaType: type, data: d } : null;
}

/** A Word file: its text as one page; pictures if it holds no text. */
export function wordPlan(bytes: Uint8Array): Plan | null {
  const z = readZip(bytes);
  const main = z ? zipText(z, "word/document.xml") : null;
  if (!z || main === null) return null;
  const parts = [main, ...[...z.keys()].filter((k) =>
    /^word\/(header|footer)\d*\.xml$/.test(k)).sort(byNum)
    .map((k) => zipText(z, k) ?? "")];
  const lines = parts.flatMap((x) => xmlLines(x, WORD));
  const text = lines.join("\n");
  if (text.length >= MIN_TEXT) {
    return { kind: "word", pages: [{ n: 1, text }], leftOut: [] };
  }
  const pics = [...z.keys()].filter((k) => k.startsWith("word/media/"))
    .sort().map((k) => picture(z, k)).filter((p) => p !== null);
  return { kind: "word", leftOut: [], pages: pics.length === 0
    ? [{ n: 1, text }] : pics.map((see, i) => ({ n: i + 1, text: "",
      see })) };
}

function slideImages(z: Map<string, ZipEntry>, slide: string): SeePart[] {
  const rels = zipText(z, slide.replace("slides/", "slides/_rels/")
    + ".rels");
  if (rels === null) return [];
  const out: SeePart[] = [];
  for (const k of tokens(rels)) {
    const to = k.t === "text" ? null : attr(k.attrs, "Target");
    const p = to?.startsWith("../media/")
      ? picture(z, `ppt/media/${to.slice(9)}`) : null;
    if (p) out.push(p);
  }
  return out;
}

/** A PowerPoint file: each slide a page. */
export function slidesPlan(bytes: Uint8Array): Plan | null {
  const z = readZip(bytes);
  if (!z) return null;
  const names = [...z.keys()].filter((k) =>
    /^ppt\/slides\/slide\d+\.xml$/.test(k)).sort(byNum);
  if (names.length === 0) return null;
  const pages: PagePlan[] = [];
  names.forEach((name, i) => {
    const text = xmlLines(zipText(z, name) ?? "", SLIDE).join("\n");
    const pics = text.length >= MIN_TEXT ? [] : slideImages(z, name);
    const first = pics[0];
    pages.push(first ? { n: i + 1, text: "", see: first }
      : { n: i + 1, text });
  });
  return { kind: "slides", pages, leftOut: [] };
}

/** An Excel file: each sheet a page, rows as lines. */
export function sheetPlan(bytes: Uint8Array, lim: ReaderLimits):
Plan | null {
  const z = readZip(bytes);
  if (!z || !z.has("xl/workbook.xml")) return null;
  const r = sheetPages(z, lim.maxRows);
  return { kind: "sheet", pages: r.pages, leftOut: r.leftOut };
}
