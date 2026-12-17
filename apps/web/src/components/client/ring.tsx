/** A progress ring that draws itself (CSS only). The figure sits in
 * the middle; colour comes from tokens, never a hex. */
export function Ring({ value, max, size = 76, children }: {
  value: number; max: number; size?: number; children?: React.ReactNode }) {
  const r = 15.9155;
  const len = 2 * Math.PI * r;
  const share = max > 0 ? Math.min(1, value / max) : 0;
  return <div className="relative grid shrink-0 place-items-center"
    style={{ width: size, height: size }}>
    <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90 "
      aria-hidden>
      <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3.2"
        className="stroke-line" />
      <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3.2"
        strokeLinecap="round" className="ring-arc stroke-accent"
        strokeDasharray={len} strokeDashoffset={len * (1 - share)}
        style={{ "--ring-len": len } as React.CSSProperties} />
    </svg>
    <span className="display relative text-lg">{children}</span>
  </div>;
}
