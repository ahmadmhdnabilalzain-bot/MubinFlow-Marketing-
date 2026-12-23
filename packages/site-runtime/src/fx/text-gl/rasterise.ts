// Text to pixels: an element's own words drawn on a canvas the size
// of its box, so a shader can bend them while the DOM keeps them for
// readers and search. Lines are placed the way CSS places them (line
// box height, font ascent and descent), so the picture sits where the
// real text sits. Whole words only: nothing is split into glyphs, so
// Arabic joins stay intact.
import type { Env } from "../../capabilities";
import { pixelRatioCap } from "../../capabilities";

export interface Raster {
  canvas: HTMLCanvasElement;
  cssW: number;
  cssH: number;
  scale: number;
  lines: string[];
}

export function wrapLines(text: string, measure: (s: string) => number,
  maxWidth: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${w}` : w;
    if (line && measure(next) > maxWidth) { out.push(line); line = w; }
    else line = next;
  }
  if (line) out.push(line);
  return out;
}

// Computed line-height is "normal", "NNpx" or (rarely) a bare number.
export function lineHeightPx(raw: string, fontSize: number): number {
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fontSize * 1.2;
  return /px$/.test(raw) ? n : n * fontSize;
}

export function baselineY(top: number, lineH: number, ascent: number,
  descent: number): number {
  return top + (lineH - (ascent + descent)) / 2 + ascent;
}

export interface FontParts {
  fontStyle: string; fontWeight: string; fontSize: string;
  fontFamily: string;
}

export function fontShorthand(p: FontParts, scale: number): string {
  const px = parseFloat(p.fontSize) * scale;
  return `${p.fontStyle} ${p.fontWeight} ${px}px ${p.fontFamily}`;
}

export function transformText(text: string, mode: string): string {
  if (mode === "uppercase") return text.toUpperCase();
  if (mode === "lowercase") return text.toLowerCase();
  return text;
}

export type Side = "left" | "right" | "center";

// CSS start and end follow the writing direction.
export function sideOf(align: string, dir: string): Side {
  const rtl = dir === "rtl";
  if (align === "center") return "center";
  if (align === "right" || (align === "end" && !rtl) ||
    (align === "start" && rtl)) return "right";
  return "left";
}

const px = (v: string): number => parseFloat(v) || 0;

function metrics(ctx: CanvasRenderingContext2D, size: number) {
  const m = ctx.measureText("Hx");
  return { a: m.fontBoundingBoxAscent ?? size * 0.8,
    d: m.fontBoundingBoxDescent ?? size * 0.2 };
}

export function rasterise(el: HTMLElement, env: Env): Raster {
  const cs = getComputedStyle(el), r = el.getBoundingClientRect();
  const scale = pixelRatioCap(env);
  // The canvas sits inside the border (it is positioned from the padding
  // edge), so the picture is the padding box: border width comes off.
  const width = Math.max(1, r.width - px(cs.borderLeftWidth) -
    px(cs.borderRightWidth));
  const height = Math.max(1, r.height - px(cs.borderTopWidth) -
    px(cs.borderBottomWidth));
  const canvas = el.ownerDocument.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(width * scale));
  canvas.height = Math.max(1, Math.ceil(height * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.font = fontShorthand(cs, scale);
  ctx.direction = cs.direction === "rtl" ? "rtl" : "ltr";
  const ls = parseFloat(cs.letterSpacing);
  if (Number.isFinite(ls) && "letterSpacing" in ctx) {
    (ctx as unknown as { letterSpacing: string }).letterSpacing =
      `${ls * scale}px`;
  }
  const padL = px(cs.paddingLeft), padR = px(cs.paddingRight);
  const inner = (width - padL - padR) * scale;
  const text = transformText((el.textContent ?? "").trim(),
    cs.textTransform);
  const lines = wrapLines(text, (s) => ctx.measureText(s).width, inner);
  const lh = lineHeightPx(cs.lineHeight, px(cs.fontSize)) * scale;
  const { a, d } = metrics(ctx, px(cs.fontSize) * scale);
  const side = sideOf(cs.textAlign, cs.direction);
  const x = side === "left" ? padL * scale : side === "right" ?
    (width - padR) * scale : (padL * scale) + inner / 2;
  ctx.textAlign = side; ctx.textBaseline = "alphabetic";
  ctx.fillStyle = cs.color;
  const top = px(cs.paddingTop) * scale;
  lines.forEach((ln, i) =>
    ctx.fillText(ln, x, baselineY(top + i * lh, lh, a, d)));
  return { canvas, cssW: width, cssH: height, scale, lines };
}
