// The nine effects as one family: register them, read their costs and
// the controls a panel needs. Registering twice is harmless.
import { ensureBuiltins, getEffect, registerEffect,
  type ParamDef } from "@payroll/marketing-layer-stack";
import { BLURS } from "./blurs";
import { MOTION } from "./motion";
import { GLOWS } from "./glows";
import { CHROMATIC } from "./chromatic";
import type { Cost, Spec } from "./common";

export const SPECS: readonly Spec[] = [...BLURS, ...MOTION, ...GLOWS,
  CHROMATIC];
export const EFFECT_IDS: readonly string[] = SPECS.map((s) => s.effect.id);

/** Adds the family to the layer stack; returns the ids. */
export function registerBlurLens(): readonly string[] {
  ensureBuiltins();
  for (const s of SPECS)
    if (!getEffect(s.effect.id)) registerEffect(s.effect);
  return EFFECT_IDS;
}

export function costOf(id: string): Cost | undefined {
  return SPECS.find((s) => s.effect.id === id)?.cost;
}

export type Control = { key: string; label: string;
  kind: ParamDef["kind"]; min?: number; max?: number;
  default: number | string | readonly number[] };

const words = (k: string) => k.replace(/([A-Z])/g, " $1")
  .replace(/^./, (c) => c.toUpperCase());

/** The controls of one effect, ready for sliders and pickers. */
export function controlsOf(id: string): Control[] {
  const s = SPECS.find((x) => x.effect.id === id);
  if (!s) return [];
  return s.effect.params.map((p) => p.kind === "float"
    ? { key: p.key, label: words(p.key), kind: p.kind, min: p.min,
      max: p.max, default: p.default }
    : { key: p.key, label: words(p.key), kind: p.kind,
      default: p.default });
}
