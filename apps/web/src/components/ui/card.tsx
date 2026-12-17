import { cn } from "../../lib/cn";

/** A surface. `lift` is for a card that is a link: it rises a little
 * when reached, on touch and on the keyboard as well as the mouse.
 * `deep` is the one dark hero panel of a screen. */
export function Card({ className, lift, deep, ...p }:
  React.HTMLAttributes<HTMLDivElement> & { lift?: boolean;
    deep?: boolean }) {
  return <div className={cn(deep ? "surface-deep p-6 sm:p-8"
    : "surface p-5 sm:p-6",
  lift && "press transition duration-300 hover:-translate-y-0.5 "
      + "hover:shadow-[var(--shadow-lift)] "
      + "group-focus-visible:shadow-[var(--shadow-lift)] "
      + "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
  className)} {...p} />;
}

/** The head of a page: a small eyebrow, the title in the display
 * face, a lead, and an optional aside (a filter, a figure). */
export function PageHead({ eyebrow, title, lead, aside }: {
  eyebrow?: React.ReactNode; title: string; lead?: string;
  aside?: React.ReactNode }) {
  return <header className={"mb-6 flex flex-wrap items-end "
    + "justify-between gap-4 sm:mb-8"}>
    <div className="min-w-0">
      {eyebrow ? <p className={"mb-2 flex items-center gap-1.5 text-sm "
        + "font-medium text-accent"}>{eyebrow}</p> : null}
      <h1 className="display text-[2.75rem] sm:text-6xl">{title}</h1>
      <span aria-hidden className="ledge-ink mt-4 block" />
      {lead ? <p className="mt-2 max-w-xl text-ink-2 sm:text-lg">{lead}
      </p> : null}
    </div>
    {aside}
  </header>;
}

export function SectionTitle({ children, hint }:
  { children: React.ReactNode; hint?: React.ReactNode }) {
  return <div className="mb-4 mt-12 first:mt-0">
    <h2 className="display text-2xl">{children}</h2>
    {hint ? <p className="mt-1 text-sm text-ink-2">{hint}</p> : null}
  </div>;
}
