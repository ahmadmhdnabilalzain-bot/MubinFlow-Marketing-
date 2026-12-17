// Drawn wordmark options: a geometric alphabet built from strokes, so
// a logo is not only a stock font. Each stroke becomes a closed shape
// (a line a capsule or bar, an arc a band) all wound the same way, so
// where strokes cross the fill is one piece. The result is a drawn
// line the identity accepts: { label, d, capTop, baseline, colour }.
import { LOWER, SPACE, UPPER, type Glyph, type Seg } from "./letterforms-data";

export type Weight = "light" | "regular" | "bold";
export type Caps = "round" | "butt";
export type Case = "upper" | "lower";
export type Style = { letters: Case; weight: Weight; caps: Caps;
  tracking: number };
export type DrawnLine = { label: string; d: string; capTop: number;
  baseline: number; colour: string };
export type Option = { id: string; label: string; style: Style;
  line: DrawnLine };

const STROKE: Record<Weight, number> = { light: 5, regular: 9, bold: 15 };
const r2 = (n: number) => String(Math.round(n * 100) / 100);
const rad = (deg: number) => deg * Math.PI / 180;

/** Characters the alphabet draws, for a refusal that names the rest. */
export const drawable = (c: string): boolean =>
  c === " " || c in UPPER || c in LOWER || c === "-";

function bar(x1: number, y1: number, x2: number, y2: number, h: number,
  round: boolean): string {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = (y2 - y1) / len * h, ny = -(x2 - x1) / len * h;
  const ux = (x2 - x1) / len * h, uy = (y2 - y1) / len * h;
  const dotted = len < 0.1;           // a dot stays round
  const axis = Math.abs(x2 - x1) < 0.01 || Math.abs(y2 - y1) < 0.01;
  const sq = !round && !dotted && axis;  // square ends meet at corners
  const [ax, ay, bx, by] = sq ?
    [x1 - ux, y1 - uy, x2 + ux, y2 + uy] : [x1, y1, x2, y2];
  const P = (x: number, y: number) => `${r2(x)} ${r2(y)}`;
  const cap = (x: number, y: number) => !round ? `L${P(x, y)}` :
    `A${r2(h)} ${r2(h)} 0 0 1 ${P(x, y)}`;
  return `M${P(ax + nx, ay + ny)}L${P(bx + nx, by + ny)}` +
    cap(bx - nx, by - ny) + `L${P(ax - nx, ay - ny)}` +
    cap(ax + nx, ay + ny) + "Z";
}

function band(s: Extract<Seg, { 0: "A" }>, h: number, round: boolean,
  ox: number): string {
  const [, cx0, cy, rx, ry, a0, a1] = s, cx = cx0 + ox;
  const at = (k: number, t: number, dr: number) =>
    `${r2(cx + (rx + dr) * Math.cos(rad(t)))} ` +
    `${r2(cy + (ry + dr) * Math.sin(rad(t)))}`;
  const big = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const arc = (dr: number, sweep: number) =>
    `A${r2(rx + dr)} ${r2(ry + dr)} 0 ${big} ${sweep} `;
  const cap = (t: number, to: number) => round ?
    `A${r2(h)} ${r2(h)} 0 0 1 ${at(0, t, to)}` : `L${at(0, t, to)}`;
  return `M${at(0, a0, h)}${arc(h, 1)}${at(0, a1, h)}` + cap(a1, -h) +
    `${arc(-h, 0)}${at(0, a0, -h)}` + cap(a0, h) + "Z";
}

function glyphPath(g: Glyph, h: number, round: boolean, ox: number): string {
  return g.s.map((s) => s[0] === "L" ?
    bar(s[1] + ox, s[2], s[3] + ox, s[4], h, round) :
    band(s as never, h, round, ox)).join("");
}

/** The wordmark for `text` in a style, or an error naming bad letters. */
export function drawWord(text: string, style: Style, colour: string):
  DrawnLine {
  const bad = [...text].filter((c) => !drawable(c));
  if (bad.length) {
    throw new Error(`no drawn letterform for ${[...new Set(bad)]
      .map((c) => `"${c}"`).join(", ")}`);
  }
  const h = STROKE[style.weight] / 2, round = style.caps === "round";
  const set = style.letters === "upper" ? UPPER : LOWER;
  const gap = style.tracking * 100 + 14 + 2 * h;
  let x = h, d = "";
  for (const raw of text) {
    if (raw === " ") { x += SPACE; continue; }
    const g: Glyph | undefined = raw === "-" ?
      { w: 30, s: [["L", 0, 50, 30, 50]] } :
      set[style.letters === "upper" ? raw.toUpperCase() :
        raw.toLowerCase()];
    if (!g) throw new Error(`no drawn letterform for "${raw}"`);
    d += glyphPath(g, h, round, x);
    x += g.w + gap;
  }
  return { label: text, d, capTop: -h, baseline: 100 + h, colour };
}

const mk = (letters: Case, weight: Weight, caps: Caps, tracking: number,
  label: string): { label: string; style: Style } =>
  ({ label, style: { letters, weight, caps, tracking } });

const RECIPES = [
  mk("lower", "regular", "round", 0.06, "Lower-case, round, regular"),
  mk("lower", "bold", "round", 0.05, "Lower-case, round, bold"),
  mk("upper", "light", "round", 0.22, "Capitals, round, light, open"),
  mk("upper", "regular", "butt", 0.12, "Capitals, cut, regular"),
  mk("upper", "bold", "butt", 0.08, "Capitals, cut, bold"),
  mk("lower", "light", "butt", 0.1, "Lower-case, cut, light"),
];

/** Six drawn options for a name, each ready for `wordmark.latin`. */
export function drawnOptions(text: string, colour: string): Option[] {
  return RECIPES.map((r, i) => ({ id: `drawn-${i + 1}`, label: r.label,
    style: r.style, line: drawWord(text, r.style, colour) }));
}
