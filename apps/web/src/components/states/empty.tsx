import type { LucideIcon } from "lucide-react";

/** Nothing here yet, said warmly, with what happens next. */
export function Empty({ Icon, title, lead, children, testId, compact }: {
  Icon: LucideIcon; title: string; lead?: string; testId?: string;
  compact?: boolean; children?: React.ReactNode }) {
  return <div data-testid={testId ?? "empty"} className={
    "flex flex-col items-center rounded-[var(--radius-card-lg)] border "
    + "border-dashed border-line bg-wash/50 px-6 text-center "
    + (compact ? "py-6" : "py-12")
  }>
    <span aria-hidden className={compact
      ? "mb-2 grid size-9 place-items-center rounded-xl "
        + "bg-accent-wash text-accent"
      : "mb-4 grid size-14 place-items-center rounded-2xl "
        + "bg-accent-wash text-accent"
    }><Icon size={compact ? 18 : 26} strokeWidth={1.75} /></span>
    <h2 className={compact ? "text-base font-medium text-ink-2"
      : "text-lg font-semibold tracking-tight"}>{title}</h2>
    {lead ? <p className="mt-1 max-w-sm text-sm text-ink-2">{lead}</p>
      : null}
    {children ? <div className="mt-5">{children}</div> : null}
  </div>;
}
