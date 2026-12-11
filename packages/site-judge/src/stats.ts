export function percentile(xs: number[], p: number): number {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const i = Math.min(s.length - 1, Math.floor((p / 100) * s.length));
  return s[i] as number;
}
/** Frame rates from frame gaps in milliseconds. */
export function fpsFrom(dts: number[]):
  { mean: number; min: number; p5: number } {
  const ok = dts.filter((d) => d > 0 && d < 1000);
  if (ok.length === 0) return { mean: 0, min: 0, p5: 0 };
  const sum = ok.reduce((a, b) => a + b, 0);
  const worst = percentile(ok, 100);
  return { mean: round(1000 * ok.length / sum),
    min: round(1000 / worst), p5: round(1000 / percentile(ok, 95)) };
}
export const round = (n: number, d = 1) => {
  const k = 10 ** d; return Math.round(n * k) / k;
};
