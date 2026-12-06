import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const button = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap "
  + "rounded-xl text-sm font-medium transition-colors min-h-11 px-4 "
  + "disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
  { variants: { variant: {
    solid: "bg-accent text-accent-ink hover:bg-accent/90",
    quiet: "bg-wash text-ink hover:bg-line",
    outline: "border border-line bg-card text-ink hover:bg-wash",
    danger: "bg-bad text-white hover:bg-bad/90",
    ghost: "text-ink-2 hover:bg-wash" },
  size: { md: "", sm: "min-h-9 px-3 text-[13px]" } },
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
