import * as React from "react";
import { cn } from "../../lib/cn";

const field = "app-focus w-full rounded-app-control bg-app-surface "
  + "px-3.5 text-[0.9375rem] text-app-ink shadow-app-ring-strong "
  + "placeholder:text-app-text-3 hover:shadow-app-ring-hover "
  + "transition-shadow duration-(--app-dur-fast) ease-app-out "
  + "focus-visible:shadow-app-ring-focus focus-visible:outline-none "
  + "aria-[invalid=true]:shadow-app-ring-bad disabled:opacity-50 "
  + "ar:text-[1.0625rem]";

export const Input = React.forwardRef<HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...p }, ref) => <input ref={ref}
    className={cn(field, "min-h-11", className)} {...p} />);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...p }, ref) => <textarea ref={ref}
    className={cn(field, "min-h-28 py-3 leading-6", className)} {...p} />);
Textarea.displayName = "Textarea";

type FieldProps = { label: React.ReactNode; hint?: string; error?: string;
  id: string; children: React.ReactElement<Record<string, unknown>> };

/** Label above, hint below; an error replaces the hint, with an icon
 * and words, and is announced. The control gets its ids wired up. */
export function Field({ label, hint, error, id, children }: FieldProps) {
  const note = error ?? hint;
  const control = React.cloneElement(children, { id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": note ? `${id}-note` : undefined });
  return <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="app-t-label">{label}</label>
    {control}
    {note ? <p id={`${id}-note`} role={error ? "alert" : undefined}
      className={cn("app-t-small flex items-start gap-1.5",
        error && "text-app-bad")}>
      {error ? <span aria-hidden className="font-semibold">!</span> : null}
      {note}</p> : null}
  </div>;
}
