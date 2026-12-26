// A picture-judge talk of a concept preview that the manager ruled and a
// seat did not confirm: the concept is held, its row tells the Account
// Manager, and the release opens it. Stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import 'tsx';
import { run } from './lib/concept-flow-kit.mjs';
import { filed } from './lib/preview-flowkit.mjs';
import { read } from './lib/make-testkit.mjs';
import { PNG, verdict } from './lib/preview-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { judgeSeats } from './lib/talk-shelf.mjs';

const yes = async (_, task) => (/"takes"/.test(task)
  ? '{"takes":true,"words":"Cutting."}'
  : '{"confirmed":true,"words":"I have it."}');

/** The seats' door: the manager rules, nobody confirms. */
function seat(q) {
  const t = `${q.system}${q.task}`;
  if (/"confirmed"/.test(t)) return { text: '', costUsd: 0 };
  if (/"stands"/.test(t)) {
    return { text: '{"stands":false,"words":"Show the cup alone."}',
      costUsd: 0 };
  }
  return { text: 'A cup alone on a table.', costUsd: 0 };
}

test('a ruled, unconfirmed picture talk holds the concept with a row',
  async () => {
    const f = await filed('picture-held');
    const bought = [];
    const floorGate = async (a) => {
      fs.writeFileSync(`${a.out}.answers.txt`, 'The picture, as read.');
      const v = { ...verdict('pass', a.round), jobNumber: a.job };
      if (a.subject !== f.ids[0]) return v;
      bought.push(a.round);
      return { ...v, outcome: 'back' };
    };
    let n = 0;
    let images = 0;
    const make = () => run('make', f.w.file, 'concept-preview', { ...f.w.o,
      model: 'claude-sonnet-5-5', 'screens-dir': f.shots }, {
      ask: async (q) => {
        if (q.review) {
          return (await import('./lib/prompt-write.mjs')).standInReading(q);
        }
        const hex = /Palette hex values to name: (.*)/.exec(q.task)?.[1];
        return { text: `A 16:9 desktop shot ${n += 1}, header and hero, `
          + `with a language switch EN / AR and a hero in ${hex}.`,
        costUsd: 0, callId: `writer-${n}` };
      },
      talkAsk: async (q) => seat(q),
      image: async () => {
        images += 1;
        return { png: PNG, costUsd: 0 };
      },
      floorGate, wordmark: f.wordmark });
    await make();
    const [first_, asked] = [images, bought.length];
    const job = f.w.o['job-number'];
    const rows = openRows(f.w.file, job)
      .filter((r) => r.matter.includes(`preview-${f.ids[0]}`));
    assert.equal(rows.length, 1, JSON.stringify(openRows(f.w.file, job)));
    const rec = read(f.w.file).records.findLast((r) => r.artifact
      === 'concept-preview');
    const [first] = read(rec.files[0]).body.previews;
    assert.equal(first.outcome, 'held');
    assert.match(first.reasons.join(' '), /is held/);
    // run again twice while it is held: the other concepts are made, the
    // held one buys no picture and no judging
    const others = f.ids.length - 1;
    for (let again = 1; again <= 2; again += 1) {
      const out = await make();
      assert.equal(images, first_ + others * again, out.out);
      assert.equal(bought.length, asked, 'no further judging');
      assert.equal(openRows(f.w.file, job)
        .filter((r) => r.matter === rows[0].matter).length, 1);
    }
    await releaseRow(f.w.file, job, { matter: rows[0].matter,
      words: 'Read it again.', by: 'account-manager' },
    judgeSeats({ job, ask: yes }));
    assert.deepEqual(openRows(f.w.file, job)
      .filter((r) => r.matter === rows[0].matter), []);
  });
