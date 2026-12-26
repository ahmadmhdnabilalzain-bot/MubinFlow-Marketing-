// Text colour kept readable: a brand colour is moved toward a darker ink
// until it reads on its ground.
import { contrast } from "@payroll/marketing-brand-kit";

const rgb = (h: string) => [1, 3, 5].map((i) =>
  parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => "#" + c.map((v) => Math.round(v)
  .toString(16).padStart(2, "0")).join("").toUpperCase();
/** t = 0 gives a, t = 1 gives b. */
const mix = (a: string, b: string, t: number): string => {
  const x = rgb(a), y = rgb(b);
  return hex(x.map((v, i) => v + (y[i]! - v) * t));
};
/** Move fg toward `to` until it reads at `min` on bg. */
export function ensure(fg: string, bg: string, min: number,
  to: string): string {
  for (let k = 0; k <= 20; k++) {
    const c = mix(fg, to, k / 20);
    if (contrast(c, bg) >= min) return c;
  }
  return to;
}
/** The deep near-black the bans ask for in place of #000000 (ban 93). */
export const NEAR_BLACK = "#0A0A0C";
