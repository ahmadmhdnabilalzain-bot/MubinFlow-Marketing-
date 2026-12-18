// The settings schema of a cursor, in the control shape that
// packages/site-editor derives. Colours, size, speed and the cursor's
// own sliders travel with the exported code; the pause control only
// shapes the preview.
import type { MarketingCursorControl, MarketingCursorDef,
  MarketingCursorSchema, MarketingCursorSettings,
  MarketingCursorValue } from "./types";

const HEX6 = /^#[0-9a-f]{6}$/i;

export function marketingCursorSchemaFor(
  d: MarketingCursorDef): MarketingCursorSchema {
  const controls: MarketingCursorControl[] = [
    ...d.colours.map((h, i): MarketingCursorControl => ({
      kind: "colour", key: `colour${i}`, default: h, exported: true })),
    { kind: "range", key: "size", min: 0.5,
      max: d.kind === "pointer" ? 6 : 2, step: 0.05,
      default: 1, exported: true },
    { kind: "range", key: "speed", min: 0.25, max: 2, step: 0.05,
      default: 1, exported: true },
    ...d.extras.map((e): MarketingCursorControl => ({ kind: "range",
      key: e.key, min: e.min, max: e.max, step: e.step,
      default: e.default, exported: true })),
    ...(d.switches ?? []).map((e): MarketingCursorControl => ({
      kind: "toggle", key: e.key, default: e.default, exported: true })),
    ...(d.texts ?? []).map((e): MarketingCursorControl => ({
      kind: "text", key: e.key, max: e.max, default: e.default,
      exported: true })),
    { kind: "range", key: "maxDpr", min: 1, max: 2, step: 0.25,
      default: 1.5, exported: true },
    { kind: "toggle", key: "budget", default: true, exported: true },
    { kind: "toggle", key: "paused", default: false, exported: false }];
  return { id: d.id, controls };
}

export function marketingCursorDefaults(
  schema: MarketingCursorSchema): MarketingCursorSettings {
  return Object.fromEntries(schema.controls.map((c) => [c.key, c.default]));
}

function checked(c: MarketingCursorControl,
  v: unknown): MarketingCursorValue {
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
    case "text":
      if (typeof v !== "string" || v.length > c.max) throw bad();
      return v;
  }
}

/** Settings from outside, checked against the schema: unknown keys and
 * wrong types throw; numbers are clamped into their range. */
export function marketingCursorNormalise(schema: MarketingCursorSchema,
  raw: unknown): MarketingCursorSettings {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    throw new Error("settings must be an object");
  const out = marketingCursorDefaults(schema);
  const by = new Map(schema.controls.map((c) => [c.key, c]));
  for (const [k, v] of Object.entries(raw)) {
    const c = by.get(k);
    if (!c) throw new Error(`unknown setting: ${k}`);
    out[k] = checked(c, v);
  }
  return out;
}
