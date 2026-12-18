// Export of one live effect as a snippet, in the format asked. The
// shader package writes html, a React component and a Svelte component
// from one call (`format`); a format is offered only when it returns
// code, so a format the package drops disappears from the tools at once.
import * as shaders from "@payroll/marketing-site-shaders";
import type { MarketingExportOptions, PresetName }
  from "@payroll/marketing-site-shaders";

export type MarketingFormat = "html" | "react" | "svelte";
export const MARKETING_FORMATS: readonly MarketingFormat[] = ["html",
  "react", "svelte"];
const PROBE = ["#101820", "#2d6bff", "#ffee2d"];

/** The tuning settings an export takes, with allowed ranges. The
 * shader package applies them; these bounds are the server's checks. */
export const MARKETING_TUNING = {
  scrollRate: { min: 0, max: 4, step: 0.1, default: 0.6,
    detail: "Page scroll to effect scroll, in cards per screen height; "
      + "moves the scrolling pieces (tunnel, helix, carousel)." },
  maxDpr: { min: 1, max: 3, step: 0.25, default: 1.5,
    detail: "Widest pixel ratio drawn; lower is lighter on phones." },
} as const;

/** The text in `format`, or null when the package does not return it. */
export function marketingExportAs(format: MarketingFormat,
  name: PresetName, hexes: readonly string[],
  o: MarketingExportOptions = {}): string | null {
  const r = shaders.marketingExportEffect(name, hexes, { ...o, format });
  const text = format === "html" ? r.html : r.code;
  return r.format === format && text ? text : null;
}

/** Formats the shader package offers today (probed, not assumed). */
export function marketingOfferedFormats(): MarketingFormat[] {
  return MARKETING_FORMATS.filter(
    (f) => marketingExportAs(f, "grain", PROBE) !== null);
}
