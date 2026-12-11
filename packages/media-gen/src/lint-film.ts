// Structural checks for film prompt text (CB43): warnings that predict
// the named faults in cookbook part 4. They sit beside lintPrompt, which
// this imports and does not change. Warnings only, never refusals.
import { lintPrompt, withoutSpeech } from "./prompt-lint";
import type { Issue } from "./prompt-types";
import { RULES, type FilmLintOptions } from "./lint-film-rules";

export type FilmLint = {
  refusals: Issue[]; warnings: Issue[]; faults: Issue[];
};

/** Fault warnings only. Spoken lines are kept for the line rule and
 * taken out of the others, which read the scene words. */
export function filmFaults(text: string, o: FilmLintOptions = {}):
Issue[] {
  const scene = withoutSpeech(text);
  const out: Issue[] = [];
  for (const rule of RULES) {
    const i = rule(rule.name === "shortLine" ? text : scene, o);
    if (i !== undefined) out.push(i);
  }
  return out;
}

/** The base lint and the fault warnings together. The faults are also
 * added to `warnings`, so a caller that reads one list sees all. */
export function lintFilm(text: string, o: FilmLintOptions = {}):
FilmLint {
  const base = lintPrompt(text);
  const faults = filmFaults(text, o);
  return { refusals: base.refusals,
    warnings: [...base.warnings, ...faults], faults };
}
