// The class-name helper every shadcn/ui component imports (shadcn's own
// `cn`, from its documented setup): clsx joined with tailwind-merge.
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
