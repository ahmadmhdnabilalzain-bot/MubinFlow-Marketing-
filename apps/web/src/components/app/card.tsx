import { cn } from "../../lib/cn";

/** A surface: a hairline ring, no shadow. `interactive` cards rise
 * a little when reached (touch, keyboard and mouse alike). */
export function Card({ className, interactive, ...p }:
  React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return <div className={cn("rounded-app-card bg-app-surface p-5 "
    + "shadow-app-ring",
    interactive && "transition-[box-shadow,transform] "
      + "duration-(--app-dur-base) ease-app-out hover:-translate-y-0.5 "
      + "hover:shadow-app-rise focus-within:shadow-app-rise "
      + "motion-reduce:hover:translate-y-0", className)} {...p} />;
}

export function CardHeader({ title, hint, action }: { title: string;
  hint?: string; action?: React.ReactNode }) {
  return <div className="mb-4 flex items-start justify-between gap-3">
    <div className="min-w-0">
      <h3 className="app-t-h3">{title}</h3>
      {hint ? <p className="app-t-small mt-0.5">{hint}</p> : null}
    </div>
    {action}
  </div>;
}
