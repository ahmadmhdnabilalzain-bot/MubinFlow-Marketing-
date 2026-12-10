// Small readers for what YouTube sends: counts arrive as strings and
// a figure the channel hides is missing, never zero.
export function count(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v) && v >= 0) return v;
  if (typeof v !== "string" || !/^\d{1,15}$/.test(v)) return undefined;
  return Number(v);
}

/** Seconds of an ISO 8601 duration, or of "65.5s" as batchGetStats
 * sends it, (PT#H#M#S, P#DT#H#M#S), or
 * undefined where it is not one or holds nothing. */
export function seconds(v: unknown): number | undefined {
  if (typeof v !== "string") return undefined;
  const plain = /^(\d{1,9}(?:\.\d{1,9})?)s$/.exec(v);
  if (plain) {
    const t = Math.round(Number(plain[1]));
    return t > 0 ? t : undefined;
  }
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(v);
  if (!m || v === "P" || v.endsWith("T")) return undefined;
  const n = (i: number) => Number(m[i] ?? 0);
  const total = n(1) * 86400 + n(2) * 3600 + n(3) * 60 + n(4);
  return total > 0 ? total : undefined;
}
