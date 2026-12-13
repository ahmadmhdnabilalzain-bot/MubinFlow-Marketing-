// Read the paths a tracer wrote, and write the simplified SVG.
import { parsePath, shift, type Sub } from "./geometry";

export type Shape = { fill: string; subs: Sub[]; raw: string };

const PATH = /<path\b[^>]*\/?>/g;
const attr = (tag: string, name: string) =>
  new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];

export function readShapes(svg: string): Shape[] {
  const out: Shape[] = [];
  for (const m of svg.matchAll(PATH)) {
    const d = attr(m[0], "d");
    if (!d) continue;
    let subs = parsePath(d);
    const tr = /translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*\)/
      .exec(attr(m[0], "transform") ?? "");
    if (tr) subs = shift(subs, Number(tr[1]), Number(tr[2]));
    out.push({ fill: attr(m[0], "fill") ?? "#000000", subs, raw: m[0] });
  }
  return out;
}

export function readSize(svg: string): { width: number; height: number } {
  const w = Number(/\bwidth="([\d.]+)"/.exec(svg)?.[1] ?? 0);
  const h = Number(/\bheight="([\d.]+)"/.exec(svg)?.[1] ?? 0);
  return { width: w, height: h };
}

export function writeSvg(
  size: { width: number; height: number },
  body: string[],
): string {
  const { width: w, height: h } = size;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" `
    + `height="${h}" viewBox="0 0 ${w} ${h}">\n${body.join("\n")}\n</svg>\n`;
}
