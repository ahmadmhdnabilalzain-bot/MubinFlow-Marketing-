// The outlines of the badge shapes, as path data in a w by h box.
export type Shape = 'circle' | 'burst' | 'ribbon' | 'tag';

/** Width and height of the shape's box for a nominal size. */
export function sizeOf(shape: Shape, size: number): [number, number] {
  if (shape === 'ribbon') return [size * 1.5, size * 0.5];
  if (shape === 'tag') return [size * 1.3, size * 0.7];
  return [size, size];
}

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** A burst: n points, outer radius to the box edge, inner 84 per cent. */
export function burst(w: number, n: number): string {
  const c = w / 2;
  const out: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? c : c * 0.84;
    const a = (Math.PI * i) / n - Math.PI / 2;
    out.push(`${r2(c + r * Math.cos(a))} ${r2(c + r * Math.sin(a))}`);
  }
  return `M${out.join(' L')} Z`;
}

function ribbon(w: number, h: number): string {
  const n = h * 0.28;
  return `M0 0 L${w} 0 L${w - n} ${h / 2} L${w} ${h} L0 ${h} `
    + `L${n} ${h / 2} Z`;
}

/** A tag: a rounded body with a point on the reading end and a hole. */
function tag(w: number, h: number, rtl: boolean): string {
  const q = h * 0.5;
  const body = `M${q} 0 L${w} 0 L${w} ${h} L${q} ${h} L0 ${h / 2} Z`;
  const hole = `M${q * 0.42} ${h / 2 - 11} a11 11 0 1 0 0.01 0 Z`;
  if (!rtl) return `${body} ${hole}`;
  return `M${w - q} 0 L0 0 L0 ${h} L${w - q} ${h} L${w} ${h / 2} Z `
    + `M${w - q * 0.42} ${h / 2 - 11} a11 11 0 1 0 0.01 0 Z`;
}

export function shapePath(
  shape: Shape, w: number, h: number, points: number, rtl: boolean,
): string {
  if (shape === 'burst') return burst(w, points);
  if (shape === 'ribbon') return ribbon(w, h);
  if (shape === 'tag') return tag(w, h, rtl);
  const c = w / 2;
  return `M0 ${c} a${c} ${c} 0 1 0 ${w} 0 a${c} ${c} 0 1 0 ${-w} 0 Z`;
}
