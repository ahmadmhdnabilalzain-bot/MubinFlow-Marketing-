import { cn } from "../../../lib/cn";

/** A bar with its number beside it; the state is also in words, so
 * colour is never the only sign. */
export function Meter({ label, used, limit, tone, shown }: {
  label: string; used: number; limit: number; shown: string;
  tone: "ok" | "warn" | "bad" }) {
  const pct = limit > 0 ? Math.min(100, Math.round(used / limit * 100)) : 0;
  return <div>
    <div className="flex justify-between gap-2 text-sm">
      <span className="text-ink-2">{label}</span>
      <bdi dir="ltr" className="tabular-nums">{shown}</bdi>
    </div>
    <div role="meter" aria-label={label} aria-valuemin={0}
      aria-valuemax={limit} aria-valuenow={used}
      className="mt-1 h-2 overflow-hidden rounded-full bg-wash">
      <div className={cn("h-full rounded-full", tone === "ok"
        ? "bg-accent" : tone === "warn" ? "bg-warn" : "bg-bad")}
      style={{ width: `${pct}%` }} />
    </div>
  </div>;
}
