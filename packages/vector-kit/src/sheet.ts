// Logo test sheet: one PNG that shows a mark the ways it will be seen.
// Row 1 real sizes, row 2 one colour, reversed and blurred twice, row 3
// the mark on a shelf beside other marks at equal optical size.
import { createCanvas, type Canvas } from "@napi-rs/canvas";
import { blurPlane } from "./blur";
import { type Raster, renderPng } from "./render";
import { type Flag, SIZES, type SizeReport, smallSizeCheck }
  from "./small";

export type SheetOptions = {
  /** Other marks (SVG strings) to stand beside; at most eight. */
  shelf?: readonly string[];
  /** Gaussian sigma as a share of the cell height, two strengths. */
  blur?: readonly [number, number];
  ink?: string; dark?: string; paper?: string;
  /** Height in px of the one-colour, blur and shelf cells. */
  cell?: number;
  /** Widest the sheet grows before the row wraps. */
  maxWidth?: number;
};

export type Sheet = {
  png: Buffer; width: number; height: number;
  /** Every flag the small-size check raised, once each. */
  flags: Flag[]; sizes: SizeReport[];
  /** Labels in the order they were laid out. */
  labels: string[];
};

type Item = { label: string; canvas: Canvas };

const SHELF_MAX = 8, PAD = 16, LABEL = 18;
/** Share of the cell height an ink area's square side fills. */
const SIDE = 0.55;

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function paint(w: number, h: number, bg: string,
  fill: (px: Uint8ClampedArray) => void): Canvas {
  const c = createCanvas(w, h), ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  fill(img.data);
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Lay `alpha` (0 to 1) over the background in one ink colour. */
function inked(alpha: Float32Array, w: number, h: number, ink: string,
  bg: string): Canvas {
  const [r, g, b] = rgb(ink), [br, bgc, bb] = rgb(bg);
  return paint(w, h, bg, (px) => {
    for (let i = 0; i < alpha.length; i++) {
      const a = alpha[i]!;
      px[i * 4] = br + (r - br) * a;
      px[i * 4 + 1] = bgc + (g - bgc) * a;
      px[i * 4 + 2] = bb + (b - bb) * a;
      px[i * 4 + 3] = 255;
    }
  });
}

function alphaOf(r: Raster): Float32Array {
  const a = new Float32Array(r.width * r.height);
  for (let i = 0; i < a.length; i++) a[i] = r.rgba[i * 4 + 3]! / 255;
  return a;
}

/** Real size on paper: the mark drawn as it is, at its pixel height. */
async function atSize(svg: string, px: number, paper: string):
  Promise<Item> {
  const r = await renderPng(svg, px, paper);
  return { label: `${px} px`, canvas: paint(r.width, r.height, paper,
    (d) => d.set(r.rgba)) };
}

function inkArea(r: Raster): number {
  return alphaOf(r).reduce((s, a) => s + (a >= 0.5 ? 1 : 0), 0);
}

/** Height that gives every mark the same ink area, within a box. */
async function optical(svg: string, cell: number): Promise<number> {
  const probe = await renderPng(svg, cell * 2);
  const side = Math.sqrt(Math.max(1, inkArea(probe))) / 2;
  const px = (cell * cell * SIDE) / side;
  const wide = probe.width / probe.height;
  return Math.max(8, Math.min(cell, px, (cell * 2.2) / wide));
}

async function cellItems(svg: string, o: Required<Omit<SheetOptions,
  "shelf" | "maxWidth">>): Promise<Item[]> {
  const r = await renderPng(svg, o.cell), a = alphaOf(r);
  const { width: w, height: h } = r;
  const sil = (al: Float32Array, ink: string, bg: string) =>
    inked(al, w, h, ink, bg);
  const soft = (f: number) => blurPlane(a, w, h, f * o.cell);
  return [
    { label: "one colour", canvas: sil(a, o.ink, o.paper) },
    { label: "reversed", canvas: sil(a, o.paper, o.dark) },
    { label: `blur ${o.blur[0]}`, canvas: sil(soft(o.blur[0]), o.ink,
      o.paper) },
    { label: `blur ${o.blur[1]}`, canvas: sil(soft(o.blur[1]), o.ink,
      o.paper) }];
}

async function shelfItems(svg: string, others: readonly string[],
  o: { cell: number; paper: string; ink: string }): Promise<Item[]> {
  const list = [svg, ...others.slice(0, SHELF_MAX)];
  return Promise.all(list.map(async (s, i) => {
    const r = await renderPng(s, await optical(s, o.cell), o.paper);
    return { label: i === 0 ? "yours" : `shelf ${i}`,
      canvas: paint(r.width, r.height, o.paper, (d) => d.set(r.rgba)) };
  }));
}

type Placed = { x: number; y: number; item: Item };

function flow(rows: Item[][], maxWidth: number):
  { placed: Placed[]; w: number; h: number } {
  const placed: Placed[] = [];
  let y = PAD, w = 0;
  for (const row of rows) {
    let x = PAD, tall = 0;
    for (const item of row) {
      const cw = item.canvas.width;
      if (x > PAD && x + cw + PAD > maxWidth) {
        x = PAD; y += tall + LABEL + PAD; tall = 0;
      }
      placed.push({ x, y: y + LABEL, item });
      x += cw + PAD; w = Math.max(w, x);
      tall = Math.max(tall, item.canvas.height);
    }
    y += tall + LABEL + PAD;
  }
  return { placed, w, h: y };
}

function draw(rows: Item[][], o: { paper: string; maxWidth: number }):
  { png: Buffer; width: number; height: number } {
  const { placed, w, h } = flow(rows, o.maxWidth);
  const c = createCanvas(w, h), ctx = c.getContext("2d");
  ctx.fillStyle = "#e8e8e8";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#555555";
  ctx.font = "12px sans-serif";
  for (const p of placed) {
    ctx.fillText(p.item.label, p.x, p.y - 5);
    ctx.drawImage(p.item.canvas, p.x, p.y);
  }
  return { png: c.toBuffer("image/png"), width: w, height: h };
}

/** Render the test sheet for one mark. The flags are the ones the
 *  small-size check raises at 16, 24, 32 and 80 px. */
export async function testSheet(svg: string,
  options: SheetOptions = {}): Promise<Sheet> {
  const o = { ink: "#111111", dark: "#111111", paper: "#ffffff",
    cell: 96, blur: [0.03, 0.06] as const, maxWidth: 1000, ...options };
  const sizes = await smallSizeCheck(svg, SIZES);
  const rows = [
    await Promise.all(SIZES.map((s) => atSize(svg, s, o.paper))),
    await cellItems(svg, o),
    await shelfItems(svg, options.shelf ?? [], o)];
  const out = draw(rows, o);
  const flags = [...new Set(sizes.flatMap((s) => s.flags))];
  return { ...out, flags, sizes,
    labels: rows.flat().map((i) => i.label) };
}
