// Print output, step 5: what a screen colour becomes in the named
// profile. The answer comes from Ghostscript converting a one-colour
// page, so it is the profile's own answer, unlike the naive sum in
// colour.ts (which ignores any profile).
import { hexToRgb } from "./colour";
import { buildPage } from "./print-page";
import { centreCmyk } from "./print-ink";
import type { PrintProfile } from "./print-profile";
import { toPdfX } from "./print-pdfx";

export type Cmyk = [number, number, number, number];

/** CMYK percent of one hex colour under a named profile. */
export function convertHex(hex: string, p: PrintProfile): Cmyk {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const art = `${r} ${g} ${b} rg 0 0 100 100 re f`;
  const pdf = buildPage({ trimW: 20, trimH: 20, bleed: 0, marks: false,
    art, images: [] });
  return centreCmyk(toPdfX(pdf, "swatch", p));
}
