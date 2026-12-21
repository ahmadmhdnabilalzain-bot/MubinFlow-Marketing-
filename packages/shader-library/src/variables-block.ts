// The scene-variables block's flat props turned into the package's own
// definitions and variants, and their faults in words. The page adapter
// and the assembler's check both read this, so they cannot disagree.
import type { SceneVariableDef, SceneVariants } from "./variables";

export type BlockVariable = { name: string; kind: string; min: number;
  max: number; default: number; colour?: string };
export type BlockVariant = { name: string;
  set: { variable: string; value: string }[] };
export type BlockMap = { variable: string; setting: string };
export const SETTINGS = ["speed", "scale", "intensity", "colour0",
  "colour1", "colour2", "colour3", "colour4"] as const;
const HEX = /^#[0-9a-f]{6}$/i;

export function defsFromBlock(vs: BlockVariable[]): SceneVariableDef[] {
  return vs.map((v): SceneVariableDef => v.kind === "boolean"
    ? { name: v.name, kind: "boolean", default: v.default !== 0 }
    : v.kind === "colour"
      ? { name: v.name, kind: "colour", default: v.colour ?? "#ffffff" }
      : { name: v.name, kind: "number", min: v.min, max: v.max,
        default: v.default });
}

/** A variant's text value read as the variable's own type. */
export function typed(d: SceneVariableDef | undefined, text: string):
  string | number | boolean {
  if (d?.kind === "boolean") return text === "true" || text === "1";
  if (d?.kind === "colour") return text;
  return Number(text);
}

export function variantsFromBlock(vs: BlockVariable[],
  variants: BlockVariant[]): SceneVariants {
  const by = new Map(defsFromBlock(vs).map((d) => [d.name, d]));
  return Object.fromEntries(variants.map((v) => [v.name,
    Object.fromEntries(v.set.map((s) =>
      [s.variable, typed(by.get(s.variable), s.value)]))]));
}

function variantFaults(vs: BlockVariable[], variants: BlockVariant[],
  start: string): string[] {
  const by = new Map(defsFromBlock(vs).map((d) => [d.name, d]));
  const out: string[] = [];
  const names = variants.map((v) => v.name);
  if (new Set(names).size !== names.length)
    out.push("two variants share a name");
  if (start && !names.includes(start))
    out.push(`the starting variant "${start}" is not defined`);
  for (const v of variants) for (const s of v.set) {
    const d = by.get(s.variable);
    if (!d) out.push(`variant "${v.name}" sets "${s.variable}", which is `
      + "not a variable");
    else if (d.kind === "colour" && !HEX.test(s.value))
      out.push(`variant "${v.name}": "${s.variable}" needs a colour like `
        + "#aa8855");
    else if (d.kind === "number" && !Number.isFinite(Number(s.value)))
      out.push(`variant "${v.name}": "${s.variable}" needs a number`);
  }
  return out;
}

/** Faults of the colour, variant, map and source parts of the props. */
export function bindFaults(p: { variables: BlockVariable[];
  variants?: BlockVariant[]; variant?: string; drives?: string;
  map?: BlockMap[]; source?: string; sourceVariable?: string }): string[] {
  const out = [...variantFaults(p.variables, p.variants ?? [],
    p.variant ?? "")];
  const kinds = new Map(p.variables.map((v) => [v.name, v.kind]));
  for (const v of p.variables)
    if (v.kind === "colour" && !HEX.test(v.colour ?? ""))
      out.push(`"${v.name}" is a colour and needs a colour like #aa8855`);
  for (const m of p.map ?? []) {
    const k = kinds.get(m.variable);
    if (!k) out.push(`map: "${m.variable}" is not a variable`);
    else if ((k === "colour") !== m.setting.startsWith("colour"))
      out.push(`map: "${m.variable}" (${k}) cannot drive ${m.setting}`);
    else if (k === "boolean") out.push(`map: "${m.variable}" is a switch; `
      + "a shader takes numbers and colours");
  }
  if ((p.map ?? []).length && !p.drives)
    out.push("map: name the shader block to drive in \"drives\"");
  if (p.drives && !/^shader-[a-z-]+$/.test(p.drives))
    out.push(`drives: "${p.drives}" is not a shader block (shader-aurora, `
      + "shader-sky, ...)");
  if (p.drives && !(p.map ?? []).length)
    out.push("drives: list at least one variable in \"map\"");
  if (p.source && p.source !== "none") {
    if (kinds.get(p.sourceVariable ?? "") !== "number")
      out.push(`source ${p.source}: "sourceVariable" must name a number `
        + "variable");
  } else if (p.sourceVariable) out.push('"sourceVariable" needs a source '
    + "of clock or audio");
  return out;
}
