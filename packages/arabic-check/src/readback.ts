// Read-back: render, OCR, normalise both sides, compare word by word.
import { diagnose, type Pair } from "./align";
import { tokenise, type Token } from "./normalise";
import { ocrWords, type OcrLang, type OcrWord } from "./ocr";
import { cropPng, renderText, scaleFor, type Box } from "./render";
import type { Shaper } from "./shape";
import type { Finding, SizeResult, Verdict } from "./types";

export const DEFAULT_SIZES = [16, 24, 32, 64];
/** Effective letter sizes the OCR is fed at; a word read at any one
 *  of them counts, because the engine is erratic near its optimum. */
export const OCR_SCALES = [24, 32, 40, 48];
/** At least nine words in ten read back: one slip in a short line. */
export const PASS_RATIO = 0.9;
/** Below half at 32 px or more, the text is not reading as written. */
export const FAIL_RATIO = 0.5;
export const FAIL_FROM_SIZE = 32;

export type ReadBack = {
  sizes: SizeResult[]; findings: Finding[]; crops: Map<string, Buffer>;
};

type Tok = { word: string; owner: number };
type Pass = { got: OcrWord[]; png: Buffer; pairs: Pair[]; toks: Tok[] };

function langFor(text: string): OcrLang {
  return /[A-Za-z]/.test(text) ? "ara+eng" : "ara";
}

async function readOnce(png: Buffer, size: number, eff: number,
  src: string[], lang: OcrLang): Promise<Pass> {
  const scaled = await scaleFor(png, eff / size);
  const got = await ocrWords(scaled, lang);
  const toks = got.flatMap((w, owner) => tokenise(w.text)
    .map((t) => ({ word: t.word, owner })));
  const { pairs } = diagnose(src, toks.map((t) => t.word));
  return { got, png: scaled, pairs, toks };
}

export function statusOf(ratio: number, size: number): Verdict {
  if (ratio >= PASS_RATIO) return "passed";
  return ratio < FAIL_RATIO && size >= FAIL_FROM_SIZE ? "failed"
    : "unsure";
}

function union(boxes: Box[]): Box {
  return { x0: Math.min(...boxes.map((b) => b.x0)),
    y0: Math.min(...boxes.map((b) => b.y0)),
    x1: Math.max(...boxes.map((b) => b.x1)),
    y1: Math.max(...boxes.map((b) => b.y1)) };
}

/** Where the unread word sits: what the OCR saw between its read
 *  neighbours, else the neighbours themselves. */
function gapBox(p: Pass, idx: number): Box | null {
  const before = p.pairs.filter((x) => x.src < idx).pop();
  const after = p.pairs.find((x) => x.src > idx);
  const a = before ? (p.toks[before.got] as Tok).owner : -1;
  const b = after ? (p.toks[after.got] as Tok).owner : p.got.length;
  const used = new Set(p.pairs.map((x) => (p.toks[x.got] as Tok).owner));
  const between = p.got.filter((_, i) => i > a && i < b && !used.has(i));
  if (between.length) return union(between.map((w) => w.box));
  const near = [p.got[a], p.got[b]].filter((w): w is OcrWord => !!w);
  return near.length ? union(near.map((w) => w.box)) : null;
}

async function cropFor(pass: Pass, idx: number,
  size: number, crops: Map<string, Buffer>): Promise<string> {
  const name = `crop-${size}px-word-${idx + 1}.png`;
  const box = gapBox(pass, idx);
  const png = box ? await cropPng(pass.png, box, 10) : pass.png;
  crops.set(name, png);
  return name;
}

async function unreadFindings(src: Token[], text: string, size: number,
  passes: Pass[], read: Set<number>, crops: Map<string, Buffer>):
  Promise<Finding[]> {
  const words = src.map((t) => t.word);
  const best = passes.reduce((a, b) => b.pairs.length > a.pairs.length
    ? b : a);
  const dxs = passes.map((p) => diagnose(words, p.toks.map((t) => t.word)));
  const findings: Finding[] = [];
  for (const [i, t] of src.entries()) {
    if (read.has(i)) continue;
    const rev = dxs.some((d) => d.kinds[i] === "letters-reversed");
    findings.push({ kind: rev ? "word-reversed" : "word-unread",
      level: rev ? "error" : "warn",
      message: rev ? `"${t.raw}" reads back with its letters turned round`
        : `"${t.raw}" did not read back at ${size} px`,
      where: { line: t.line, index: i, span: t.raw, size },
      crop: await cropFor(best, i, size, crops) });
  }
  if (dxs.some((d) => d.orderReversed)) {
    findings.push({ kind: "word-reversed", level: "error",
      message: "the words read back in the reverse order",
      where: { line: 0, index: 0, span: text.split("\n")[0] ?? "", size } });
  }
  return findings;
}

async function compareAt(src: Token[], text: string, png: Buffer,
  size: number, crops: Map<string, Buffer>): Promise<{
  result: SizeResult; findings: Finding[] }> {
  const words = src.map((t) => t.word);
  const lang = langFor(text);
  const passes: Pass[] = [];
  for (const eff of OCR_SCALES) {
    passes.push(await readOnce(png, size, eff, words, lang));
  }
  const read = new Set(passes.flatMap((p) => p.pairs.map((x) => x.src)));
  const findings = await unreadFindings(src, text, size, passes, read,
    crops);
  const ratio = words.length ? read.size / words.length : 1;
  return { result: { size, words: words.length, read: read.size,
    ratio, status: statusOf(ratio, size) }, findings };
}

/** Read an already rendered PNG (at its natural `size`) back. */
export async function readBackImage(png: Buffer, expected: string,
  size: number, crops: Map<string, Buffer> = new Map()): Promise<ReadBack> {
  const src = tokenise(expected);
  const { result, findings } = await compareAt(src, expected, png, size,
    crops);
  return { sizes: [result], findings, crops };
}

export type TextReadOptions = {
  shaper: Shaper; other?: Shaper; text: string; expected?: string;
  sizes?: number[];
};

/** Render `text` in the font at each size and read it back against
 *  `expected` (the text itself when none is given). */
export async function readBackText(o: TextReadOptions): Promise<ReadBack> {
  const expected = o.expected ?? o.text;
  const src = tokenise(expected);
  const out: ReadBack = { sizes: [], findings: [], crops: new Map() };
  for (const size of o.sizes ?? DEFAULT_SIZES) {
    const png = await renderText(o.shaper, o.text, size, o.other);
    const r = await compareAt(src, expected, png, size, out.crops);
    out.sizes.push(r.result);
    out.findings.push(...r.findings);
  }
  return out;
}
