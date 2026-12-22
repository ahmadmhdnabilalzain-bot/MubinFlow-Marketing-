// Small pieces of the client's forms: a labelled field, a text box, a
// tick. Each is at least 44 pixels tall, for a thumb.
import { cn } from "../../lib/cn";

const box = "min-h-11 w-full rounded-xl border border-line bg-card px-3 "
  + "text-base text-ink placeholder:text-ink-3 transition-shadow "
  + "focus:border-accent "
  + "focus:outline-none focus:ring-4 focus:ring-accent/15 "
  + "file:me-3 file:rounded-lg file:border-0 file:bg-accent-wash "
  + "file:px-3 file:py-1.5 file:text-sm file:font-medium "
  + "file:text-accent";

export function Field({ label, hint, children }: { label: React.ReactNode;
  hint?: React.ReactNode; children: React.ReactNode }) {
  return <label className="block">
    <span className="mb-1 block text-sm font-medium">{label}</span>
    {children}
    {hint ? <span className="mt-1 block text-xs text-ink-2">{hint}</span>
      : null}
  </label>;
}

export function Input({ className, ...p }:
  React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(box, className)} {...p} />;
}

export function Area({ className, ...p }:
  React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(box, "py-2", className)} rows={3}
    {...p} />;
}

/** A tick with its label, as one large touch target. */
export function Tick({ name, value, label, checked, type = "checkbox",
  note }: { name: string; value: string; label: string; checked?: boolean;
  type?: "checkbox" | "radio"; note?: string }) {
  // the input is the whole 44 px row (invisible, on top); the drawn
  // box is a sibling that follows its state
  const shape = type === "radio" ? "rounded-full" : "rounded-md";
  return <label className={
    "relative flex min-h-11 cursor-pointer items-center gap-3 rounded-xl "
    + "border border-line bg-card px-3 py-2 has-[:checked]:border-accent "
    + "has-[:checked]:bg-accent-wash"
  }>
    <input type={type} name={name} value={value} defaultChecked={checked}
      className="peer absolute inset-0 size-full cursor-pointer opacity-0" />
    <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center "
      + "border border-line bg-card text-transparent peer-checked:"
      + "border-accent peer-checked:bg-accent peer-checked:text-white "
      + "peer-focus-visible:shadow-app-focus", shape)}>
      <svg viewBox="0 0 16 16" className="size-4" fill="none"
        stroke="currentColor" strokeWidth={type === "radio" ? 6 : 2}
        strokeLinecap="round"
        strokeLinejoin="round"><path d={type === "radio" ? "M8 8h.01"
          : "M3 8.5l3.2 3L13 4.5"} /></svg></span>
    <span className="flex-1 text-sm">{label}</span>
    {note ? <span className="text-xs text-ink-3">{note}</span> : null}
  </label>;
}
