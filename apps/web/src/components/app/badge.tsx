import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const badge = cva("inline-flex items-center gap-1.5 rounded-full px-2.5 "
  + "py-0.5 text-[0.75rem] font-medium whitespace-nowrap ar:text-[0.875rem]",
  { variants: { tone: {
    neutral: "bg-app-sunken text-app-text-2",
    ok: "bg-app-ok-wash text-app-ok",
    warn: "bg-app-warn-wash text-app-warn",
    bad: "bg-app-bad-wash text-app-bad",
    info: "bg-app-info-wash text-app-info",
    mark: "bg-app-mark-wash text-app-mark-ink" } },
  defaultVariants: { tone: "neutral" } });

export type Tone = NonNullable<VariantProps<typeof badge>["tone"]>;

export function Badge({ tone, className, ...p }:
  React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ tone }), className)} {...p} />;
}

const dot: Record<Tone, string> = { neutral: "bg-app-text-3",
  ok: "bg-app-ok", warn: "bg-app-warn", bad: "bg-app-bad",
  info: "bg-app-info", mark: "bg-app-mark" };

/** State is a dot and a word, never colour alone. `live` pulses the
 * dot for work in progress (still, when motion is reduced). */
export function Status({ tone = "neutral", live, children }:
  { tone?: Tone; live?: boolean; children: React.ReactNode }) {
  return <Badge tone={tone}>
    <span aria-hidden className={cn("size-1.5 rounded-full", dot[tone],
      live && "animate-pulse motion-reduce:animate-none")} />
    {children}
  </Badge>;
}
