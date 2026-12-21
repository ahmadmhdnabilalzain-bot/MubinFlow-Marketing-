import type { CSSProperties } from "react";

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
 * a screen reader, which gets the same words once, as a list. It stops
 * when the visitor points at it, and does not move when motion is
 * reduced. */
export function ElTicker(p: { label: string; items: string[] }) {
  const row = (hide: boolean) => (
    <span className="mfe-tick-row" {...(hide ? { "aria-hidden": true } : {})}>
      {p.items.map((t) => <span key={t}>{t}</span>)}
    </span>
  );
  return (
    <div className="mfe-ticker" role="group" aria-label={p.label}>
      <ul className="mf-sr">{p.items.map((t) => <li key={t}>{t}</li>)}</ul>
      <div className="mfe-tick-track" aria-hidden="true">
        {row(true)}{row(true)}
      </div>
    </div>
  );
}
