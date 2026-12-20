/** A ring that turns; still, three quarters full, when motion is off.
 * Drawn in CSS: no picture, no svg. */
export function ElRing(p: { label: string; size?: "sm" | "md" | "lg";
  showLabel?: boolean }) {
  return (
    <span className="mfe-load" role="status">
      <span className="mfe-ring" data-size={p.size ?? "md"}
        aria-hidden="true" />
      <span className={p.showLabel ? "" : "mf-sr"}>{p.label}</span>
    </span>
  );
}

/** Three dots in a wave beside the words, for a thinking state. */
export function ElThinking(p: { label: string }) {
  return (
    <span className="mfe-think" role="status">
      <span className="mfe-dots" aria-hidden="true"><i /><i /><i /></span>
      <span className="mfe-think-text">{p.label}</span>
    </span>
  );
}
