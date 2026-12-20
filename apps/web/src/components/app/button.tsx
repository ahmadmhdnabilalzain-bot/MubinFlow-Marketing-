import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

const button = cva(
  "app-focus inline-flex select-none items-center justify-center gap-2 "
  + "whitespace-nowrap rounded-app-control text-[0.9375rem] font-medium "
  + "transition-[background-color,box-shadow,transform] "
  + "duration-(--app-dur-fast) ease-app-out active:scale-[0.98] "
  + "disabled:pointer-events-none disabled:opacity-45 "
  + "aria-busy:pointer-events-none cursor-pointer "
  + "[&_svg]:shrink-0 rtl:[&_svg.app-dir]:-scale-x-100 "
  + "ar:text-[1.0625rem]",
  { variants: {
    variant: {
      primary: "bg-app-ink text-app-on-ink hover:bg-app-ink-2",
      secondary: "bg-app-surface text-app-ink shadow-app-ring-strong "
        + "hover:bg-app-sunken",
      quiet: "text-app-ink hover:bg-app-sunken",
      danger: "bg-app-bad-wash text-app-bad shadow-app-ring "
        + "hover:shadow-app-ring-bad",
    },
    size: {
      sm: "min-h-11 px-3.5 md:min-h-9 md:text-[0.8125rem]",
      md: "min-h-11 px-5",
      lg: "min-h-12 px-6 text-base",
    },
    block: { true: "w-full", false: "" },
  }, defaultVariants: { variant: "primary", size: "md", block: false } });

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>
  & VariantProps<typeof button> & { asChild?: boolean; loading?: boolean };

/** The one action control. `loading` keeps the width and says "busy". */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, block, asChild, loading, children,
    disabled, ...p }, ref) => {
    const C = asChild ? Slot : "button";
    return <C ref={ref} aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled}
      className={cn(button({ variant, size, block }), className)} {...p}>
      {asChild ? children : <>
        {loading ? <Loader2 size={16} aria-hidden
          className="animate-spin motion-reduce:animate-none" /> : null}
        {children}</>}
    </C>;
  });
Button.displayName = "Button";
