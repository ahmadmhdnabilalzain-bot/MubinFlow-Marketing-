// The editor's controls, with the same kind of ranges the reference
// editors give (min, max, step), and the check that a settings object
// from outside fits them: ranges clamp, anything else wrong throws.
import type { MarketingFrame, MarketingMood } from "./types";

export type MarketingControl =
  | { key: string; label: string; group: string; type: "range";
    min: number; max: number; step: number; default: number }
  | { key: string; label: string; group: string; type: "colour";
    default: string }
  | { key: string; label: string; group: string; type: "toggle";
    default: boolean }
  | { key: string; label: string; group: string; type: "choice";
    options: readonly string[]; default: string };

const R = (key: string, label: string, group: string, min: number,
  max: number, step: number, d: number): MarketingControl => (
  { key, label, group, type: "range", min, max, step, default: d });

export const MARKETING_FRAMES: readonly MarketingFrame[] = ["fill",
  "9:16", "4:5", "1:1", "16:9"];
export const MARKETING_MOODS: readonly MarketingMood[] = ["studio",
  "daylight", "night", "stage"];

export const MARKETING_CONTROLS: readonly MarketingControl[] = [
  R("tilt", "Tilt", "Object", -90, 90, 1, -13),
  R("turn", "Turn", "Object", -180, 180, 1, 31),
  R("lean", "Lean", "Object", -90, 90, 1, 4),
  R("x", "Position X", "Object", -1, 1, 0.01, 0),
  R("y", "Position Y", "Object", -1, 1, 0.01, 0),
  R("zoom", "Zoom", "Camera", 0.4, 2.5, 0.01, 1),
  R("perspective", "Perspective", "Camera", 8, 60, 1, 24),
  R("lensBlur", "Lens blur", "Camera", 0, 100, 1, 0),
  R("lightAngle", "Light angle", "Light", -180, 180, 1, -35),
  R("lightPower", "Light power", "Light", 0, 2, 0.01, 1),
  R("lightSoftness", "Softness", "Light", 0, 1, 0.01, 0.6),
  { key: "mood", label: "Mood", group: "Light", type: "choice",
    options: MARKETING_MOODS, default: "studio" },
  { key: "backdrop", label: "Backdrop", group: "Scene", type: "colour",
    default: "#e9e6df" },
  { key: "backdrop2", label: "Backdrop edge", group: "Scene",
    type: "colour", default: "#cfcbc2" },
  { key: "transparent", label: "Transparent background", group: "Scene",
    type: "toggle", default: false },
  { key: "shadow", label: "Shadow", group: "Scene", type: "toggle",
    default: true },
  { key: "frame", label: "Frame", group: "Export", type: "choice",
    options: MARKETING_FRAMES, default: "4:5" },
  R("scale", "Size", "Export", 1, 2, 1, 1),
];

export type MarketingSettings = Record<string, number | string | boolean>;

export function marketingDefaults(): MarketingSettings {
  return Object.fromEntries(MARKETING_CONTROLS.map(
    (c) => [c.key, c.default]));
}

const HEX = /^#[0-9a-f]{6}$/i;

function one(c: MarketingControl, v: unknown): number | string | boolean {
  if (c.type === "range") {
    if (typeof v !== "number" || !Number.isFinite(v)) {
      throw new Error(`mockup-studio: ${c.key} must be a number`);
    }
    const s = Math.round((v - c.min) / c.step) * c.step + c.min;
    return Math.min(c.max, Math.max(c.min, Number(s.toFixed(4))));
  }
  if (c.type === "toggle") {
    if (typeof v !== "boolean") {
      throw new Error(`mockup-studio: ${c.key} must be true or false`);
    }
    return v;
  }
  if (c.type === "colour") {
    if (typeof v !== "string" || !HEX.test(v)) {
      throw new Error(`mockup-studio: ${c.key} must be a #rrggbb colour`);
    }
    return v.toLowerCase();
  }
  if (typeof v !== "string" || !c.options.includes(v)) {
    throw new Error(`mockup-studio: ${c.key} must be one of `
      + c.options.join(", "));
  }
  return v;
}

/** Settings from outside, checked against the controls and filled in
 * with the defaults for whatever is not given. */
export function marketingNormalise(raw: Record<string, unknown> = {}):
  MarketingSettings {
  const out = marketingDefaults();
  const keys = new Set(MARKETING_CONTROLS.map((c) => c.key));
  for (const k of Object.keys(raw)) {
    if (!keys.has(k)) throw new Error(`mockup-studio: no control ${k}`);
  }
  for (const c of MARKETING_CONTROLS) {
    if (c.key in raw) out[c.key] = one(c, raw[c.key]);
  }
  return out;
}

/** Width over height of a frame; `fill` follows the editor's own. */
export function marketingFrameAspect(f: MarketingFrame,
  editor = 4 / 5): number {
  if (f === "fill") return editor;
  const [w, h] = f.split(":").map(Number) as [number, number];
  return w / h;
}

/** Pixels of an export: the long edge is 1350 at 1x and 2700 at 2x,
 * never past the 4096 an image may be. */
export function marketingExportSize(frame: MarketingFrame, scale: number,
  editor = 4 / 5): { width: number; height: number } {
  const a = marketingFrameAspect(frame, editor);
  const long = Math.min(4096, 1350 * scale);
  return a >= 1 ? { width: long, height: Math.round(long / a) }
    : { width: Math.round(long * a), height: long };
}
