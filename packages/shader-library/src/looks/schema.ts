// The settings of a look, in the control shape the site editor reads
// (colour, range, toggle) plus `choice` for the on/off and mode picks.
// Keys come from the technique's own labels in camelCase.
import type { MarketingLookRow, MarketingTechnique }
  from "./types";

export type MarketingLookControl =
  | { kind: "colour"; key: string; label: string; group: string;
      default: string }
  | { kind: "range"; key: string; label: string; group: string;
      min: number; max: number; step: number; default: number;
      role: "param" | "stops" | "grain" | "speed"; slot: number }
  | { kind: "choice"; key: string; label: string; group: string;
      options: string[]; default: string };
export type MarketingLookValue = string | number;
export type MarketingLookSettings = Record<string, MarketingLookValue>;
export type MarketingLookSchema = { id: string;
  controls: MarketingLookControl[] };

const HEX6 = /^#[0-9a-f]{6}$/i;
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Lobe density" -> "lobeDensity". */
export const marketingLookKey = (label: string): string =>
  label.toLowerCase().replace(/[^a-z0-9]+(.)?/g,
    (_, c: string | undefined) => (c ?? "").toUpperCase());

export function marketingLookSchema(row: MarketingLookRow,
  t: MarketingTechnique): MarketingLookSchema {
  const c: MarketingLookControl[] = [];
  row.colours.forEach((h, i) => c.push({ kind: "colour",
    key: `colour${i}`, label: sentence(t.colourLabels[i] ?? `Colour ${i + 1}`),
    group: "Colours", default: h }));
  const rng = (role: "stops" | "grain" | "speed",
    v: [number, number, number, number], label: string,
    group: string) => c.push({ kind: "range", key: role, label, group,
    min: v[0], max: v[1], step: v[2], default: v[3], role, slot: -1 });
  if (row.stops) rng("stops", row.stops, "Palette stops", "Colours");
  for (const r of row.ranges) {
    const label = t.labels[r.slot] ?? `Slider ${r.slot + 1}`;
    c.push({ kind: "range", key: marketingLookKey(label), label,
      group: t.motionSlots?.includes(r.slot) ? "Motion" : "Look",
      min: r.min, max: r.max, step: r.step, default: r.def,
      role: "param", slot: r.slot });
  }
  if (row.grain) rng("grain", row.grain, "Grain amount", "Look");
  rng("speed", row.speed, t.speedLabel ?? "Animation speed", "Motion");
  for (const k of row.choices) c.push({ kind: "choice", key: k.key,
    label: sentence(k.key.replace(/([A-Z])/g, " $1").toLowerCase()),
    group: "Look", options: k.options, default: k.def });
  return { id: row.id, controls: c };
}

export const marketingLookDefaults = (s: MarketingLookSchema):
  MarketingLookSettings => Object.fromEntries(
  s.controls.map((c) => [c.key, c.default]));

/** Settings from outside, checked: unknown keys and wrong types throw,
 * numbers are clamped into their range, a choice must be listed. */
export function marketingLookNormalise(s: MarketingLookSchema,
  raw: unknown): MarketingLookSettings {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    throw new Error("settings must be an object");
  const out = marketingLookDefaults(s);
  const by = new Map(s.controls.map((c) => [c.key, c]));
  for (const [k, v] of Object.entries(raw)) {
    const c = by.get(k);
    if (!c) throw new Error(`unknown setting: ${k}`);
    const bad = () => new Error(`bad value for ${k}`);
    if (c.kind === "colour") {
      if (typeof v !== "string" || !HEX6.test(v)) throw bad();
      out[k] = v.toLowerCase();
    } else if (c.kind === "range") {
      if (typeof v !== "number" || !Number.isFinite(v)) throw bad();
      out[k] = Math.min(c.max, Math.max(c.min, v));
    } else {
      if (typeof v !== "string" || !c.options.includes(v)) throw bad();
      out[k] = v;
    }
  }
  return out;
}
