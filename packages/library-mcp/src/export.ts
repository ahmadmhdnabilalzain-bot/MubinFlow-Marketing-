// Export of one live effect as a snippet. The html form always exists;
// react and svelte are offered only when the shader package returns
// them (a field on the result, or a named export), so this file needs
// no change when they land.
import * as shaders from "@payroll/marketing-site-shaders";
import type { MarketingExportOptions, PresetName }
  from "@payroll/marketing-site-shaders";

export type MarketingFormat = "html" | "react" | "svelte";
export const MARKETING_FORMATS: readonly MarketingFormat[] = ["html",
  "react", "svelte"];

type Loose = Record<string, unknown>;
const PROBE = ["#101820", "#2d6bff", "#ffee2d"];

const NAMED: Record<Exclude<MarketingFormat, "html">, string> = {
  react: "marketingExportEffectReact",
  svelte: "marketingExportEffectSvelte" };

function viaName(f: Exclude<MarketingFormat, "html">, name: PresetName,
  hexes: readonly string[], o: MarketingExportOptions): string | null {
  const fn = (shaders as Loose)[NAMED[f]];
  if (typeof fn !== "function") return null;
  const r = fn(name, hexes, o) as unknown;
  if (typeof r === "string") return r;
  const code = (r as Loose | undefined)?.code;
  return typeof code === "string" ? code : null;
}

function viaField(f: MarketingFormat, r: Loose): string | null {
  const v = r[f];
  return typeof v === "string" ? v : null;
}

/** The text in `format`, or null when the package does not offer it. */
export function marketingExportAs(format: MarketingFormat,
  name: PresetName, hexes: readonly string[],
  o: MarketingExportOptions = {}): string | null {
  const base = shaders.marketingExportEffect(name, hexes, o);
  if (format === "html") return base.html;
  return viaField(format, base as unknown as Loose)
    ?? viaName(format, name, hexes, o);
}

/** Formats the shader package offers today (probed, not assumed). */
export function marketingOfferedFormats(): MarketingFormat[] {
  return MARKETING_FORMATS.filter(
    (f) => marketingExportAs(f, "grain", PROBE) !== null);
}
