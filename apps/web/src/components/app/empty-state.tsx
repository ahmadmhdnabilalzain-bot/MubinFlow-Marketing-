import { cn } from "../../lib/cn";

/** What this place is for, what to do, one action. Quiet by design. */
export function EmptyState({ icon, title, body, action, className }: {
  icon?: React.ReactNode; title: string; body?: string;
  action?: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col items-center gap-3 "
    + "rounded-app-card px-6 py-12 text-center shadow-app-ring",
    className)}>
    {icon ? <span aria-hidden className={
      "grid size-11 place-items-center rounded-full "
      + "bg-app-sunken text-app-text-2"}>{icon}</span> : null}
    <h2 className="app-t-h3">{title}</h2>
    {body ? <p className="app-t-small max-w-[34ch]">{body}</p> : null}
    {action ? <div className="mt-1">{action}</div> : null}
  </div>;
}
