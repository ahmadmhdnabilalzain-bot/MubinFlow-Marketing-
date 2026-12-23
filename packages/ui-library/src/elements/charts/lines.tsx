import type { CSSProperties } from "react";
import { useMarketing } from "../../context";
import type { Datum } from "./bars";
import { Frame, num } from "./frame";
import { areaPath, linePath, linePoints, niceMax } from "./scale";

const W = 320, H = 140;
const css = (v: Record<string, string | number>) => v as CSSProperties;

function Axis(p: { data: Datum[] }) {
  return <ol className="mfc-axis" style={css({ "--n": p.data.length })}>
    {p.data.map((d) => <li key={d.label}>{d.label}</li>)}</ol>;
}

function Plot(p: { data: Datum[]; area?: boolean; goal?: number }) {
  const { dir } = useMarketing();
  const top = niceMax(Math.max(...p.data.map((d) => d.value),
    p.goal ?? 0));
  const pts = linePoints(p.data.map((d) => d.value), W, H, top,
    dir === "rtl");
  const gy = p.goal === undefined ? null : H - (p.goal / top) * H;
  return (
    <svg className="mfc-svg" viewBox={`0 0 ${W} ${H}`}>
      {[0.25, 0.5, 0.75].map((t) => <line key={t} className="mfc-grid"
        x1="0" x2={W} y1={H * t} y2={H * t} />)}
      {gy === null ? null : <line className="mfc-goal" x1="0" x2={W}
        y1={gy} y2={gy} />}
      {p.area ? <path className="mfc-fill" d={areaPath(pts, H)} /> : null}
      <path className="mfc-line" d={linePath(pts)} pathLength={1} />
      {pts.map(([x, y], i) => <circle key={i} className="mfc-dot" cx={x}
        cy={y} r="4" />)}
    </svg>
  );
}

/** A line over equal steps, with a dot on each reading. */
export function ElLine(p: { title: string; unit: string;
  data: Datum[] }) {
  return (
    <Frame title={p.title} head={[p.title, p.unit]} cls="mfc-lines"
      rows={p.data.map((d) => [d.label, d.value])}>
      <Plot data={p.data} /><Axis data={p.data} />
    </Frame>
  );
}

/** The same line filled to the floor, with a dashed goal across it. */
export function ElArea(p: { title: string; unit: string; goalText: string;
  goal: number; data: Datum[] }) {
  const { lang } = useMarketing();
  return (
    <Frame title={p.title} head={[p.title, p.unit]} cls="mfc-lines"
      rows={[...p.data.map((d) => [d.label, d.value]),
        [p.goalText, p.goal]]}
      note={`${p.goalText}: ${num(p.goal, lang)}`}>
      <Plot data={p.data} area goal={p.goal} /><Axis data={p.data} />
    </Frame>
  );
}

/** A figure, how it moved, and a small line behind it. */
export function ElSpark(p: { title: string; unit: string; move: string;
  data: Datum[] }) {
  const { lang, dir } = useMarketing();
  const vals = p.data.map((d) => d.value);
  const top = niceMax(Math.max(...vals));
  const pts = linePoints(vals, 120, 40, top, dir === "rtl");
  const last = vals[vals.length - 1] ?? 0, first = vals[0] ?? 0;
  // A rise from nothing has no percentage.
  const change = first === 0 ? null
    : Math.round(((last - first) / first) * 100);
  return (
    <Frame title={p.title} head={[p.title, p.unit]} cls="mfc-spark"
      rows={p.data.map((d) => [d.label, d.value])}>
      <p className="mfc-big"><output>{num(last, lang)}</output>
        {change === null ? null : <span data-up={change >= 0}>
          {change >= 0 ? "+" : "-"}{num(Math.abs(change), lang)}% {p.move}
        </span>}</p>
      <svg className="mfc-svg" viewBox="0 0 120 40">
        <path className="mfc-line" d={linePath(pts)} pathLength={1} />
      </svg>
    </Frame>
  );
}
