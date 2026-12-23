import type { CSSProperties } from "react";
import { useMarketing } from "../../context";
import { Frame, num } from "./frame";
import { niceMax, polar } from "./scale";

const css = (v: Record<string, string | number>) => v as CSSProperties;

/** A grid of days by weeks; the figure is in each cell, the tint only
 * helps the eye. Levels are four steps of the maximum. */
export function ElHeat(p: { title: string; unit: string; days: string[];
  weeks: string[]; grid: number[][] }) {
  const { lang } = useMarketing();
  const top = Math.max(...p.grid.flat(), 1);
  return (
    <Frame title={p.title} head={[p.title, ...p.days]} cls="mfc-heat"
      rows={p.grid.map((r, i) => [p.weeks[i] ?? "", ...r])}>
      <div className="mfc-hgrid" style={css({ "--c": p.days.length })}>
        <span />{p.days.map((d) => <b key={d}>{d}</b>)}
        {p.grid.map((row, i) => [
          <b key={`w${i}`}>{p.weeks[i]}</b>,
          ...row.map((v, j) => <output key={`${i}-${j}`}
            data-l={Math.ceil((v / top) * 4)}>{num(v, lang)}</output>)])}
      </div>
    </Frame>
  );
}

type Dot = { label: string; x: number; y: number; size: number };

/** Dots by two measures, size a third; every dot is in the table. */
export function ElScatter(p: { title: string; xName: string;
  yName: string; sizeName: string; data: Dot[] }) {
  const { dir } = useMarketing();
  const xm = niceMax(Math.max(...p.data.map((d) => d.x)));
  const ym = niceMax(Math.max(...p.data.map((d) => d.y)));
  const sm = Math.max(...p.data.map((d) => d.size)) || 1;
  const x = (v: number) => 10 + (dir === "rtl" ? 1 - v / xm : v / xm) * 300;
  return (
    <Frame title={p.title} head={[p.title, p.xName, p.yName, p.sizeName]}
      cls="mfc-scatter"
      rows={p.data.map((d) => [d.label, d.x, d.y, d.size])}>
      <svg className="mfc-svg" viewBox="0 0 320 170">
        {[0, 1, 2, 3].map((t) => <line key={t} className="mfc-grid" x1="0"
          x2="320" y1={10 + t * 50} y2={10 + t * 50} />)}
        {p.data.map((d, i) => <circle key={d.label} className="mfc-bub"
          style={css({ "--k": i })} cx={x(d.x)} cy={160 - (d.y / ym) * 150}
          r={5 + (d.size / sm) * 9} />)}
      </svg>
      <p className="mfc-ends"><span>{p.xName}</span><span>{p.yName}</span>
      </p>
    </Frame>
  );
}

/** A shape over five or more spokes; each spoke is named and valued in
 * the list beside it. */
export function ElRadar(p: { title: string; unit: string; top: number;
  data: { label: string; value: number }[] }) {
  const { lang } = useMarketing();
  const n = p.data.length;
  const at = (i: number, f: number) => polar(50, 50, 40 * f, (360 / n) * i);
  const ring = (f: number) => p.data.map((_, i) => at(i, f).join(",")
  ).join(" ");
  const shape = p.data.map((d, i) => at(i, d.value / p.top).join(","))
    .join(" ");
  return (
    <Frame title={p.title} head={[p.title, p.unit]} cls="mfc-radar"
      rows={p.data.map((d) => [d.label, d.value])}>
      <svg className="mfc-svg" viewBox="0 0 100 100">
        {[0.5, 1].map((f) => <polygon key={f} className="mfc-grid"
          points={ring(f)} />)}
        {p.data.map((_, i) => <line key={i} className="mfc-grid"
          x1="50" y1="50" x2={at(i, 1)[0]} y2={at(i, 1)[1]} />)}
        <polygon className="mfc-shape" points={shape} />
      </svg>
      <ul className="mfc-key">{p.data.map((d) => (
        <li key={d.label}><span>{d.label}</span>
          <output>{num(d.value, lang)} / {num(p.top, lang)}</output></li>
      ))}</ul>
    </Frame>
  );
}
