"use client";
// A target's path against the actual, by day. The path is a quiet band
// between its low and high lines, the actual a solid line over a soft
// fill that draws itself (and does not, for reduced motion), with one
// dot at the latest reading. A day with no figure leaves a gap, never a
// zero. Colours are tokens, never a hex.
import { useEffect, useState } from "react";
import {
  Area, CartesianGrid, ComposedChart, Line, ReferenceDot,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { TargetDay } from "../../client/figures";

export function FiguresChart({ days, low, high, actual, locale, label,
  onDeep }: {
  days: TargetDay[]; low: string; high: string; actual: string;
  locale: string; label: string; onDeep?: boolean }) {
  // On an ink surface the path is a pale band and the actual is Mark.
  const line = onDeep ? "var(--color-deep-glow)" : "var(--color-accent)";
  const band = onDeep ? "var(--color-deep-ink)" : "var(--color-accent)";
  const grid = onDeep ? "var(--color-deep-mute)" : "var(--color-line)";
  const [still, setStill] = useState(true);
  useEffect(() => {
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const data = days.map((d) => ({ n: Number(d.day.slice(8)), day: d.day,
    low: d.low, high: d.high, actual: d.actual,
    band: d.low !== null && d.high !== null ? [d.low, d.high] : null }));
  const last = [...data].reverse().find((d) => d.actual !== null);
  const every = days.length > 40 ? 13 : 4;
  const tick = { fontSize: 11, fill: onDeep ? "var(--color-deep-mute)"
    : "var(--color-ink-2)" };
  return <div className="h-64 w-full" dir="ltr" role="img"
    aria-label={label}>
    <ResponsiveContainer>
      <ComposedChart data={data} margin={{ top: 12, right: 12, left: 0,
        bottom: 0 }}>
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={line} stopOpacity={0.3} />
            <stop offset="100%" stopColor={line} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={grid} strokeOpacity={onDeep ? 0.25 : 1}
          vertical={false} />
        <XAxis dataKey="n" tick={tick} tickLine={false} axisLine={false}
          interval={every} tickFormatter={(v) => f.format(Number(v))} />
        <YAxis width={48} tick={tick} tickLine={false} axisLine={false}
          domain={[(m: number) => Math.floor(m * 0.9),
            (m: number) => Math.ceil(m * 1.05)]}
          tickFormatter={(v) => f.format(Number(v))} />
        <Tooltip formatter={(v) => Array.isArray(v)
          ? `${f.format(Number(v[0]))} to ${f.format(Number(v[1]))}`
          : f.format(Number(v))}
        labelFormatter={(_, p) => String(p?.[0]?.payload?.day ?? "")} />
        <Area type="monotone" dataKey="band" name={`${low} / ${high}`}
          stroke="none" fill={band} fillOpacity={onDeep ? 0.2 : 0.09}
          isAnimationActive={!still} animationDuration={700}
          connectNulls={false} />
        <Area type="monotone" dataKey="actual" name={actual}
          stroke="none" fill="url(#fill)" isAnimationActive={!still}
          animationDuration={900} connectNulls={false} />
        <Line type="monotone" dataKey="actual" name={actual}
          stroke={line} strokeWidth={3} dot={false}
          connectNulls={false} isAnimationActive={!still}
          animationDuration={900} />
        {last ? <ReferenceDot x={last.n} y={last.actual as number} r={6}
          fill={line} stroke={onDeep ? "var(--color-deep-ink)"
            : "var(--color-accent)"} strokeWidth={2} /> : null}
      </ComposedChart>
    </ResponsiveContainer>
  </div>;
}
