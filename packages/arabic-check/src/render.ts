// Text and font to a PNG, shaped glyph by glyph, with simple bidi:
// Arabic stretches run right to left, digits and Latin left to right.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import * as hb from "harfbuzzjs";
import { renderPng } from "@payroll/marketing-vector-kit";
import type { Shaper } from "./shape";

const OTHER = "[A-Za-z0-9\u{660}-\u{669}\u{6F0}-\u{6F9}]";
const SPLIT = new RegExp(
  `(${OTHER}+(?:[.,:/@-]${OTHER}+)*)`, "u");

export type Segment = { text: string; rtl: boolean };

export function segments(line: string): Segment[] {
  // Even places of the split are the other stretches, odd ones digits
  // and Latin, so the direction is read before empty pieces go.
  return line.split(SPLIT).map((s, i) => ({ text: s, rtl: i % 2 === 0 }))
    .filter((s) => s.text !== "");
}

type Placed = { d: string; x: number };

function pathsOf(s: Shaper, text: string, rtl: boolean): {
  parts: Placed[]; adv: number } {
  const b = new hb.Buffer();
  b.addText(text);
  b.setDirection(rtl ? hb.Direction.RTL : hb.Direction.LTR);
  b.guessSegmentProperties();
  hb.shape(s.font, b);
  const pos = b.getGlyphPositions();
  let pen = 0;
  const parts: Placed[] = [];
  b.getGlyphInfos().forEach((g, i) => {
    const p = pos[i] as hb.GlyphPosition;
    const d = s.font.glyphToPath(g.codepoint);
    if (d) parts.push({ d: `${d}`, x: pen + p.xOffset });
    pen += p.xAdvance;
  });
  return { parts, adv: pen };
}

/** An SVG of the text at `size` px, plus its pixel width and height. */
export function textSvg(s: Shaper, text: string, size: number,
  other?: Shaper): { svg: string; w: number; h: number } {
  const pad = Math.ceil(size * 0.5);
  const lineH = Math.ceil(size * 1.8);
  const rows: string[] = [];
  let widest = 0;
  text.split(/\r?\n/).forEach((line, n) => {
    let x = 0;
    const y = pad + n * lineH + size * 1.1;
    for (const seg of segments(line).reverse()) {
      const sh = !seg.rtl && other ? other : s;
      const kk = size / sh.upem;
      const { parts, adv } = pathsOf(sh, seg.text, seg.rtl);
      for (const p of parts) {
        rows.push(`<path transform="translate(${(x + p.x * kk).toFixed(2)}`
          + ` ${y.toFixed(2)}) scale(${kk} ${-kk})" d="${p.d}"/>`);
      }
      x += adv * kk;
    }
    widest = Math.max(widest, x);
  });
  const w = Math.ceil(widest);
  const h = pad * 2 + text.split(/\r?\n/).length * lineH;
  const body = `<g transform="translate(${pad} 0)">${rows.join("")}</g>`;
  const total = w + pad * 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" `
    + `viewBox="0 0 ${total} ${h}">`
    + `<rect width="100%" height="100%" fill="#fff"/>`
    + `<g fill="#000">${body}</g></svg>`;
  return { svg, w: total, h };
}

export async function renderText(s: Shaper, text: string, size: number,
  other?: Shaper): Promise<Buffer> {
  const { svg, h } = textSvg(s, text, size, other);
  return (await renderPng(svg, h, "#ffffff")).png;
}

/** Enlarge a small render so OCR has enough pixels per letter. */
export async function scaleFor(png: Buffer, factor: number):
  Promise<Buffer> {
  if (factor === 1) return png;
  const img = await loadImage(png);
  const c = createCanvas(img.width * factor, img.height * factor);
  const ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toBuffer("image/png");
}

export type Box = { x0: number; y0: number; x1: number; y1: number };

/** Cut a box out of a PNG, with a margin, as a PNG. */
export async function cropPng(png: Buffer, b: Box, margin = 6):
  Promise<Buffer> {
  const img = await loadImage(png);
  const x = Math.max(0, Math.floor(b.x0 - margin));
  const y = Math.max(0, Math.floor(b.y0 - margin));
  const w = Math.min(img.width - x, Math.ceil(b.x1 - b.x0 + margin * 2));
  const h = Math.min(img.height - y, Math.ceil(b.y1 - b.y0 + margin * 2));
  const c = createCanvas(Math.max(1, w), Math.max(1, h));
  c.getContext("2d").drawImage(img, x, y, w, h, 0, 0, w, h);
  return c.toBuffer("image/png");
}
