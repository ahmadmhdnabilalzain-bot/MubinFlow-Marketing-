import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const badge = cva("inline-flex items-center gap-1.5 rounded-full px-2.5 "
  + "py-0.5 text-xs font-semibold whitespace-nowrap", {
  variants: { tone: {
    neutral: "bg-wash text-ink-2",
    accent: "bg-accent-wash text-accent",
    gold: "bg-gold-wash text-gold",
    warn: "bg-warn-wash text-warn",
    bad: "bg-bad-wash text-bad" } },
  defaultVariants: { tone: "neutral" } });

export function Badge({ tone, className, ...p }:
  React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ tone }), className)} {...p} />;
}
