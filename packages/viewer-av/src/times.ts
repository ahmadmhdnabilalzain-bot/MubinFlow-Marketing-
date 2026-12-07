// Times in a film: "MM:SS" or "H:MM:SS" in, milliseconds out.
const RE = /^(?:(\d{1,2}):)?(\d{1,3}):(\d{2})(?:\.(\d{1,3}))?$/;

/** Milliseconds from a time the model gave, or null when it is not a
 * time or lies outside the film (one second of slack). */
export function timeMs(v: unknown, limitMs: number): number | null {
  const m = typeof v === "string" ? RE.exec(v) : null;
  if (!m || Number(m[3]) > 59) return null;
  const hours = Number(m[1] ?? 0);
  const ms = Number((m[4] ?? "0").padEnd(3, "0"));
  const t = ((hours * 60 + Number(m[2])) * 60 + Number(m[3])) * 1000 + ms;
  return t <= limitMs + 1000 ? t : null;
}

/** Clamps a time to the film's length. */
export function within(ms: number, limitMs: number): number {
  return Math.min(ms, limitMs);
}
