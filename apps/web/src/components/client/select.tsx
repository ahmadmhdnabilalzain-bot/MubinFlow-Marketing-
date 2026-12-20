import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/cn";

/** A native select in the look of the kit's fields: 44 px tall, one
 * hairline ring, and a chevron that sits at the end in both
 * directions. Use inside the kit's `Field`, which wires id and hints. */
export function Select({ className, children, ...p }:
  React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <div className="relative">
    <select className={cn("app-focus min-h-11 w-full appearance-none "
      + "rounded-app-control bg-app-surface ps-3.5 pe-10 "
      + "text-[0.9375rem] text-app-ink shadow-app-ring-strong "
      + "hover:shadow-app-ring-hover focus-visible:shadow-app-ring-focus "
      + "focus-visible:outline-none ar:text-[1.0625rem]", className)}
    {...p}>{children}</select>
    <ChevronDown size={16} aria-hidden className={
      "pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 "
      + "text-app-text-2"} />
  </div>;
}
