// The catalogue's flat event spec (one object an order can write)
// turned into the package's own spec, and the faults of a flat spec in
// words. One place, so the page adapter and the assembler's check
// read the same rules.
import { checkSpec } from "./check";
import type { EventSpec, Stage } from "./types";

export type BlockSpec = {
  kind: string; param: string; from: number; to: number; duration: number;
  axis?: "x" | "y"; smoothMs?: number; touch?: string;
  steps?: { name: string; at: number; duration: number; to: number }[];
  rules?: { name: string; minWidth: number; value: number }[];
  loopMs?: number; autoplay?: boolean;
  frames?: number; mode?: string;
};

export const BLOCK_KINDS = ["appear", "scrollInView", "whileScrolling",
  "hover", "mouseMove", "stages", "breakpoints", "scrub"] as const;
const one = (s: BlockSpec) => [{ param: s.param, from: s.from, to: s.to }];
const TOUCH = { mouseMove: ["ignore", "track"], hover: ["ignore", "tap"],
  scrub: ["ignore", "drag"] } as Record<string, string[]>;

/** Drops unset keys: the package's types refuse an explicit undefined. */
const set = <T extends object>(o: T): T => Object.fromEntries(
  Object.entries(o).filter(([, v]) => v !== undefined)) as T;

/** The package's spec for one flat block spec. */
export function specFromBlock(s: BlockSpec): EventSpec {
  return set(build(s)) as unknown as EventSpec;
}

function build(s: BlockSpec): Record<string, unknown> {
  const touch = s.touch as never;
  switch (s.kind) {
    case "mouseMove": return { kind: "mouseMove", touch,
      smoothMs: s.smoothMs, params: [{ param: s.param, axis: s.axis ?? "x",
        from: s.from, to: s.to }] };
    case "stages": return { kind: "stages", start: { [s.param]: s.from },
      loopMs: s.loopMs || undefined, autoplay: s.autoplay ?? true,
      stages: (s.steps ?? []).map((g): Stage => ({ name: g.name, at: g.at,
        duration: g.duration, params: { [s.param]: g.to } })) };
    case "breakpoints": return { kind: "breakpoints",
      base: { [s.param]: s.from }, rules: (s.rules ?? []).map((r) => ({
        name: r.name, minWidth: r.minWidth,
        params: { [s.param]: r.value } })) };
    case "scrub": return { kind: "scrub", frames: s.frames ?? 24,
      mode: s.mode as never, axis: s.axis, smoothMs: s.smoothMs,
      param: s.param, touch };
    case "hover": return { kind: "hover", params: one(s),
      duration: s.duration, touch };
    default: return { kind: s.kind, params: one(s),
      duration: s.duration };
  }
}

/** Faults of one flat spec, each a sentence the model can act on. */
export function blockFaults(s: BlockSpec): string[] {
  if (!(BLOCK_KINDS as readonly string[]).includes(s.kind))
    return [`"${s.kind}" is not an event`];
  const out = [...checkSpec(specFromBlock(s))];
  const ok = TOUCH[s.kind];
  if (ok && s.touch && !ok.includes(s.touch)) out.push(`${s.kind}: touch `
    + `is one of ${ok.join(", ")}, not "${s.touch}"`);
  if (s.kind === "stages" && !(s.steps ?? []).length)
    out.push("stages: give at least one step");
  if (s.kind === "breakpoints" && !(s.rules ?? []).length)
    out.push("breakpoints: give at least one rule");
  return out;
}
