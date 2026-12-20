import { cn } from "../../lib/cn";
import { Skeleton as Block } from "../app";

/** One grey block that shimmers; size it with the class. */
export const Skeleton = ({ className }: { className?: string }) =>
  <Block className={cn("h-4", className)} />;

/** The shape of a client page while it loads: a title, a line, then
 * `rows` cards. Said once to a screen reader, not per block. */
export function PageSkeleton({ rows = 4, label }:
  { rows?: number; label: string }) {
  return <div role="status" aria-busy="true" aria-live="polite">
    <span className="sr-only">{label}</span>
    <Skeleton className="h-3 w-24" />
    <Skeleton className="mt-3 h-8 w-48" />
    <Skeleton className="mt-3 h-4 w-72 max-w-full" />
    <div className="mt-6 grid gap-3 md:grid-cols-2">
      {Array.from({ length: rows }, (_, i) => <div key={i} className={
        "flex h-[4.5rem] items-center gap-4 rounded-app-card "
        + "bg-app-surface p-5 shadow-app-ring"
      }>
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-6 w-10 rounded-full" />
      </div>)}
    </div>
  </div>;
}
