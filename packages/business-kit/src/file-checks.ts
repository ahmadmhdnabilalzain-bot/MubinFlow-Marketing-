// Checks that open the written files and read them back.
import { PDFDocument } from "pdf-lib";
import type { Check } from "@payroll/marketing-brand-kit";
import { done } from "./checks";
import { MAX_BYTES } from "./signature";
import { MAX_CHARS, MAX_ITEMS } from "./pptx-out";
import { type Piece, BLEED, CARD, CARD_SAFE, MAX_CARD_QR_MM, SAFE }
  from "./print";
import { type Qr, MIN_MODULE_MM, QUIET, qrColours, scanBack }
  from "./qr";
import { bbox_ } from "./page-geom";
import { mm } from "./page";
import { parseVcard } from "./vcard";
import { readZip, textOf } from "./zip";
import { plain } from "./plain";
import type { Lang } from "./types";

const PT = 25.4 / 72;

export async function pdfCheck(name: string, buf: Buffer, pages: number,
  w: number, h: number): Promise<Check> {
  const bad: string[] = [];
  const d = await PDFDocument.load(buf);
  if (d.getPageCount() !== pages) {
    bad.push(`${name}: ${d.getPageCount()} pages, expected ${pages}`);
  }
  for (const p of d.getPages()) {
    const s = p.getSize();
    if (Math.abs(s.width - w) > 1 || Math.abs(s.height - h) > 1) {
      bad.push(`${name}: page size ${s.width} x ${s.height}`);
    }
  }
  if (!d.getTitle()) bad.push(`${name}: no title in the document info`);
  return done(`pdf:${name}`, bad, [`${pages} pages, A4`]);
}

export function docxCheck(name: string, buf: Buffer, lang: Lang,
  mustHave: string[]): Check {
  const bad: string[] = [];
  const z = readZip(buf), xml = textOf(z);
  if (!z.has("word/document.xml")) bad.push(`${name}: no document part`);
  if (lang === "ar") {
    if (!/<w:bidi\/>|<w:bidi w:val="(1|true)"/.test(xml)) {
      bad.push(`${name}: no right-to-left paragraph`);
    }
    if (!/<w:rtl\/>|<w:rtl w:val="(1|true)"/.test(xml)) {
      bad.push(`${name}: no right-to-left run`);
    }
    if (!/w:cs="/.test(xml)) bad.push(`${name}: no complex-script font`);
  }
  for (const m of mustHave) {
    if (!plain(xml).includes(m)) {
      bad.push(`${name}: the text "${m}" is missing`);
    }
  }
  return done(`docx:${name}`, bad, ["styles, direction, text"]);
}

export function pptxCheck(name: string, buf: Buffer, lang: Lang,
  mustHave: string[]): Check {
  const bad: string[] = [];
  const z = readZip(buf);
  const slides = [...z.keys()].filter((k) => /^ppt\/slides\/slide\d+\.xml$/
    .test(k));
  if (slides.length < 3) bad.push(`${name}: only ${slides.length} slides`);
  const layouts = [...z.keys()].filter((k) =>
    /^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(k));
  if (layouts.length < 4) bad.push(`${name}: fewer than four layouts`);
  for (const s of slides) {
    const x = z.get(s)!.toString("utf8");
    const text = [...x.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]!);
    if (text.join(" ").length > MAX_CHARS * 2 ||
      text.length > MAX_ITEMS * 2 + 2) {
      bad.push(`${name}: ${s} holds more text than a slide can carry`);
    }
    if (lang === "ar" && !/rtl="1"/.test(x)) {
      bad.push(`${name}: ${s} is not right to left`);
    }
  }
  const all = plain(textOf(z));
  for (const m of mustHave) {
    if (!all.includes(m)) bad.push(`${name}: the text "${m}" is missing`);
  }
  return done(`pptx:${name}`, bad, [`${slides.length} slides`]);
}

export function signatureCheck(name: string, html: string,
  must: string[]): Check {
  const bad: string[] = [];
  if (Buffer.byteLength(html) > MAX_BYTES) bad.push("over 10 KB");
  for (const [re, what] of [[/<script/i, "a script"],
    [/<style/i, "a style block"], [/<iframe/i, "a frame"],
    [/<link /i, "a linked sheet"], [/width="1"\s+height="1"/i,
      "a one-pixel image"]] as [RegExp, string][]) {
    if (re.test(html)) bad.push(`${name}: ${what}`);
  }
  for (const m of html.matchAll(/max-width:(\d+)px/g)) {
    if (Number(m[1]) > 600) bad.push(`${name}: wider than 600 px`);
  }
  for (const m of html.matchAll(/href="([^"]*)"/g)) {
    if (!/^(https:|mailto:|tel:\+)/.test(m[1]!)) {
      bad.push(`${name}: link ${m[1]}`);
    }
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/alt="[^"]+"/.test(m[0]) || !/width="\d+"/.test(m[0])) {
      bad.push(`${name}: an image has no alt text or fixed width`);
    }
  }
  if (/lang="ar"/.test(html) && !/dir="rtl"/.test(html)) {
    bad.push(`${name}: the Arabic block is not right to left`);
  }
  const read = plain(html);
  for (const s of must) if (!read.includes(s)) bad.push(`${name}: no "${s}"`);
  return done(`signature:${name}`, bad, ["table, inline CSS, text"]);
}

