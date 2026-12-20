// The settings of a solid, in the same control shape the shader
// library uses (choice, colour, range, toggle), checked on the way in:
// unknown keys and wrong types throw, numbers are clamped.
import { MATERIAL_IDS, SHAPE_IDS, type SolidControl, type SolidSettings,
  type SolidValue } from "./types";

const HEX6 = /^#[0-9a-f]{6}$/i;
const PALETTE = ["#10151c", "#2b3fff", "#7d8cff", "#f7c948", "#f4f6f8"];
const range = (key: string, min: number, max: number, step: number,
  d: number): SolidControl => ({ kind: "range", key, min, max, step,
  default: d });

export const SOLID_CONTROLS: readonly SolidControl[] = [
  { kind: "choice", key: "shape", options: SHAPE_IDS, default: "sphere" },
  { kind: "choice", key: "material", options: MATERIAL_IDS,
    default: "clay" },
  ...PALETTE.map((h, i): SolidControl => ({ kind: "colour",
    key: `colour${i}`, default: h })),
  range("size", 0.5, 1.5, 0.05, 1),
  range("spin", 0, 2, 0.05, 0.4),
  range("tilt", -1.6, 1.6, 0.05, 0.3),
  range("twist", -3, 3, 0.1, 0),
  range("bend", -1.5, 1.5, 0.05, 0),
  range("taper", -0.8, 0.8, 0.05, 0),
  range("light", -3.14, 3.14, 0.05, 0.6),
  range("ior", 1.1, 2, 0.05, 1.45),
  range("dispersion", 0, 0.1, 0.005, 0.03),
  range("steps", 16, 96, 1, 48),
  range("maxDpr", 1, 2, 0.25, 1.5),
  { kind: "toggle", key: "transparent", default: false },
];

export function solidDefaults(): SolidSettings {
  return Object.fromEntries(SOLID_CONTROLS.map((c) => [c.key,
    c.default]));
}

function checked(c: SolidControl, v: unknown): SolidValue {
  const bad = () => new Error(`bad value for ${c.key}`);
  switch (c.kind) {
    case "choice":
      if (typeof v !== "string" || !c.options.includes(v)) throw bad();
      return v;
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

/** Settings from outside, over the defaults. */
export function solidNormalise(raw: unknown = {}): SolidSettings {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    throw new Error("settings must be an object");
  const out = solidDefaults();
  const known = new Map(SOLID_CONTROLS.map((c) => [c.key, c]));
  for (const [k, v] of Object.entries(raw)) {
    const c = known.get(k);
    if (!c) throw new Error(`unknown setting ${k}`);
    out[k] = checked(c, v);
  }
  return out;
}
