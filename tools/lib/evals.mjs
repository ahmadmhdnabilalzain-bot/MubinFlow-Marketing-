// Check `evals`: scenarios and rubric (role) or questions (shared).
import { problem, isBlank, tooLong } from './util.mjs';

const MAX_EVAL_LINES = 300;
const MIN_SCENARIOS = 8;

function countMatching(files, re) {
  return files.reduce(
    (sum, f) => sum + f.lines.filter((l) => re.test(l)).length, 0);
}

function roleEvals(ctx) {
  const dir = `evals/${ctx.id}`;
  const files = ctx.evals.files;
  const scen = files.filter((f) => /^scenarios[^/]*\.md$/.test(f.rel));
  const out = [];
  if (scen.length === 0) {
    out.push(problem('evals', `${dir}/`, null, 'no scenarios*.md file'));
  } else {
    const n = countMatching(scen, /^## Scenario/);
    if (n < MIN_SCENARIOS) {
      out.push(problem('evals', ctx.showEval(scen[0].rel), null,
        `${n} scenarios; need at least ${MIN_SCENARIOS}`));
    }
  }
  const rubric = files.find((f) => f.rel === 'rubric.md');
  if (!rubric || isBlank(rubric.lines)) {
    out.push(problem('evals', `${dir}/rubric.md`, null,
      'rubric.md is missing or empty'));
  }
  return out;
}

function sharedEvals(ctx) {
  const shown = `evals/${ctx.id}/questions.md`;
  const file = ctx.evals.files.find((f) => f.rel === 'questions.md');
  if (!file) return [problem('evals', shown, null, 'file is missing')];
  const n = countMatching([file], /^### Q/);
  const min = ctx.cfg.minQuestions;
  if (n >= min) return [];
  return [problem('evals', shown, null, `${n} questions; need ${min}`)];
}

export function checkEvals(ctx) {
  const out = ctx.cfg.kind === 'role' ? roleEvals(ctx) : sharedEvals(ctx);
  for (const f of ctx.evals.files) {
    out.push(...tooLong('evals', ctx.showEval(f.rel), f.lines,
      MAX_EVAL_LINES));
  }
  return out;
}
