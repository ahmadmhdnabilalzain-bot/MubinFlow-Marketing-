// Words the writer gave on a preview ruling stay written: a run that dies
// before the director reads them reads them next time, and asks the
// writer for no others. A silent director costs no try (preview-talk).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { previewTalk } from './lib/preview-talk.mjs';

const ORDER = 'Show the cup on its own.';

/** `plan(n)`: the director's n-th reading of the writer's words. */
async function road(t, plan) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-mend-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"INT-x"}');
  const file = path.join(dir, 'talks.json');
  const seen = { written: 0, read: [] };
  // the talks as the dead run left them
  let dead;
  const ask = async (q) => {
    const all = `${q.system}${q.task}`;
    if (/"confirmed"/.test(all)) return { text: had('I have it.') };
    if (/"stands"/.test(all)) return { text: ruled(ORDER, false) };
    if (/"settled"/.test(q.task)) {
      const words = /A cup alone, take (\d+)/.exec(q.task)?.[1];
      const got = plan(seen.read.push(words));
      if (got === 'killed') {
        dead = fs.readFileSync(file);
        throw new Error('the run was killed');
      }
      if (got === 'mute') return { text: '' };
      return { text: JSON.stringify({ settled: got === 'yes',
        words: got === 'yes' ? 'That is it.' : 'Not yet.' }) };
    }
    if (!q.task.includes(ORDER)) return { text: 'I hold to it.' };
    return { text: `A cup alone, take ${seen.written += 1}.` };
  };
  const run = async () => {
    const talk = previewTalk({ dir, job: 'INT-x', concept: 'a', ask,
      orderFile: path.join(dir, 'order.json'), root: dir });
    await talk.holds();
    for (let round = 1; round <= 4; round += 1) {
      await talk.heard({ bytes: Buffer.from(`p${round}`), round,
        passed: false, plain: ['cut off'], judged: 'The hand is cut off.',
        prompt: 'A hand holding a cup.' });
    }
    await talk.giveUp();
    await talk.unended();
  };
  const runs = async (n) => {
    for (let i = 0; i < n; i += 1) {
      await run().catch((e) => {
        if (!/killed|no words|no verdict|held|neither/i.test(e.message)) {
          throw e;
        }
      });
      if (dead) { fs.writeFileSync(file, dead); dead = undefined; }
      t.mock.timers.tick(5 * 3600_000);
    }
  };
  const talk = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  return { seen, runs, talk: () => (talk().talks ?? talk())[0] };
}

test('killed before the read: the words are read, not asked again',
  async (t) => {
    const w = await road(t, (n) => (n === 1 ? 'killed' : 'yes'));
    await w.runs(4);
    assert.equal(w.seen.written, 1, 'the words are written once');
    assert.deepEqual(w.seen.read, ['1', '1']);
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
  });

test('silent, then no, then yes: one more take, and the talk ends',
  async (t) => {
    const w = await road(t, (n) => ['mute', 'no', 'yes'][n - 1] ?? 'yes');
    await w.runs(6);
    assert.deepEqual(w.seen.read, ['1', '1', '2']);
    assert.equal(w.seen.written, 2, 'the silence cost no take');
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
  });
