// Page signs: lang and dir on Arabic blocks, Arabic as DOM text, the
// face loaded, and each block read back from its own screenshot.
import { NAME_SHIM } from "../../site-look/src/name-shim.mjs";
import { readFileSync } from "node:fs";
import type { Browser, Page } from "playwright-core";
import { assertLocal, launch } from "./browser";
import { ocrWords } from "./ocr";
import { tokenise } from "./normalise";
import { readBackImage } from "./readback";
import { scanPage, type Block, type ScanResult } from "./page-scan";
import { blur, bringIn, capture, focusIn, readyToCapture,
  settle } from "./page-settle";
import type { Finding, SizeResult } from "./types";

export type PageInput = { url?: string; html?: string; file?: string };
export type PageCheck = {
  findings: Finding[]; sizes: SizeResult[]; crops: Map<string, Buffer>;
  blocks: number; texts: string[];
  /** Option, placeholder and control text, read from the DOM. */
  formTexts: string[];
  /** Blocks found past the cap, and so not read. */
  cut: number;
  /** Plain-words notes on what could not be read, for the report. */
  notes: string[];
};

export const DEFAULT_MAX_BLOCKS = 40;

/** `expectedFamily` is the font's own family name (what the browser
 *  reports for the face it drew with), not the CSS alias. */
export type PageOptions = {
  expectedFamily?: string; images?: boolean;
  /** Read each block back by OCR; off when no OCR data is cached. */
  read?: boolean;
  /** Most blocks read on a page; the rest are counted, not read. */
  maxBlocks?: number;
  /** Wait after fonts load, for entry animations, in ms. */
  settleMs?: number;
};

const AR_WORD = /[ء-ي]{2,}/;

async function load(page: Page, i: PageInput): Promise<void> {
  await page.addInitScript(NAME_SHIM);
  if (i.html !== undefined) await page.setContent(i.html);
  else if (i.file) await page.setContent(readFileSync(i.file, "utf8"));
  else {
    assertLocal(i.url as string);
    await page.goto(i.url as string, { waitUntil: "load" });
  }
}

function signFindings(b: Block): Finding[] {
  const where = { line: 0, index: b.id, span: b.text.slice(0, 40),
    selector: `[data-ac-id="${b.id}"]` };
  const out: Finding[] = [];
  if (!b.lang || !/^ar(-|$)/i.test(b.lang)) {
    out.push({ kind: "page-lang", level: "error", where,
      message: `Arabic block has lang="${b.lang ?? ""}", it needs "ar"` });
  }
  if (b.dir !== "rtl" || b.direction !== "rtl") {
    out.push({ kind: "page-dir", level: "error", where,
      message: `Arabic block has dir="${b.dir ?? ""}" (computed `
        + `${b.direction}), it needs "rtl"` });
  }
  return out;
}

async function faceFindings(page: Page, b: Block,
  o: PageOptions): Promise<Finding[]> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const doc = await cdp.send("DOM.getDocument");
  const q = await cdp.send("DOM.querySelector", { nodeId: doc.root.nodeId,
    selector: `[data-ac-id="${b.id}"]` });
  const r = await cdp.send("CSS.getPlatformFontsForNode",
    { nodeId: q.nodeId });
  await cdp.detach();
  const used = r.fonts.map((f) => f.familyName);
  const custom = r.fonts.some((f) => f.isCustomFont);
  const wanted = o.expectedFamily
    ? used.includes(o.expectedFamily) : true;
  if (custom && wanted) return [];
  return [{ kind: "face-not-loaded", level: "error",
    message: `no loaded web face draws this text (used: `
      + `${used.join(", ") || "none"})`,
    where: { line: 0, index: b.id, span: b.text.slice(0, 40),
      selector: `[data-ac-id="${b.id}"]` } }];
}

type Read = { s?: SizeResult; f: Finding[]; note?: string };

/** Put the block where a screenshot can see it; null when it is
 *  not shown (off screen and nothing focuses it into view). */
async function reveal(page: Page, b: Block): Promise<boolean> {
  const sel = `[data-ac-id="${b.id}"]`;
  if (b.off) return b.focusable && await focusIn(page, sel);
  await bringIn(page, sel);
  return true;
}

