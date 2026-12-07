"use client";
// The target beside the actual figure, by day. The target is a dashed
// line and the actual a solid one, so colour is never the only cue.
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis,
  YAxis,
} from "recharts";
import type { FigureDay } from "../../client/figures";

export function FiguresChart({ days, target, actual, locale }: {
  days: FigureDay[]; target: string; actual: string; locale: string }) {
  const f = new Intl.NumberFormat(locale);
  const data = days.map((d) => ({ n: Number(d.day.slice(8)),
    target: d.target, actual: d.actual }));
  return <div className="h-56 w-full" dir="ltr" role="img"
    aria-label={`${actual} / ${target}`}>
    <ResponsiveContainer>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0,
        bottom: 0 }}>
        <CartesianGrid stroke="#e7e4dc" vertical={false} />
        <XAxis dataKey="n" tick={{ fontSize: 11, fill: "#53565e" }}
          tickLine={false} axisLine={false} interval={4}
          tickFormatter={(v) => f.format(Number(v))} />
        <YAxis width={44} tick={{ fontSize: 11, fill: "#53565e" }}
          tickLine={false} axisLine={false}
          tickFormatter={(v) => f.format(Number(v))} />
        <Tooltip formatter={(v) => f.format(Number(v))}
          labelFormatter={(v) => f.format(Number(v))} />
        <Line type="monotone" dataKey="target" name={target}
          stroke="#8a8d95" strokeDasharray="5 4" dot={false}
          strokeWidth={2} isAnimationActive={false} />
        <Line type="monotone" dataKey="actual" name={actual}
          stroke="#0b6e63" dot={false} strokeWidth={2.5}
          connectNulls={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  </div>;
}
