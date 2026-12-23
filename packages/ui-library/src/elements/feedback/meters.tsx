import { useId, type CSSProperties } from "react";
import { useMarketing } from "../../context";
import { formatNumber } from "../forms/format";

type Row = { label: string; value: number; max: number };

/** Bars for a few measures: each a real meter with its value in words
 * and a bar that fills from the start of the line. */
export function ElBars(p: { label: string; rows: Row[] }) {
  const { lang } = useMarketing();
  const uid = useId();
  return (
    <ul className="mfe-bars" aria-label={p.label}>
      {p.rows.map((r, k) => (
        <li key={r.label}>
          <span className="mfe-bar-top"><span id={`${uid}-${k}`}>
            {r.label}</span><output>{formatNumber(r.value, lang)}
            /{formatNumber(r.max, lang)}</output></span>
          <span className="mfe-bar" role="meter" aria-valuemin={0}
            aria-valuemax={r.max} aria-valuenow={r.value}
            aria-labelledby={`${uid}-${k}`}>
            <span style={{ "--f": r.value / r.max, "--k": k } as
              CSSProperties} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** A ring with its percentage in the middle, for one measure. */
export function ElRing100(p: { label: string; value: number }) {
  const { lang } = useMarketing();
  return (
    <div className="mfe-donut" role="meter" aria-label={p.label}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.value}
      style={{ "--p": `${p.value}%` } as CSSProperties}>
      <span className="mfe-donut-n">{formatNumber(p.value, lang)}%</span>
      <span className="mfe-donut-t">{p.label}</span>
    </div>
  );
}
