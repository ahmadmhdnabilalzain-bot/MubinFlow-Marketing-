import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const button = cva(
  "press inline-flex items-center justify-center gap-2 whitespace-nowrap "
  + "rounded-2xl text-sm font-semibold transition-all min-h-11 px-5 "
  + "disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
  { variants: { variant: {
    solid: "bg-accent text-accent-ink hover:brightness-110 "
      + "shadow-[inset_0_1px_0_rgba(255,255,255,.28),"
      + "0_1px_2px_rgba(0,0,0,.18),0_10px_20px_-10px_var(--color-accent)]",
    quiet: "bg-wash text-ink hover:bg-line",
    outline: "bg-card text-ink shadow-[0_0_0_1px_var(--color-line),"
      + "inset_0_1px_0_var(--edge-top)] hover:shadow-[0_0_0_1px_"
      + "var(--color-accent)]",
    danger: "bg-bad text-white hover:brightness-110",
    ghost: "text-ink-2 hover:bg-wash" },
  size: { md: "", sm: "min-h-9 px-3.5 text-[13px]" } },
  defaultVariants: { variant: "solid", size: "md" } });

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>
  & VariantProps<typeof button> & { asChild?: boolean };

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, ...p }, ref) => {
    const C = asChild ? Slot : "button";
    return <C ref={ref} className={cn(button({ variant, size }),
      className)} {...p} />;
  });
Button.displayName = "Button";
