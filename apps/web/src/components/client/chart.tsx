"use client";
// A target's path against the actual, by day. The path is two dashed
// lines (low and high) and the actual a solid one, so colour is never
// the only cue. A day with no figure leaves a gap, never a zero.
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis,
  YAxis,
} from "recharts";
import type { TargetDay } from "../../client/figures";

export function FiguresChart({ days, low, high, actual, locale, label }: {
  days: TargetDay[]; low: string; high: string; actual: string;
  locale: string; label: string }) {
  const f = new Intl.NumberFormat(locale,
    { maximumFractionDigits: 0 });
  const data = days.map((d) => ({ n: Number(d.day.slice(8)),
    day: d.day, low: d.low, high: d.high, actual: d.actual }));
  const every = days.length > 40 ? 13 : 4;
  return <div className="h-56 w-full" dir="ltr" role="img"
    aria-label={label}>
    <ResponsiveContainer>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0,
        bottom: 0 }}>
        <CartesianGrid stroke="var(--color-line)" vertical={false} />
        <XAxis dataKey="n" tick={{ fontSize: 11, fill: "var(--color-ink-2)" }}
          tickLine={false} axisLine={false} interval={every}
          tickFormatter={(v) => f.format(Number(v))} />
        <YAxis width={48} tick={{ fontSize: 11, fill: "var(--color-ink-2)" }}
          tickLine={false} axisLine={false}
          tickFormatter={(v) => f.format(Number(v))} />
        <Tooltip formatter={(v) => f.format(Number(v))}
          labelFormatter={(_, p) => String(p?.[0]?.payload?.day ?? "")} />
        <Line type="monotone" dataKey="high" name={high}
          stroke="var(--ink-4)" strokeDasharray="5 4" dot={false}
          strokeWidth={1.5} isAnimationActive={false}
          connectNulls={false} />
        <Line type="monotone" dataKey="low" name={low}
          stroke="var(--ink-4)" strokeDasharray="2 3" dot={false}
          strokeWidth={1.5} isAnimationActive={false}
          connectNulls={false} />
        <Line type="monotone" dataKey="actual" name={actual}
          stroke="var(--color-accent)" dot={false} strokeWidth={2.5}
          connectNulls={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  </div>;
}
