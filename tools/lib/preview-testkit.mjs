// Kit for the tests of the concept previews (LEDGER 4qf, 4qg, 4qh): a
// concept, an image prompt the code gates accept (and faulty variants),
// and the fake seams of a run (writer, image, floor judge). Nothing is
// paid and no model or network is reached.
import { standInReading } from './prompt-write.mjs';
import { toTalk } from './had-testkit.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url)
  .pathname), '..', '..');
export const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ'
  + 'AAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

export const concept = (change = {}) => ({ id: 'council-1',
  headline: 'The velvet harbour way', centralIdea: 'A calm harbour.',
  palette: ['C9A227', '10151C'], lookAndFeel: 'Calm look.',
  type: { families: 'Inter', scale: '1.25' },
  heroTreatment: 'One clear action.', motion: 'Still.',
  layout: ['Header', 'Hero', 'Products'], screenIds: [],
  pagePicture: { target: 'first screen', prompt: 'DRAFT: the first '
    + 'screen, right to left, in Arabic.' }, ...change });

/** A prompt the gates accept; `extra` is added to it. */
export const prompt = (extra = '') => 'A 16:9 desktop shot of a browser '
  + 'window: a header with the wordmark, then a hero in #10151C with '
  + 'text in #C9A227, the headline "The velvet harbour way" and a glass '
  + `3D centrepiece.${extra ? ` ${extra}` : ''}`;

/** A floor verdict as the judge returns it. */
export const verdict = (outcome, round = 1, matches = []) => ({
  kind: 'pictures', round, outcome, matches,
  falls: outcome === 'pass' ? [] : [{ criterion: 'type', ours: 3,
    floor: 5 }], reskin: [], costUsd: 0.2 });

/** The seams of a run: `prompts` the writer answers in turn (the last
 * repeats), `verdicts` the floor judge's in turn. `calls` counts them. */
export function seams({ prompts = [prompt()], verdicts = [verdict('pass')],
  png = PNG, says = 'The picture, as I read it.' } = {}) {
  const calls = { ask: 0, image: 0, floor: 0, tasks: [], refs: [],
    judged: [] };
  return { calls, d: {
    ask: async (q) => {
      if (q.review) return standInReading(q);
      const { task } = q;
      const asked = `${q.system ?? ''}${task}`;
      if (/"stands"|"confirmed"/.test(asked)) {
        return { text: toTalk(asked, 'As the faults say.', false),
          costUsd: 0, callId: 'stand-in-talk' };
      }
      calls.tasks.push(task);
      return { text: prompts[Math.min(calls.ask++, prompts.length - 1)],
        costUsd: 0.05, callId: `writer-${calls.ask}` };
    },
    image: async (a) => {
      calls.image += 1;
      calls.refs.push(a.refs.map((r) => r.label));
      return { png, costUsd: 0.07 };
    },
    floor: async (a) => {
      calls.judged.push(a);
      // as the real floors do: the judge's own reply beside its verdict
      if (says && a.out) fs.writeFileSync(`${a.out}.answers.txt`, says);
      return { ...verdicts[Math.min(calls.floor++, verdicts.length - 1)],
        round: a.round };
    } } };
}

/** The facts of a run over a temporary folder. */
export function facts(order = {}, change = {}) {
  const docs = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-'));
  const wordmark = path.join(docs, 'wordmark.png');
  fs.writeFileSync(wordmark, PNG);
  return { order, opts: {}, root: ROOT, docs, model: 'claude-sonnet-5-6',
    system: 'system', shared: 'shared', context: 'context',
    suite: undefined, m: change.m, sector: 'food', job: 'INT-test',
    tmp: fs.mkdtempSync(path.join(os.tmpdir(), 'cap-')),
    limits: { maxCostMicros: 6_000_000 }, limit: 4000, wordmark, ...change };
}