async function readBlock(page: Page, b: Block,
  crops: Map<string, Buffer>): Promise<Read> {
  if (!await reveal(page, b)) return { f: [],
    note: `block ${b.id} is not shown (off screen, not focusable)` };
  let png: Buffer;
  try {
    png = await capture(page, `[data-ac-id="${b.id}"]`);
  } catch {
    return { f: [], note: `block ${b.id} could not be captured` };
  }
  if (b.off) await blur(page);
  const size = Math.round(b.fontSize);
  const rb = await readBackImage(png, b.text, size, crops);
  for (const f of rb.findings) {
    f.where.selector = `[data-ac-id="${b.id}"]`;
    if (f.crop) {
      const bytes = crops.get(f.crop) as Buffer;
      crops.delete(f.crop);
      f.crop = `block-${b.id}-${f.crop}`;
      crops.set(f.crop, bytes);
    }
  }
  return { s: rb.sizes[0] as SizeResult, f: rb.findings };
}

async function imageFindings(page: Page, scan: ScanResult,
  crops: Map<string, Buffer>): Promise<Finding[]> {
  const dom = new Set(tokenise(scan.domText).map((t) => t.word));
  const out: Finding[] = [];
  for (let n = 0; n < Math.min(scan.images, 20); n++) {
    const sel = `[data-ac-img="${n}"]`;
    const png = await page.locator(sel).screenshot();
    const words = (await ocrWords(png)).filter((w) => w.confidence >= 60
      && AR_WORD.test(w.text)).flatMap((w) => tokenise(w.text));
    const fresh = words.filter((w) => !dom.has(w.word));
    if (fresh.length < 2) continue;
    const name = `image-${n}.png`;
    crops.set(name, png);
    out.push({ kind: "arabic-as-image", level: "error", crop: name,
      message: "Arabic words are drawn in an image, not set as text",
      where: { line: 0, index: n, span: fresh.map((w) => w.raw).join(" "),
        selector: sel } });
  }
  return out;
}

/** The same page gives the same findings: order never depends on
 *  where a block sits in the source. */
function canonical(res: PageCheck): void {
  const key = (f: Finding) => `${f.kind}|${f.where.span}|`
    + `${f.where.size ?? 0}|${f.message}`;
  res.findings.sort((a, b) => key(a).localeCompare(key(b)));
  res.sizes.sort((a, b) => a.size - b.size || a.words - b.words
    || a.read - b.read);
  res.texts.sort();
  res.formTexts.sort();
}

async function checkBlock(page: Page, b: Block, o: PageOptions,
  res: PageCheck): Promise<void> {
  res.findings.push(...signFindings(b));
  if (b.form) { res.formTexts.push(b.text); return; }
  res.texts.push(b.text);
  if (b.off && !b.focusable) { res.notes.push(
    `block ${b.id} is not shown (off screen, not focusable)`); return; }
  if (!b.off) res.findings.push(...await faceFindings(page, b, o));
  if (o.read === false) return;
  const r = await readBlock(page, b, res.crops);
  if (r.note) res.notes.push(r.note);
  if (r.s) res.sizes.push(r.s);
  res.findings.push(...r.f);
}

export async function checkPage(i: PageInput,
  o: PageOptions = {}, shared?: Browser): Promise<PageCheck> {
  const browser = shared ?? await launch();
  try {
    const page = await browser.newPage();
    await load(page, i);
    await settle(page, o.settleMs);
    const scan = await page.evaluate(scanPage,
      { max: o.maxBlocks ?? DEFAULT_MAX_BLOCKS });
    const res: PageCheck = { findings: [], sizes: [],
      crops: new Map(), blocks: scan.blocks.length, texts: [],
      formTexts: [], cut: scan.cut, notes: [] };
    await readyToCapture(page);
    for (const b of scan.blocks) await checkBlock(page, b, o, res);
    if (o.images !== false && o.read !== false) {
      res.findings.push(...await imageFindings(page, scan, res.crops));
    }
    canonical(res);
    return res;
  } finally {
    if (!shared) await browser.close();
  }
}
