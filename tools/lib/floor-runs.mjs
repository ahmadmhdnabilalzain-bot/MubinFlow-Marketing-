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
  // one piece judged n times is one verdict of its talk, not n rounds
  const { talks, seats, ...one } = deps;
  // the runs carry no talk, so it is read here: a waiting one has each
  // run ask the judge for its words
  const id = m.marketingFloorTalkId('visual', input.kind, input.subject);
  let words;
  const each = n === 1 ? deps : { ...one,
    waits: await m.marketingFloorTalkWaits({ talks }, id),
    judge: async (x) => {
      const r = await deps.judge(x);
      words = m.marketingJudgeWords(r.text) ?? words;
      return r;
    } };
  for (let i = 0; i < n; i++) {
    const r = await m.marketingVisualJudge(
      { ...each, shuffle: shuffleFor(i) }, input);
    if (n > 1) fs.writeFileSync(`${out}.run${i + 1}.json`,
      JSON.stringify(r, null, 2) + '\n');
    runs.push(r);
  }
  if (n === 1) return runs[0];
  const { talk: _first, ...v } = medianVerdict(runs, c);
  const gate = c.marketingCdGateProblems({ kind: input.kind, at: v.at,
    cd: input.cd });
  const verdict = gate.length > 0 ? { ...v, outcome: 'fail' } : v;
  const talk = await m.marketingFloorTalk({ talks, seats }, {
    id, words, made: input.words,
    maker: input.maker ?? (input.kind === 'page' ? 'web-developer'
      : 'graphic-designer'), version: input.version, at: verdict.at,
    open: verdict.outcome === 'pass' ? null : [...verdict.falls.map((f) =>
      `${f.criterion} ${f.ours} under ${f.floor}`),
    ...verdict.aspectFalls.map((f) => `${f.aspect} falls short`)].join('; ')
      || undefined });
  return talk ? { ...verdict, talk } : verdict;
}
