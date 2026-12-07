// What a provider answers is data: bounded, stripped of control
// characters, never followed. Numbers that are not whole and
// non-negative are "not given".
export const num = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) && v >= 0
    ? Math.floor(v) : undefined;

export function words(v: unknown, max: number): string | undefined {
  if (typeof v !== "string") return undefined;
  const t = v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,
    "").trim();
  return t ? t.slice(0, max) : undefined;
}

/** A web address the provider gave, passed on as data; https only. */
export function link(v: unknown): string | undefined {
  const t = words(v, 2000);
  if (!t) return undefined;
  try { return new URL(t).protocol === "https:" ? t : undefined; }
  catch { return undefined; }
}

export const isoOf = (v: unknown): string | undefined => {
  if (typeof v === "number" && v > 0) {
    const t = new Date(v < 1e11 ? v * 1000 : v);
    return Number.isNaN(t.getTime()) ? undefined : t.toISOString();
  }
  if (typeof v !== "string") return undefined;
  const ms = Date.parse(v);
  return Number.isNaN(ms) ? undefined : new Date(ms).toISOString();
};

/** Drops absent figures so a missing one is never written as 0. */
export function compact<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o)
    .filter(([, v]) => v !== undefined)) as T;
}
