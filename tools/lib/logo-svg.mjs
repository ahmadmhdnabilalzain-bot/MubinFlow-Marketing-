// A logo of the library as the brand kit's mark: the filled shapes of
// its svg (groups with rotate, translate or scale; paths, rects and
// circles with a solid fill), put on one 100 x 100 grid as paths. A
// mark with a stroke, gradient, mask or any other element is refused:
// the kit draws filled shapes only, so such a mark is not offered.
import { register } from 'tsx/esm/api';
register();

export const BK = await import(new URL(
  '../../packages/brand-kit/src/geometry.ts', import.meta.url).href);

const num = (s) => (String(s ?? '').match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [])
  .map(Number);
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];

/** `rotate(a x y) translate(x y) scale(s)` as one matrix [a b c d e f]. */
export function matrixOf(t) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, f, args] of String(t ?? '').matchAll(/(\w+)\(([^)]*)\)/g)) {
    const n = num(args);
    let k;
    if (f === 'translate') k = [1, 0, 0, 1, n[0], n[1] ?? 0];
    else if (f === 'scale') k = [n[0], 0, 0, n[1] ?? n[0], 0, 0];
    else if (f === 'rotate') {
      const r = (n[0] * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
      const [x = 0, y = 0] = [n[1], n[2]];
      k = [c, s, -s, c, x - c * x + s * y, y - s * x - c * y];
    } else throw new Error(`transform ${f} is not supported`);
    m = mul(m, k);
  }
  return m;
}

const attr = (tag, k) => new RegExp(`\\s${k}="([^"]*)"`).exec(tag)?.[1];
const SOLID = /^#[0-9a-fA-F]{6}$/;

function pathOf(tag) {
  const name = /^<(\w+)/.exec(tag)[1];
  if (name === 'path') return attr(tag, 'd');
  if (name === 'rect') {
    const [x, y, w, h] = ['x', 'y', 'width', 'height']
      .map((k) => Number(attr(tag, k) ?? 0));
    const r = Math.min(Number(attr(tag, 'rx') ?? 0), w / 2, h / 2);
    return r > 0 ? `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} `
      + `${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}`
      + `A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r}`
      + ` ${y}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
  }
  if (name === 'circle') {
    const [cx, cy, r] = ['cx', 'cy', 'r'].map((k) => Number(attr(tag, k)));
    return `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 `
      + `0 ${cx - r} ${cy}Z`;
  }
  throw new Error(`<${name}> is not supported`);
}

/** The shapes of a mark's markup: [{ d, fill }] on its own grid. */
export function shapesOf(markup) {
  const out = [], stack = [[1, 0, 0, 1, 0, 0]];
  if (/stroke|gradient|filter|mask|clip|opacity|<text|<use|<image/
    .test(markup)) throw new Error('not a plain filled mark');
  for (const [tag] of markup.matchAll(/<\/?[a-zA-Z][^>]*>/g)) {
    if (tag.startsWith('</g')) { stack.pop(); continue; }
    if (/^<g[\s>]/.test(tag)) {
      const m = matrixOf(attr(tag, 'transform'));
      stack.push(tag.endsWith('/>') ? stack.at(-1)
        : mul(stack.at(-1), m));
      if (tag.endsWith('/>')) stack.pop();
      continue;
    }
    const fill = attr(tag, 'fill');
    if (!fill || !SOLID.test(fill)) throw new Error(`fill ${fill}`);
    const m = stack.at(-1);
    const cmds = BK.mapPoints(BK.parsePath(pathOf(tag)), (x, y) =>
      [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
    out.push({ d: BK.toD(cmds), fill: fill.toLowerCase() });
  }
  if (out.length === 0) throw new Error('no shapes');
  return out;
}

/** True when the kit can draw this mark in these colours. */
export function kitMark(draw, colours, name = 'Olive') {
  try { shapesOf(draw(colours, name)); return true; } catch { return false; }
}
