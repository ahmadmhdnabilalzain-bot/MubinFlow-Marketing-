// The controls a page can offer for one logo, and the files it can
// give: the same idea as the shader library's schema. Everything a
// control sets goes through `marketingLogoNormalise`, which throws on
// what it does not know.
import { marketingLogoInk, marketingLogoRoles } from "./build";
import { marketingLogo } from "./catalogue";
import type { MarketingFont, MarketingLogoLayout, MarketingLogoOptions }
  from "./types";

export const MARKETING_LAYOUTS: MarketingLogoLayout[] = ["side", "split",
  "stack", "after", "under"];
export const MARKETING_FONTS: MarketingFont[] = ["inter", "poppins",
  "dm-serif", "abril", "bebas", "archivo", "script", "blackletter"];
export const MARKETING_EXPORTS = ["svg", "mark-svg", "png", "mark-png",
  "svg-still"] as const;
export type MarketingLogoExport = typeof MARKETING_EXPORTS[number];

export type MarketingLogoControl =
  | { kind: "colour"; key: string; label: string; value: string }
  | { kind: "text"; key: "name"; label: string; max: number }
  | { kind: "select"; key: "layout" | "font"; label: string;
      options: string[]; value: string }
  | { kind: "toggle"; key: "animate"; label: string; value: boolean };

export function marketingLogoSchema(id: string): MarketingLogoControl[] {
  const l = marketingLogo(id);
  const hex = [...l.colours, marketingLogoInk(l)];
  return [...marketingLogoRoles(l).map((r, i): MarketingLogoControl => ({
    kind: "colour", key: `colour${i}`, label: r, value: hex[i]! })),
  { kind: "text", key: "name", label: "Name", max: 40 },
  { kind: "select", key: "layout", label: "Layout", options: MARKETING_LAYOUTS,
    value: l.type.layout },
  { kind: "select", key: "font", label: "Typeface", options: MARKETING_FONTS,
    value: l.type.font },
  { kind: "toggle", key: "animate", label: "Moves on load", value: true }];
}

/** Settings from a page (flat: colour0.., name, layout, font, animate)
 * as the options of `marketingLogoSvg`. */
export function marketingLogoNormalise(id: string,
  raw: Record<string, unknown>): MarketingLogoOptions {
  const known = new Set(marketingLogoSchema(id).map((c) => c.key));
  for (const k of Object.keys(raw)) {
    if (!known.has(k)) throw new Error(`${id}: no control "${k}"`);
  }
  const o: MarketingLogoOptions = {};
  const roles = marketingLogoRoles(marketingLogo(id));
  const colours = roles.map((_, i) => raw[`colour${i}`]);
  if (colours.some((c) => c !== undefined)) {
    const l = marketingLogo(id);
    const base = l.colours.concat(marketingLogoInk(l));
    o.colours = colours.map((c, i) => (c === undefined ? base[i]! : String(c)));
  }
  if (raw.name !== undefined) o.name = String(raw.name);
  if (raw.layout !== undefined) {
    if (!MARKETING_LAYOUTS.includes(raw.layout as MarketingLogoLayout)) {
      throw new Error(`${id}: layout "${String(raw.layout)}" is not offered`);
    }
    o.layout = raw.layout as MarketingLogoLayout;
  }
  if (raw.font !== undefined) {
    if (!MARKETING_FONTS.includes(raw.font as MarketingFont)) {
      throw new Error(`${id}: font "${String(raw.font)}" is not offered`);
    }
    o.font = raw.font as MarketingFont;
  }
  if (raw.animate !== undefined) {
    if (typeof raw.animate !== "boolean") {
      throw new Error(`${id}: animate must be true or false`);
    }
    o.animate = raw.animate;
  }
  return o;
}
