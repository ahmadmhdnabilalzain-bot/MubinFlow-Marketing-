/** A small line of the real readings, in the panel's own colours: the
 * latest dot in Mark. A day with no reading breaks the line. */
const tenth = (v: number) => Math.round(v * 10) / 10;

export function pathOf(values: readonly (number | null)[], w: number,
  h: number): { d: string; last: [number, number] | null } {
  const real = values.filter((v): v is number => v !== null);
  if (real.length < 2) return { d: "", last: null };
  const lo = Math.min(...real);
  const hi = Math.max(...real);
  const span = hi - lo || 1;
  let d = ""; let pen = false;
  let last: [number, number] | null = null;
  values.forEach((v, i) => {
    if (v === null) { pen = false; return; }
    const x = (i / (values.length - 1)) * w;
    const y = h - 3 - ((v - lo) / span) * (h - 6);
    d += `${pen ? "L" : "M"}${tenth(x)} ${tenth(y)}`;
    pen = true; last = [x, y];
  });
  return { d, last };
}

export function Spark({ values, label, wide }: {
  values: readonly (number | null)[]; label: string; wide?: boolean }) {
  const w = wide ? 330 : 96; const h = wide ? 96 : 32;
  const { d, last } = pathOf(values, w, h);
  if (d === "") return null;
  // A drawing of numbers does not mirror.
  return <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}
    className={wide ? "block w-full overflow-visible"
      : "h-8 w-24 shrink-0 overflow-visible"}>
    <path d={d} fill="none" strokeWidth="2" strokeLinecap="round"
      className="stroke-deep-glow" />
    {last ? <circle cx={last[0]} cy={last[1]} r="3"
      className="fill-deep-glow" /> : null}
  </svg>;
}
