import { cn } from "../../lib/cn";

/** One grey block that shimmers; size it with the class. */
export const Skeleton = ({ className }: { className?: string }) =>
  <div aria-hidden className={cn("skeleton h-4", className)} />;

/** The shape of a client page while it loads: a title, a line, then
 * `rows` cards. Said once to a screen reader, not per block. */
export function PageSkeleton({ rows = 4, label }:
  { rows?: number; label: string }) {
  return <div role="status" aria-busy="true" aria-live="polite">
    <span className="sr-only">{label}</span>
    <Skeleton className="h-8 w-48" />
    <Skeleton className="mt-3 h-4 w-72 max-w-full" />
    <div className="mt-6 grid gap-3">
      {Array.from({ length: rows }, (_, i) => <div key={i} className={
        "flex h-20 items-center gap-4 rounded-[var(--radius-card-lg)] "
        + "border border-line bg-card p-5"
      }>
        <Skeleton className="size-10 shrink-0 rounded-xl" />
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-6 w-10 rounded-full" />
      </div>)}
    </div>
  </div>;
}
