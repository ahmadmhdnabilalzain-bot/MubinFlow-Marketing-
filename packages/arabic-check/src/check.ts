// One check: text rules, shaping, read-back, page signs; one verdict.
import { readFileSync } from "node:fs";
import { ensureFont } from "@payroll/marketing-vector-kit";
import { hasOcrData, missingReason } from "./data";
import { checkPage, DEFAULT_MAX_BLOCKS, type PageInput,
  type PageOptions } from "./page";
import { readBackImage, readBackText, DEFAULT_SIZES } from "./readback";
import { digitFindings, directionFindings,
  punctuationFindings } from "./rules";
import { arabicRuns } from "./runs";
import { makeShaper, shapeFindings, type Shaper } from "./shape";
import type { CheckResult, DigitSet, Finding, SizeResult,
  Verdict } from "./types";

export type CheckInput = {
  /** Text to check; with `font` it is also shaped and rendered. */
  text?: string;
  /** What the text should read, when it may differ from `text`. */
  expected?: string;
  /** A font id from vector-kit's sources, or a path to a .ttf. */
  font?: string;
  /** A rendered PNG of `expected`, at `pngSize` px. */
  png?: Buffer; pngSize?: number;
  page?: PageInput; pageOptions?: PageOptions;
  digits?: DigitSet; sizes?: number[];
};

export type Checked = { result: CheckResult; crops: Map<string, Buffer> };

export const LIMITS = [
  "It checks letters and shaping, not meaning; the reader panel "
    + "judges meaning.",
  "OCR can misread a clean word, so a low read-back is unsure, not "
    + "failed, below 32 px.",
  "Images are scanned only as <img> and <svg>; CSS backgrounds are not.",
];

export async function loadShaper(font: string): Promise<Shaper> {
  const bytes = font.endsWith(".ttf") || font.endsWith(".otf")
    ? readFileSync(font) : await ensureFont(font);
  return makeShaper(new Uint8Array(bytes), font);
}

export function textFindings(text: string, digits: DigitSet,
  shaper?: Shaper): Finding[] {
  const runs = arabicRuns(text);
  const out = runs.flatMap((r) => [...digitFindings(text, r, digits),
    ...punctuationFindings(text, r), ...directionFindings(text, r)]);
  return shaper ? out.concat(shapeFindings(shaper, text, runs)) : out;
}

export function decide(findings: Finding[], sizes: SizeResult[],
  ocr: boolean): { verdict: Verdict; reasons: string[] } {
  const reasons: string[] = [];
  const errors = findings.filter((f) => f.level === "error");
  if (errors.length) reasons.push(`${errors.length} error finding(s)`);
  const failed = sizes.filter((s) => s.status === "failed");
  if (failed.length) reasons.push(
    `read-back failed at ${failed.map((s) => s.size).join(", ")} px`);
  if (errors.length || failed.length) return { verdict: "failed", reasons };
  if (!ocr) reasons.push("read-back did not run: " + missingReason());
  const weak = sizes.filter((s) => s.status === "unsure");
  if (weak.length) reasons.push(`read-back below the line at `
    + `${weak.map((s) => s.size).join(", ")} px`);
  const warns = findings.filter((f) => f.level === "warn").length;
  if (warns) reasons.push(`${warns} word(s) did not read back`);
  return { verdict: reasons.length ? "unsure" : "passed", reasons };
}

type Acc = { findings: Finding[]; sizes: SizeResult[];
  crops: Map<string, Buffer>; limits: string[] };

async function addText(i: CheckInput, a: Acc, ocr: boolean,
  digits: DigitSet): Promise<void> {
  const shaper = i.font ? await loadShaper(i.font) : undefined;
  const text = i.text as string;
  a.findings.push(...textFindings(text, digits, shaper));
  if (!shaper || !ocr) return;
  const rb = await readBackText({ shaper, text,
    sizes: i.sizes ?? DEFAULT_SIZES,
    ...(i.expected !== undefined ? { expected: i.expected } : {}) });
  a.sizes.push(...rb.sizes);
  a.findings.push(...rb.findings);
  rb.crops.forEach((v, k) => a.crops.set(k, v));
}

async function addPage(i: CheckInput, a: Acc, ocr: boolean,
  digits: DigitSet): Promise<void> {
  const pc = await checkPage(i.page as PageInput,
    { ...i.pageOptions, read: ocr });
  const shaper = i.font ? await loadShaper(i.font) : undefined;
  pc.texts.forEach((t) => a.findings.push(...textFindings(t, digits)));
  // Controls are not drawn for a screenshot: shape their text instead.
  pc.formTexts.forEach((t) => a.findings.push(
    ...textFindings(t, digits, shaper)));
  if (pc.cut > 0) a.limits.push(`${pc.cut} block(s) past the cap of `
    + `${i.pageOptions?.maxBlocks ?? DEFAULT_MAX_BLOCKS} were not read; `
    + `raise pageOptions.maxBlocks (--max-blocks) to read them`);
  a.limits.push(...pc.notes);
  a.findings.push(...pc.findings);
  a.sizes.push(...pc.sizes);
  pc.crops.forEach((v, k) => a.crops.set(k, v));
}

export async function runCheck(i: CheckInput): Promise<Checked> {
  if (i.png && !i.expected?.trim()) {
    throw new Error("a picture is read back against the words it should "
      + "say: give them");
  }
  const digits = i.digits ?? "western";
  const a: Acc = { findings: [], sizes: [], crops: new Map(),
    limits: [...LIMITS] };
  const ocr = hasOcrData();
  if (i.text !== undefined) await addText(i, a, ocr, digits);
  if (i.png && ocr) {
    const rb = await readBackImage(i.png, i.expected ?? "",
      i.pngSize ?? 32, a.crops);
    a.sizes.push(...rb.sizes);
    a.findings.push(...rb.findings);
  }
  if (i.page) await addPage(i, a, ocr, digits);
  const { verdict, reasons } = decide(a.findings, a.sizes, ocr);
  return { result: { verdict, reasons, findings: a.findings,
    readBack: a.sizes, limits: a.limits }, crops: a.crops };
}
