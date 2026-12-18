// The free checks a film passes before any paid create, in order:
// the lock gate (CB40), the rule table (CB41), the film lint (CB43,
// warnings kept, never blocking) and the per-shot model choice
// (CB44, swaps kept). Nothing here calls a provider.
import type { ShotNeedIn, SwapRecord } from "./catalogue-switch";
import type { ShotIn } from "./film-plan";
import { chooseShotModels } from "./video-routing";
import type { FilmLintOptions } from "./lint-film-rules";
import { lintFilm } from "./lint-film";
import { lockGate } from "./lock-gate";
import type { Registry } from "./lock-registry";
import { checkRules } from "./rules-check";
import type { RulesRequest } from "./rules-types";

/** What the checks need besides the shots themselves. */
export type FilmGuard = {
  registry: Registry;
  /** The request a shot would send, for the rule table. */
  request: (s: ShotIn) => RulesRequest;
  /** What a shot needs of a model, for the choice. */
  need: (s: ShotIn) => ShotNeedIn;
  /** Prices a model for a shot; null means no rate. */
  estimate: (shot: string, model: string) => number | null;
  lint?: (s: ShotIn) => FilmLintOptions;
};

export type FilmWarning = { shot: string; rule: string; said: string };
export type FilmChecks = { warnings: FilmWarning[]; swaps: SwapRecord[];
  models: Record<string, string> };
export type ChecksOut = ({ ok: true } & FilmChecks)
  | { ok: false; message: string; shot?: string };

const stop = (message: string, shot?: string): ChecksOut =>
  ({ ok: false, message, ...(shot ? { shot } : {}) });

function rulesStep(g: FilmGuard, shots: ShotIn[]): ChecksOut | null {
  for (const s of shots) {
    const v = checkRules(g.request(s));
    if (!v.ok) return stop(`refused before spend: shot "${s.id}" breaks `
      + v.breaks.map((b) => `${b.rule} (${b.said})`).join("; "), s.id);
  }
  return null;
}

function lintStep(g: FilmGuard, shots: ShotIn[]):
{ warnings: FilmWarning[] } | ChecksOut {
  const warnings: FilmWarning[] = [];
  for (const s of shots) {
    const l = lintFilm(s.prompt, { seconds: s.seconds,
      ...(g.lint?.(s) ?? {}) });
    const first = l.refusals[0];
    if (first) return stop(`refused before spend: shot "${s.id}" `
      + `prompt: ${first.message}`, s.id);
    for (const w of l.warnings) warnings.push({ shot: s.id,
      rule: w.code, said: w.message });
  }
  return { warnings };
}

/** Runs the four checks in order; the first refusal stops the film. */
export function filmChecks(g: FilmGuard, shots: ShotIn[]): ChecksOut {
  const gate = lockGate(g.registry, shots);
  if (!gate.ok) return stop(gate.message, gate.unlocked[0]?.shot);
  const bad = rulesStep(g, shots);
  if (bad) return bad;
  const lint = lintStep(g, shots);
  if ("ok" in lint) return lint;
  const needs = shots.map((s) => g.need(s));
  const chosen = chooseShotModels(needs, (shot, m) => g.estimate(shot, m));
  if (!chosen.ok) return stop(chosen.message, chosen.shot);
  return { ok: true, warnings: lint.warnings, swaps: chosen.swaps,
    models: chosen.models };
}
