// The colour roles of a designed frame, from the brand's three colours.
import { contrast } from "@payroll/marketing-brand-kit";
import { mix } from "../colour";
import type { DocBrand, Ground, Tone } from "./types";

export interface Palette { dark: string; light: string; panel: string;
  accent: string; mutedDark: string; mutedLight: string }

export function paletteOf(b: DocBrand): Palette {
  const { ground, ink, accent } = b.colours;
  const [dark, light] = contrast(ground, "#000000")
    <= contrast(ink, "#000000") ? [ground, ink] : [ink, ground];
  return { dark, light, accent, panel: mix(dark, light, 0.07),
    mutedDark: mix(light, dark, 0.26), mutedLight: mix(dark, light, 0.22) };
}

export const groundOf = (p: Palette, g: Ground): string => p[g];

/** Whether words on this ground are light words. */
export const isDarkGround = (g: Ground): boolean =>
  g === "dark" || g === "panel";

export function toneOf(p: Palette, g: Ground, t: Tone): string {
  const onDark = isDarkGround(g);
  if (t === "accent") return p.accent;
  if (t === "light") return p.light;
  if (t === "dark") return p.dark;
  if (t === "muted") return onDark ? p.mutedDark : p.mutedLight;
  return onDark ? p.light : p.dark;
}
