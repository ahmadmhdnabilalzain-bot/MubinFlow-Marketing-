// The settings schema of a shader: the same control shape that
// packages/site-editor derives for the site-shaders presets, so the
// editor reads it unchanged. Colours, the shader's own slider, speed,
// scale and intensity are exported with the snippet; the pause and time
// controls only shape the preview.
import type { MarketingShaderControl, MarketingShaderDef,
  MarketingShaderSchema, MarketingShaderSettings,
  MarketingShaderValue } from "./types";
import { marketingShaderById } from "./shaders";

const HEX6 = /^#[0-9a-f]{6}$/i;

export function marketingShaderSchema(
  def: MarketingShaderDef | string): MarketingShaderSchema {
  const d = typeof def === "string" ? marketingShaderById(def) : def;
  const controls: MarketingShaderControl[] = [
    ...d.colours.map((h, i): MarketingShaderControl => ({
      kind: "colour", key: `colour${i}`, default: h, exported: true })),
    { kind: "range", key: "speed", min: 0, max: 2, step: 0.25,
      default: 1, exported: true },
    { kind: "range", key: "scale", min: 0.5, max: 2, step: 0.05,
      default: 1, exported: true },
    { kind: "range", key: "intensity", min: 0, max: 1.5, step: 0.05,
      default: 1, exported: true },
    { kind: "range", key: d.extra.key, min: d.extra.min,
      max: d.extra.max, step: d.extra.step, default: d.extra.default,
      exported: true },
    { kind: "range", key: "maxDpr", min: 1, max: 2, step: 0.25,
      default: 1.5, exported: true },
    { kind: "toggle", key: "budget", default: true, exported: true },
    { kind: "toggle", key: "paused", default: false, exported: false },
    { kind: "range", key: "time", min: 0, max: 120, step: 0.5,
      default: 0, exported: false }];
  return { id: d.id, controls };
}

export function marketingShaderDefaults(
  schema: MarketingShaderSchema): MarketingShaderSettings {
  return Object.fromEntries(schema.controls.map(
    (c) => [c.key, c.default]));
}

function checked(c: MarketingShaderControl,
  v: unknown): MarketingShaderValue {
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
  }
}

/** Settings from outside, checked against the schema: unknown keys and
 * wrong types throw; numbers are clamped into their range. */
export function marketingShaderNormalise(schema: MarketingShaderSchema,
  raw: unknown): MarketingShaderSettings {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    throw new Error("settings must be an object");
  const out = marketingShaderDefaults(schema);
  const by = new Map(schema.controls.map((c) => [c.key, c]));
  for (const [k, v] of Object.entries(raw)) {
    const c = by.get(k);
    if (!c) throw new Error(`unknown setting: ${k}`);
    out[k] = checked(c, v);
  }
  return out;
}