export function vcardCheck(name: string, text: string,
  names: string[]): Check {
  const bad: string[] = [];
  for (const ln of text.split("\r\n")) {
    if (Buffer.byteLength(ln) > 75) bad.push(`${name}: a line over 75 octets`);
  }
  const p = parseVcard(text);
  if (p[1]?.name !== "VERSION" || p[1].value !== "4.0") {
    bad.push(`${name}: not version 4.0`);
  }
  const fn = p.filter((x) => x.name === "FN").map((x) => x.value);
  for (const n of names) if (!fn.includes(n)) bad.push(`${name}: no FN ${n}`);
  if (!p.some((x) => x.name === "TEL")) bad.push(`${name}: no phone`);
  return done(`vcard:${name}`, bad, ["4.0, folded, names"]);
}

/** The code reads back, at level M or more, dark on light, big enough. */
export function qrCheck(name: string, q: Qr, svg: string, fg: string,
  bg: string, sideMm: number): Check {
  const bad = [...qrColours(fg, bg)];
  const s = scanBack(svg, q.text);
  if (!s.ok) bad.push(`${name}: the code does not read back its payload`);
  const side = (q.size + 2 * QUIET) * MIN_MODULE_MM;
  if (sideMm + 1e-6 < side) {
    bad.push(`${name}: ${sideMm} mm is under ${side.toFixed(1)} mm`);
  }
  return done(`qr:${name}`, bad, ["reads back", `level ${q.ecc}`]);
}

/** A card's type floor, by its language, and its QR's largest size. */
function cardType_(name: string, pc: Piece): string[] {
  const floor = pc.rec?.lang === "ar" ? 7.5 : 6.5;
  const sizes = [pc.minTypePt, ...(pc.rec?.lines ?? [])
    .map((l) => l.sizePt)];
  const bad = sizes.some((v) => v < floor)
    ? [`${name}: type under ${floor} pt`] : [];
  const qr = pc.rec?.boxes.find((b) => b.role === "qr");
  if (qr && qr.wMm > MAX_CARD_QR_MM + 0.01) {
    bad.push(`${name}: QR over ${MAX_CARD_QR_MM} mm`);
  }
  return bad;
}

/** Bleed, safe margin, type floor, writing area, buffer boxes. */
export async function printCheck(name: string, pc: Piece, rgb: Buffer,
  letter: boolean): Promise<Check> {
  const bad: string[] = [];
  const [tw, th] = pc.trim;
  const bg = bbox_(pc.page.items[0]!.cmds)!;
  const need = (v: number) => mm(v) - 0.01;
  if (bg.x0 > -need(BLEED) || bg.y0 > -need(BLEED) ||
    bg.x1 < mm(tw + BLEED) - 0.01 || bg.y1 < mm(th + BLEED) - 0.01) {
    bad.push(`${name}: the ground does not reach the 3 mm bleed`);
  }
  const card = pc.trim[0] === CARD[0] && pc.trim[1] === CARD[1];
  const safe = card ? CARD_SAFE : SAFE;
  for (const it of pc.art) {
    const b = bbox_(it.cmds);
    if (b && (b.x0 < mm(safe) - 0.5 || b.y0 < mm(safe) - 0.5 ||
      b.x1 > mm(tw - safe) + 0.5 || b.y1 > mm(th - safe) + 0.5)) {
      bad.push(`${name}: ink inside the ${safe} mm safe margin`);
      break;
    }
  }
  bad.push(...(card ? cardType_(name, pc) : pc.minTypePt < 6
    ? [`${name}: type under 6 pt`] : []));
  if (letter) bad.push(...writingArea(name, pc));
  const d = await PDFDocument.load(rgb);
  const t = d.getPage(0).getTrimBox();
  if (Math.abs(t.width * PT - tw) > 0.1 ||
    Math.abs(t.height * PT - th) > 0.1) bad.push(`${name}: TrimBox is wrong`);
  return done(`print:${name}`, bad, [`${tw} x ${th} mm, 3 mm bleed`]);
}

/** The largest clear band of a letterhead is 60 per cent or more. */
function writingArea(name: string, pc: Piece): string[] {
  const th = mm(pc.trim[1]);
  const iv = pc.art.map((i) => bbox_(i.cmds)!)
    .map((b): [number, number] => [b.y0, b.y1])
    .sort((a, b) => a[0] - b[0]);
  let gap = 0, edge = 0;
  for (const [y0, y1] of iv) {
    gap = Math.max(gap, y0 - edge);
    edge = Math.max(edge, y1);
  }
  gap = Math.max(gap, th - edge);
  return gap / th >= 0.6 ? [] : [`${name}: only ${(gap / th * 100)
    .toFixed(0)}% of the page is clear for writing, under 60%`];
}
