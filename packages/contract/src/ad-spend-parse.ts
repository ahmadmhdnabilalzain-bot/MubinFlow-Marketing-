// Helpers the ad-spend readers share, so each platform maps its own
// answer into `AdSpendRow` the same way: a figure that is not a plain
// number is `null` (never 0), a row that fails the shape is dropped
// and named, and a span is cut into the pieces a platform allows.
import { AdSpendRow } from "./ad-spend-row";

/** A plain non-negative number from a number or a numeric string;
 * anything else (`"-"`, empty, text, negative) is `undefined`. */
export function adSpendNumber(v: unknown): number | undefined {
  const n = typeof v === "number" ? v
    : typeof v === "string" && /^\d+(\.\d+)?$/.test(v.trim())
      ? Number(v) : Number.NaN;
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

/** A count: a whole number, or `null` when not given. */
export function adSpendCount(v: unknown): number | null {
  const n = adSpendNumber(v);
  return n !== undefined && Number.isInteger(n) ? n : null;
}

/** Checks one candidate row against the shape. */
export function adSpendCheck(candidate: unknown):
  { ok: true; row: AdSpendRow } | { ok: false; why: string } {
  const r = AdSpendRow.safeParse(candidate);
  return r.success ? { ok: true, row: r.data }
    : { ok: false, why: r.error.issues.map((i) =>
      `${i.path.join(".")}: ${i.message}`).join("; ").slice(0, 200) };
}

/** `[from, to]` cut into spans of at most `max` days, both ends
 * included, as UTC calendar days. */
export function adSpendSpans(from: string, to: string, max: number):
  { from: string; to: string }[] {
  const day = 86_400_000, out: { from: string; to: string }[] = [];
  const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
  for (let t = Date.parse(from); t <= Date.parse(to); t += max * day) {
    out.push({ from: iso(t), to: iso(Math.min(t + (max - 1) * day,
      Date.parse(to))) });
  }
  return out;
}
