// A target's path against the actual, by day, drawn as plain SVG on
// the server (no script needed, so it is on the page for everyone, a
// recording or a phone included). The path is a quiet band between its
// low and high lines, the actual a solid line over a soft fill that
// draws itself (not for reduced motion), with one dot at the latest
// reading. A day with no figure leaves a gap, never a zero. Colours
// are tokens, never a hex.
import type { TargetDay } from "../../client/figures";

const TOP = 12; const BOTTOM = 22; const LEFT = 48;

type Geo = { w: number; h: number; x(i: number): number; y(v: number): number };

/** Runs of consecutive readings, so a gap breaks the line. */
export function runsOf(vals: readonly (number | null)[]): number[][] {
  const runs: number[][] = [];
  vals.forEach((v, i) => {
    if (v === null) return;
    const last = runs[runs.length - 1];
    if (last && last[last.length - 1] === i - 1) last.push(i);
    else runs.push([i]);
  });
  return runs;
}

const pt = (g: Geo, vals: readonly (number | null)[], i: number) =>
  `${Math.round(g.x(i) * 10) / 10} ${Math.round(g.y(vals[i]!) * 10) / 10}`;

function line(g: Geo, vals: readonly (number | null)[]): string {
  return runsOf(vals).map((r) => r.map((i, k) => `${k ? "L" : "M"}${pt(
    g, vals, i)}`).join("")).join("");
}

function area(g: Geo, vals: readonly (number | null)[]): string {
  return runsOf(vals).filter((r) => r.length > 1).map((r) => `${line(g,
    vals.map((v, i) => r.includes(i) ? v : null))}L${g.x(r[r.length - 1]!)
  } ${g.h - BOTTOM}L${g.x(r[0]!)} ${g.h - BOTTOM}Z`).join("");
}

function band(g: Geo, days: TargetDay[]): string {
  const idx = days.map((d, i) => d.low !== null && d.high !== null ? i
    : -1).filter((i) => i >= 0);
  if (idx.length < 2) return "";
  const up = idx.map((i, k) => `${k ? "L" : "M"}${g.x(i)} ${g.y(
    days[i]!.high!)}`).join("");
  const down = [...idx].reverse().map((i) => `L${g.x(i)} ${g.y(
    days[i]!.low!)}`).join("");
  return `${up}${down}Z`;
}

export function FiguresChart({ days, low, high, actual, locale, label,
  onDeep, size = 640 }: {
  days: TargetDay[]; low: string; high: string; actual: string;
  locale: string; label: string; onDeep?: boolean; size?: number }) {
  const g0 = onDeep ? "var(--color-deep-mute)" : "var(--color-line)";
  const line0 = onDeep ? "var(--color-deep-glow)" : "var(--color-accent)";
  const band0 = onDeep ? "var(--color-deep-ink)" : "var(--color-accent)";
  const ink = onDeep ? "var(--color-deep-mute)" : "var(--color-ink-2)";
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const all = days.flatMap((d) => [d.low, d.high, d.actual])
    .filter((v): v is number => v !== null);
  if (all.length === 0) return null;
  const lo = Math.floor(Math.min(...all) * 0.9);
  const hi = Math.ceil(Math.max(...all) * 1.05);
  const h = Math.round(size * 0.4);
  const g: Geo = { w: size, h,
    x: (i) => LEFT + (i / Math.max(days.length - 1, 1)) * (size - LEFT - 12),
    y: (v) => TOP + (1 - (v - lo) / (hi - lo || 1)) * (h - TOP - BOTTOM) };
  const acts = days.map((d) => d.actual);
  const lastI = acts.map((v, i) => v === null ? -1 : i)
    .reduce((a, b) => Math.max(a, b), -1);
  const ticks = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * k) / 3);
  const every = days.length > 40 ? 13 : 4;
  return <div dir="ltr"><svg viewBox={`0 0 ${size} ${h}`} role="img"
    aria-label={label} className="block h-auto w-full overflow-visible">
    <title>{`${label}: ${low} / ${high}, ${actual}`}</title>
    {ticks.map((v) => <g key={v}>
      <line x1={LEFT} x2={size - 12} y1={g.y(v)} y2={g.y(v)} stroke={g0}
        strokeOpacity={onDeep ? 0.25 : 1} />
      <text x={LEFT - 8} y={g.y(v) + 4} textAnchor="end" fontSize="11"
        fill={ink}>{f.format(v)}</text></g>)}
    {days.map((d, i) => i % every === 0 ? <text key={d.day} x={g.x(i)}
      y={h - 4} textAnchor="middle" fontSize="11" fill={ink}>
      {f.format(Number(d.day.slice(8)))}</text> : null)}
    <path d={band(g, days)} fill={band0} fillOpacity={onDeep ? 0.2 : 0.09}
      className="chart-in" />
    <path d={area(g, acts)} fill={line0} fillOpacity={0.18}
      className="chart-in" />
    <path d={line(g, acts)} fill="none" stroke={line0} strokeWidth="3"
      strokeLinecap="round" strokeLinejoin="round" pathLength={1}
      className="chart-draw" />
    {lastI >= 0 ? <circle cx={g.x(lastI)} cy={g.y(acts[lastI]!)} r="6"
      fill={line0} stroke={onDeep ? "var(--color-deep-ink)"
        : "var(--color-accent)"} strokeWidth="2" /> : null}
    {days.map((d, i) => d.actual === null ? null : <circle key={d.day}
      cx={g.x(i)} cy={g.y(d.actual)} r="5" fill="transparent">
      <title>{`${d.day}: ${f.format(d.actual)}`}</title></circle>)}
  </svg></div>;
}
