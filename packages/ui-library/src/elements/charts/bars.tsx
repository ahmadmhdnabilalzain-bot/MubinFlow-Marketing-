import type { CSSProperties } from "react";
import { useMarketing } from "../../context";
import { Frame, num } from "./frame";
import { niceMax, pct } from "./scale";

export type Datum = { label: string; value: number };
const css = (v: Record<string, string | number>) => v as CSSProperties;

/** Columns that grow from the floor, the value said above each. */
export function ElColumns(p: { title: string; unit: string;
  data: Datum[] }) {
  const { lang } = useMarketing();
  const top = niceMax(Math.max(...p.data.map((d) => d.value)));
  return (
    <Frame title={p.title} head={[p.title, p.unit]} cls="mfc-cols"
      rows={p.data.map((d) => [d.label, d.value])}>
      <ol>{p.data.map((d, i) => (
        <li key={d.label}>
          <output>{num(d.value, lang)}</output>
          <span className="mfc-col"><i style={css({ "--h": d.value / top,
            "--k": i })} /></span>
          <span className="mfc-x">{d.label}</span>
        </li>))}</ol>
    </Frame>
  );
}

/** Bars sorted longest first, the label and value on one line. */
export function ElRanked(p: { title: string; unit: string;
  data: Datum[] }) {
  const { lang } = useMarketing();
  const rows = [...p.data].sort((a, b) => b.value - a.value);
  const top = rows[0]?.value ?? 1;
  return (
    <Frame title={p.title} head={[p.title, p.unit]} cls="mfc-rank"
      rows={rows.map((d) => [d.label, d.value])}>
      <ol>{rows.map((d, i) => (
        <li key={d.label} data-first={i === 0}>
          <span className="mfc-lab"><span>{d.label}</span>
            <output>{num(d.value, lang)}</output></span>
          <span className="mfc-track"><i style={css({ "--f": d.value / top,
            "--k": i })} /></span>
        </li>))}</ol>
    </Frame>
  );
}

/** Actual against target: a bar, and a mark where the target sits. */
export function ElBullets(p: { title: string; actual: string;
  target: string; rows: { label: string; value: number;
    goal: number }[] }) {
  const { lang } = useMarketing();
  const top = niceMax(Math.max(...p.rows.map((r) => Math.max(r.value,
    r.goal))));
  return (
    <Frame title={p.title} head={[p.title, p.actual, p.target]}
      cls="mfc-bullet" rows={p.rows.map((r) => [r.label, r.value, r.goal])}>
      <ul>{p.rows.map((r, i) => (
        <li key={r.label}>
          <span className="mfc-lab"><span>{r.label}</span>
            <output>{num(r.value, lang)} / {num(r.goal, lang)}</output>
          </span>
          <span className="mfc-track"><i style={css({ "--f": r.value / top,
            "--k": i })} /><b style={css({ "--g": r.goal / top })} /></span>
        </li>))}</ul>
    </Frame>
  );
}

/** Stages that narrow, each with its share of the first stage. */
export function ElFunnel(p: { title: string; unit: string;
  data: Datum[] }) {
  const { lang } = useMarketing();
  const first = p.data[0]?.value ?? 1;
  return (
    <Frame title={p.title} head={[p.title, p.unit]} cls="mfc-funnel"
      rows={p.data.map((d) => [d.label, d.value])}>
      <ol>{p.data.map((d, i) => (
        <li key={d.label}>
          <span className="mfc-stage" style={css({ "--f": d.value / first,
            "--k": i })}>
            <span>{d.label}</span>
            <output>{num(d.value, lang)} · {num(pct(d.value, first),
              lang)}%</output>
          </span>
        </li>))}</ol>
    </Frame>
  );
}

/** One bar split into shares, with a key that says each in numbers. */
export function ElStacked(p: { title: string; unit: string;
  data: Datum[] }) {
  const { lang } = useMarketing();
  const sum = p.data.reduce((a, d) => a + d.value, 0);
  return (
    <Frame title={p.title} head={[p.title, p.unit]} cls="mfc-stack"
      rows={p.data.map((d) => [d.label, d.value])}>
      <div className="mfc-whole">{p.data.map((d, i) => (
        <i key={d.label} style={css({ "--w": d.value, "--n": i })} />))}
      </div>
      <ul className="mfc-key">{p.data.map((d, i) => (
        <li key={d.label} style={css({ "--n": i })}><i />
          <span>{d.label}</span>
          <output>{num(pct(d.value, sum), lang)}%</output></li>))}</ul>
    </Frame>
  );
}
