// The floor judge run n times, then the median (w-ui-floor). The
// creative director's rubric (cd) is asked once, before the runs, and
// is the same in each; the median keeps it and its gate on the outcome.
import fs from 'node:fs';
import { medianVerdict } from './floor-median.mjs';

/** One verdict from n runs of marketingVisualJudge. `deps` is the
 * judge's dependencies, `input` its input, `shuffleFor(i)` the
 * shuffler of run i, `c` the contract, `out` the verdict path. */
export async function judgeRuns({ m, c, deps, input, shuffleFor, n, out }) {
  const runs = [];
  for (let i = 0; i < n; i++) {
    const r = await m.marketingVisualJudge(
      { ...deps, shuffle: shuffleFor(i) }, input);
    if (n > 1) fs.writeFileSync(`${out}.run${i + 1}.json`,
      JSON.stringify(r, null, 2) + '\n');
    runs.push(r);
  }
  if (n === 1) return runs[0];
  const v = medianVerdict(runs, c);
  const gate = c.marketingCdGateProblems({ kind: input.kind, at: v.at,
    cd: input.cd });
  return gate.length > 0 ? { ...v, outcome: 'fail' } : v;
}
