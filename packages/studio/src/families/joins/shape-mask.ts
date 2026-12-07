// The mask each shape wipe puts on the incoming clip, from the share
// k of the frame that has been uncovered. Pure CSS: no clock.
import type { StyleValue, Canvas } from '../../node';
import { fx } from './kit';

export const SHAPES = ['circle-open', 'circle-close', 'rect', 'clock',
  'diagonal', 'slices'] as const;
export type Shape = typeof SHAPES[number];

type Style = Record<string, StyleValue>;

const mask = (image: string): Style => ({ maskImage: image,
  WebkitMaskImage: image, maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat' });

/** Farthest corner from a point, in pixels: the radius that covers. */
export function reach(x: number, y: number, c: Canvas): number {
  const dx = Math.max(x, c.width - x);
  const dy = Math.max(y, c.height - y);
  return Math.hypot(dx, dy);
}

function circle(
  open: boolean, x: number, y: number, k: number, f: number, c: Canvas,
): Style {
  const px = x * c.width;
  const py = y * c.height;
  const r = reach(px, py, c) + f * c.width;
  const edge = open ? r * k : r * (1 - k);
  const soft = f * c.width;
  const a = fx(Math.max(0, edge - soft));
  const b = fx(edge + soft);
  const at = `at ${fx(px)}px ${fx(py)}px`;
  if (open) {
    return mask(`radial-gradient(circle ${at}, #000 ${a}px, `
      + `transparent ${b}px)`);
  }
  // Iris close: the old picture shrinks to the point, the new fills
  // the rest, so the mask is the opposite way round.
  return mask(`radial-gradient(circle ${at}, transparent ${a}px, `
    + `#000 ${b}px)`);
}

function clock(x: number, y: number, k: number, f: number): Style {
  const deg = k * 360;
  const soft = f * 90;
  return mask(`conic-gradient(from 0deg at ${fx(x * 100)}% ${fx(y * 100)}%, `
    + `#000 ${fx(deg)}deg, transparent ${fx(deg + soft)}deg)`);
}

function diagonal(k: number, f: number, c: Canvas): Style {
  const span = (c.width + c.height) * 0.7071;
  const edge = (k * (span + f * c.width * 2)) - f * c.width;
  const soft = f * c.width;
  return mask(`linear-gradient(135deg, #000 ${fx(edge - soft)}px, `
    + `transparent ${fx(edge + soft)}px)`);
}

/** Bars, each opening a frame later than the one before. */
function slices(k: number, n: number, c: Canvas): Style {
  const stagger = 0.35;
  const h = c.height / n;
  const grad: string[] = [];
  for (let i = 0; i < n; i++) {
    const start = (i / Math.max(1, n - 1)) * stagger;
    const open = Math.min(1, Math.max(0, (k - start) / (1 - stagger)));
    const w = fx(open * c.width);
    grad.push(`linear-gradient(#000, #000) 0 ${fx(i * h)}px / ${w}px `
      + `${fx(h + 1)}px no-repeat`);
  }
  return { mask: grad.join(', '), WebkitMask: grad.join(', ') };
}

function rect(k: number, c: Canvas): Style {
  const w = fx(k * c.width);
  const g = `linear-gradient(#000, #000) 0 0 / ${w}px 100% no-repeat`;
  return { mask: g, WebkitMask: g };
}

export function shapeMask(
  shape: Shape, x: number, y: number, k: number, feather: number,
  n: number, c: Canvas,
): Style {
  switch (shape) {
    case 'circle-open': return circle(true, x, y, k, feather, c);
    case 'circle-close': return circle(false, x, y, k, feather, c);
    case 'clock': return clock(x, y, k, feather);
    case 'diagonal': return diagonal(k, feather, c);
    case 'slices': return slices(k, n, c);
    default: return rect(k, c);
  }
}
