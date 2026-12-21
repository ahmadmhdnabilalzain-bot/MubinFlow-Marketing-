import { Check } from "lucide-react";
import { cn } from "../../lib/cn";

export type StepState = "done" | "current" | "upcoming";
export type Step = { id: string; title: React.ReactNode;
  note?: React.ReactNode; state: StepState };

function Marker({ state }: { state: StepState }) {
  if (state === "done") return <span aria-hidden className={
    "grid size-6 place-items-center rounded-full bg-app-ink "
    + "text-app-on-ink"}><Check size={14} strokeWidth={2.5} /></span>;
  return <span aria-hidden className={cn("grid size-6 place-items-center "
    + "rounded-full bg-app-surface", state === "current"
    ? "shadow-app-ring-focus" : "shadow-app-ring-strong")}>
    {state === "current" ? <span className={
      "size-2 rounded-full bg-app-mark"} /> : null}</span>;
}

/** Where an order stands: a vertical list that reads well at 360 px.
 * The line joins markers with logical offsets, so it flips for Arabic.
 * `doneLabel` and `currentLabel` give screen readers the state. */
export function Stepper({ steps, doneLabel, currentLabel, joined }: {
  steps: Step[]; doneLabel: string; currentLabel: string;
  /** The list goes on below: the line runs past its last marker. */
  joined?: boolean }) {
  return <ol className="m-0 list-none p-0">
    {steps.map((s, i) => <li key={s.id}
      aria-current={s.state === "current" ? "step" : undefined}
      className={cn("relative flex gap-3 pb-6", !joined && "last:pb-0")}>
      {joined || i < steps.length - 1 ? <span aria-hidden className={cn(
        "absolute start-3 top-6 -bottom-0 w-px -translate-x-1/2 "
        + "rtl:translate-x-1/2", s.state === "done"
        ? "bg-app-ink" : "bg-app-line-strong")} /> : null}
      <Marker state={s.state} />
      <div className="min-w-0 flex-1 pt-0.5">
        <p className={cn("app-t-label", s.state === "upcoming"
          && "text-app-text-3")}>{s.title}
          {s.state !== "upcoming" ? <span className="sr-only">
            {` (${s.state === "done" ? doneLabel : currentLabel})`}
          </span> : null}</p>
        {s.note ? <div className="app-t-small">{s.note}</div> : null}
      </div>
    </li>)}
  </ol>;
}

export type TimelineItem = { id: string; time: string; title: string;
  body?: string };

/** What happened, newest first. `time` is already formatted. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  return <ol className="m-0 list-none p-0">
    {items.map((e) => <li key={e.id} className={
      "relative border-s border-app-line-strong ps-5 pb-5 last:pb-0"}>
      <span aria-hidden className={
        "absolute -start-[4.5px] top-1.5 size-2 rounded-full bg-app-ink"} />
      <time className="app-t-caption block"><bdi>{e.time}</bdi></time>
      <p className="app-t-label mt-0.5">{e.title}</p>
      {e.body ? <p className="app-t-small mt-0.5">{e.body}</p> : null}
    </li>)}
  </ol>;
}
