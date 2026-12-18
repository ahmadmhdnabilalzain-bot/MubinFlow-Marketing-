import { marketingContrast, marketingOn } from "./schema";

const chan = (hex: string, i: number): number =>
  parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16);

/** Mix of a into b: t is the share of b (0..1). */
export function marketingMix(a: string, b: string, t: number): string {
  const c = [0, 1, 2].map((i) => Math.round(chan(a, i) * (1 - t)
    + chan(b, i) * t).toString(16).padStart(2, "0"));
  return `#${c.join("")}`;
}

/** The colour, pulled toward the text colour until it reads at 4.5:1
 * on the background. */
export function marketingReadable(colour: string, bg: string,
  ink: string): string {
  let out = colour;
  for (let t = 0; t <= 1.001 && marketingContrast(out, bg) < 4.5;
    t += 0.1) out = marketingMix(colour, ink, t);
  return out;
}

export interface MarketingPalette {
  ink: string; paper: string; surface: string; accent: string;
  accentText: string; onAccent: string;
}

export function marketingPalette(s: Record<string,
  string | number | boolean>): MarketingPalette {
  const dark = s["dark"] === true;
  const ink = String(dark ? s["paper"] : s["ink"]);
  const paper = String(dark ? s["ink"] : s["paper"]);
  const surface = dark ? marketingMix(paper, "#ffffff", 0.08)
    : String(s["surface"]);
  const accent = String(s["accent"]);
  if (marketingContrast(ink, paper) < 4.5) {
    throw new Error("text and page colours need 4.5:1 contrast");
  }
  if (marketingContrast(ink, surface) < 4.5) {
    throw new Error("text and card colours need 4.5:1 contrast");
  }
  return { ink, paper, surface, accent,
    accentText: marketingReadable(accent, paper, ink),
    onAccent: marketingOn(accent) };
}
