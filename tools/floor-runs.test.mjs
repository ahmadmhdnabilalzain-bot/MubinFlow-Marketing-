// Several runs of the floor judge give one verdict and one talk.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgeRuns } from './lib/floor-runs.mjs';

const { register } = await import('tsx/esm/api');
register();
const c = await import('../packages/contract/src/index.ts');
const sample = JSON.parse(fs.readFileSync(
  'lab/w-floor-all/verdict-card-en-390.json', 'utf8'));

test('three runs: the median is kept and the talk is asked once',
  async () => {
    const asked = [];
    const m = { marketingVisualJudge: async (d) => {
      assert.equal(d.waits, true);
      await d.judge({ task: 't', files: [] });
      return structuredClone(sample);
    },
      marketingFloorTalkWaits: async () => true,
      marketingJudgeWords: (t) => t,
      marketingFloorTalk: async (_deps, t) => {
        asked.push(t); return { state: 'open' };
      },
      marketingFloorTalkId: (...p) => p.join(':') };
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fr-')),
      'v.json');
    let run = 0;
    const judge = async () => ({ text: `B is flatter, run ${run += 1}.` });
    const v = await judgeRuns({ m, c, deps: { talks: {}, seats: {}, judge },
      n: 3, out, shuffleFor: () => undefined,
      input: { kind: 'card', subject: 's'.repeat(200), version: 'v1',
        words: 'I set the card again.' } });
    assert.equal(asked.length, 1);
    assert.equal(asked[0].at, v.at);
    assert.equal(asked[0].words, 'B is flatter, run 3.');
    assert.equal(asked[0].made, 'I set the card again.');
    assert.ok(asked[0].id.endsWith('s'.repeat(200)), 'the id is not cut');
    assert.equal(fs.existsSync(`${out}.run3.json`), true);
  });
