// Settings of a template: the same control shapes the site editor
// reads for the shader library (colour, range, toggle) plus a choice.
import type { MarketingControl, MarketingTemplateSettings,
  MarketingTemplateValue } from "./types";

const HEX6 = /^#[0-9a-f]{6}$/i;

/** Controls every template has. */
export const MARKETING_SHARED_CONTROLS: MarketingControl[] = [
  { kind: "colour", key: "ink", label: "Text", default: "#0e1630" },
  { kind: "colour", key: "paper", label: "Page", default: "#f7f5ef" },
  { kind: "colour", key: "accent", label: "Accent", default: "#2b3fff" },
  { kind: "colour", key: "surface", label: "Cards", default: "#ffffff" },
  { kind: "range", key: "radius", label: "Corner radius", min: 0,
    max: 32, step: 2, default: 14 },
  { kind: "range", key: "density", label: "Spacing", min: 0.75,
    max: 1.5, step: 0.05, default: 1 },
  { kind: "range", key: "motion", label: "Motion", min: 0, max: 1,
    step: 0.25, default: 1 },
  { kind: "toggle", key: "dark", label: "Dark mode", default: false },
  { kind: "choice", key: "display", label: "Headline type",
    options: ["sans", "serif"], default: "sans" },
  { kind: "choice", key: "lang", label: "Language",
    options: ["en", "ar"], default: "en" },
];

export function marketingControlsFor(
  own: MarketingControl[]): MarketingControl[] {
  return [...MARKETING_SHARED_CONTROLS, ...own];
}

export function marketingDefaults(
  controls: MarketingControl[]): MarketingTemplateSettings {
  return Object.fromEntries(controls.map((c) => [c.key, c.default]));
}

function checked(c: MarketingControl,
  v: unknown): MarketingTemplateValue {
  const bad = () => new Error(`bad value for ${c.key}`);
  switch (c.kind) {
    case "colour":
      if (typeof v !== "string" || !HEX6.test(v)) throw bad();
      return v.toLowerCase();
    case "range":
      if (typeof v !== "number" || !Number.isFinite(v)) throw bad();
      return Math.min(c.max, Math.max(c.min, v));
    case "toggle":
      if (typeof v !== "boolean") throw bad();
      return v;
    case "choice":
      if (typeof v !== "string" || !c.options.includes(v)) throw bad();
      return v;
  }
}

/** Settings from outside, checked: unknown keys and wrong types throw;
 * numbers are clamped into their range. */
export function marketingNormalise(controls: MarketingControl[],
  raw: unknown): MarketingTemplateSettings {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("settings must be an object");
  }
  const out = marketingDefaults(controls);
  const by = new Map(controls.map((c) => [c.key, c]));
  for (const [k, v] of Object.entries(raw)) {
    const c = by.get(k);
    if (!c) throw new Error(`unknown setting: ${k}`);
    out[k] = checked(c, v);
  }
  return out;
}

/** Relative luminance of #rrggbb (WCAG 2). */
export function marketingLuminance(hex: string): number {
  const ch = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function marketingContrast(a: string, b: string): number {
  const [hi, lo] = [marketingLuminance(a), marketingLuminance(b)]
    .sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Black or white ink, whichever reads better on the colour. */
export function marketingOn(hex: string): string {
  return marketingContrast(hex, "#ffffff") >= marketingContrast(hex,
    "#0b0b0b") ? "#ffffff" : "#0b0b0b";
}
