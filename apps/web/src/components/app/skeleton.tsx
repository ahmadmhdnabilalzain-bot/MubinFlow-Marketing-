import { cn } from "../../lib/cn";

/** The shape of what is loading. Fixed size, so nothing jumps. */
export function Skeleton({ className, ...p }:
  React.HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden className={cn("app-skeleton", className)}
    {...p} />;
}

/** A card-sized placeholder with an accessible "loading" note. */
export function SkeletonCard({ label }: { label: string }) {
  return <div role="status" aria-label={label}
    className="rounded-app-card bg-app-surface p-5 shadow-app-ring">
    <Skeleton className="mb-3 h-4 w-1/3" />
    <Skeleton className="mb-2 h-3 w-full" />
    <Skeleton className="mb-2 h-3 w-5/6" />
    <Skeleton className="h-3 w-2/3" />
  </div>;
}
