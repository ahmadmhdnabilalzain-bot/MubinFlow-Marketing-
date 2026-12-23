import { useState, type CSSProperties } from "react";
import { useMarketing } from "../../context";
import { useMarketingReducedMotion } from "../../motion";

/** A heading whose words rise in one after another. Read as one line
 * by a screen reader; with reduced motion it simply shows. */
export function ElWords(p: { text: string; level?: 1 | 2 | 3 }) {
  const H = `h${p.level ?? 2}` as "h2";
  return (
    <H className="mfe-words">
      {p.text.split(" ").map((w, k) => (
        <span key={`${w}${k}`} style={{ "--k": k } as CSSProperties}>
          {w}{" "}</span>
      ))}
    </H>
  );
}

/** A strip of words that drifts along. The moving copy is hidden from
 * a screen reader, which gets the same words once, as a list. A button
 * stops and starts it; with less motion asked for it starts stopped and
 * shows every word. */
export function ElTicker(p: { label: string; items: string[] }) {
  const { t } = useMarketing();
  const reduced = useMarketingReducedMotion();
  const [want, setWant] = useState<boolean | null>(null);
  const run = want ?? !reduced;
  const row = (hide: boolean) => (
    <span className="mfe-tick-row" {...(hide ? { "aria-hidden": true } : {})}>
      {p.items.map((x) => <span key={x}>{x}</span>)}
    </span>
  );
  return (
    <div className="mfe-ticker" role="group" aria-label={p.label}
      data-run={want === null ? "auto" : String(want)}>
      <ul className="mf-sr">{p.items.map((x) => <li key={x}>{x}</li>)}</ul>
      <div className="mfe-tick-view">
        <div className="mfe-tick-track" aria-hidden="true">
          {row(true)}{row(true)}
        </div>
      </div>
      <button type="button" className="mfe-tick-stop"
        onClick={() => setWant(!run)}>{run ? t.pause : t.play}</button>
    </div>
  );
}
