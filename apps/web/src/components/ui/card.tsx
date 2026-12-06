import { cn } from "../../lib/cn";

export function Card({ className, ...p }:
  React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[var(--radius-card)] border "
    + "border-line bg-card p-5 shadow-[0_1px_0_rgba(23,24,28,.03)]",
    className)} {...p} />;
}

export function SectionTitle({ children, hint }:
  { children: React.ReactNode; hint?: React.ReactNode }) {
  return <div className="mb-3 mt-10 first:mt-0">
    <h2 className="text-lg font-semibold tracking-tight">{children}</h2>
    {hint ? <p className="mt-0.5 text-sm text-ink-2">{hint}</p> : null}
  </div>;
}
