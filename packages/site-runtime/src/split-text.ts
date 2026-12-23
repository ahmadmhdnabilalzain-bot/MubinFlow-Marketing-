import { nameAs } from "./name";
// Split text by word, line or character without ever cutting a joined
// script. Arabic letters change shape by their neighbours, so for any
// text with cursive letters the finest cut is the word.
// Code point ranges, written as numbers so the file stays plain ASCII.
const ARABIC_RANGES: [number, number][] = [
  [0x0600, 0x06ff], [0x0750, 0x077f], [0x0870, 0x089f], [0x08a0, 0x08ff],
  [0xfb50, 0xfdff], [0xfe70, 0xfeff],
];
// Other joined scripts: Syriac, Mandaic, Mongolian join letters too.
const CURSIVE_RANGES: [number, number][] = [
  ...ARABIC_RANGES, [0x0700, 0x074f], [0x0840, 0x085f], [0x1800, 0x18af],
];
const inRanges = (r: [number, number][], s: string): boolean =>
  [...s].some((ch) => {
    const c = ch.codePointAt(0)!;
    return r.some(([a, b]) => c >= a && c <= b);
  });

export type SplitMode = "words" | "lines" | "chars";

export const hasArabic = (s: string): boolean => inRanges(ARABIC_RANGES, s);
export const isCursive = (s: string): boolean =>
  inRanges(CURSIVE_RANGES, s);

// Words keep their trailing space out; the gap is a text node.
export function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

export function splitGraphemes(text: string): string[] {
  const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  return [...seg.segment(text)].map((s) => s.segment);
}

// The mode actually used: chars fall back to words for cursive text.
export function effectiveMode(text: string, want: SplitMode): SplitMode {
  return want === "chars" && isCursive(text) ? "words" : want;
}

// Group word offsets into lines: a new line starts when the top moves.
export function groupByTop(tops: number[], tolerance = 2): number[][] {
  const lines: number[][] = [];
  let last = Number.NaN;
  tops.forEach((t, i) => {
    if (lines.length === 0 || Math.abs(t - last) > tolerance) {
      lines.push([]);
      last = t;
    }
    lines[lines.length - 1]!.push(i);
  });
  return lines;
}

export interface Split {
  parts: HTMLElement[];
  mode: SplitMode;
  revert: () => void;
}

function span(doc: Document, cls: string, text: string): HTMLElement {
  const s = doc.createElement("span");
  s.className = cls;
  s.textContent = text;
  s.style.display = "inline-block";
  s.setAttribute("aria-hidden", "true");
  return s;
}

function wordSpans(el: HTMLElement, text: string): HTMLElement[] {
  const doc = el.ownerDocument;
  el.textContent = "";
  return splitWords(text).flatMap((w, i, all) => {
    const s = span(doc, "split-word", w);
    el.append(s);
    if (i < all.length - 1) el.append(doc.createTextNode(" "));
    return [s];
  });
}

function charSpans(el: HTMLElement, text: string): HTMLElement[] {
  const doc = el.ownerDocument;
  el.textContent = "";
  const out: HTMLElement[] = [];
  splitWords(text).forEach((w, wi, all) => {
    const word = doc.createElement("span");
    word.style.display = "inline-block";
    word.setAttribute("aria-hidden", "true");
    for (const g of splitGraphemes(w)) {
      const c = span(doc, "split-char", g);
      word.append(c);
      out.push(c);
    }
    el.append(word);
    if (wi < all.length - 1) el.append(doc.createTextNode(" "));
  });
  return out;
}

function lineSpans(el: HTMLElement, text: string): HTMLElement[] {
  const words = wordSpans(el, text);
  const lines = groupByTop(words.map((w) => w.offsetTop));
  el.textContent = "";
  const doc = el.ownerDocument;
  return lines.map((idx, n) => {
    const line = span(doc, "split-line", idx.map((i) => splitWords(text)[i])
      .join(" "));
    el.append(line);
    if (n < lines.length - 1) el.append(doc.createTextNode(" "));
    line.style.display = "block";
    return line;
  });
}

// The element keeps its full text for screen readers and search: the
// parts are hidden from them and revert() puts the original back.
export function splitElement(el: HTMLElement, want: SplitMode): Split {
  const text = (el.textContent ?? "").trim();
  const original = el.innerHTML;
  const mode = effectiveMode(text, want);
  const unname = nameAs(el, text);
  const parts = mode === "chars" ? charSpans(el, text) :
    mode === "lines" ? lineSpans(el, text) : wordSpans(el, text);
  return {
    parts, mode,
    revert: () => {
      el.innerHTML = original;
      unname();
    },
  };
}
