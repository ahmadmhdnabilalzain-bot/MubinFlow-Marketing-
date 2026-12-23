// Breakpoints: the width of the viewport picks which rules apply.
// Mobile first: every rule whose minWidth fits is applied in order of
// minWidth, so a wider rule overrides a narrower one.
import type { SceneTarget } from "./ease";
import type { Binding, BreakpointsSpec, Env } from "./types";

export interface Breakpoints extends Binding {
  resize(width: number): void;
  /** Name of the widest rule that applies; null for the base only. */
  readonly active: string | null;
}

export function createBreakpoints(target: SceneTarget,
  spec: BreakpointsSpec, env: Env): Breakpoints {
  const rules = [...spec.rules].sort((a, b) => a.minWidth - b.minWidth);
  let key = "", active: string | null = null;
  function resize(width: number): void {
    const on = rules.filter(r => width >= r.minWidth);
    const k = on.map(r => r.name).join("|");
    const next = k === "" ? "-" : k;
    if (next === key) return;
    key = next;
    active = on.length ? on[on.length - 1]!.name : null;
    const merged: Record<string, number> = { ...spec.base };
    for (const r of on) Object.assign(merged, r.params);
    for (const [name, v] of Object.entries(merged)) {
      target.setParam(name, v);
    }
  }
  resize(env.width);
  return {
    get active() { return active; },
    resize,
    tick: () => false,
    refresh() { resize(env.width); },
  };
}
