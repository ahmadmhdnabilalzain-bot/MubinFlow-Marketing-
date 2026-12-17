import { cn } from "../../lib/cn";

/** A surface. `lift` is for a card that is a link: it rises a little
 * when reached, on touch and on the keyboard as well as the mouse. */
export function Card({ className, lift, ...p }:
  React.HTMLAttributes<HTMLDivElement> & { lift?: boolean }) {
  return <div className={cn("rounded-[var(--radius-card-lg)] border "
    + "border-line bg-card p-5 shadow-[var(--shadow-card)]",
    lift && "transition duration-200 hover:-translate-y-0.5 "
      + "hover:border-accent/30 hover:shadow-[var(--shadow-lift)] "
      + "group-focus-visible:shadow-[var(--shadow-lift)] "
      + "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
    className)} {...p} />;
}

export function SectionTitle({ children, hint }:
  { children: React.ReactNode; hint?: React.ReactNode }) {
  return <div className="mb-3 mt-10 first:mt-0">
    <h2 className="text-xl font-semibold tracking-tight">{children}</h2>
    {hint ? <p className="mt-0.5 text-sm text-ink-2">{hint}</p> : null}
  </div>;
}
