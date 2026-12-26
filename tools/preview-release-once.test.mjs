// `make concept-preview` over passes: a passed concept is not bought or
// judged again unless what it was made from changed; a release gives one
// more paid picture and no other; a floor talk a stopped run left with no
// row gets it. Stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import 'tsx';
import { run } from './lib/concept-flow-kit.mjs';
import { filed } from './lib/preview-flowkit.mjs';
import { PNG, verdict } from './lib/preview-testkit.mjs';
import { standInReading } from './lib/prompt-write.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';

const { marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/talk-verdict.ts');

/** The command over a filed order; `gate(a)` is the first concept's
 * verdict, the others pass. `n` counts what the other concepts and the
 * first one bought and had judged. */
async function preview(name, gate) {
  const f = await filed(name);
  const n = { images: [], judged: [], asked: [] };
  let writer = 0;
  let subject;
  const floorGate = async (a) => {
    n.judged.push(a.subject);
    fs.writeFileSync(`${a.out}.answers.txt`, 'The picture, as read.');
    const v = { ...verdict('pass', a.round), jobNumber: a.job };
    return a.subject === f.ids[0] ? gate(a, v) : v;
  };
  const make = () => run('make', f.w.file, 'concept-preview', { ...f.w.o,
    model: 'claude-sonnet-5-5', 'screens-dir': f.shots }, {
    ask: async (q) => {
      if (q.review) return standInReading(q);
      n.asked.push(q.task);
      const hex = /Palette hex values to name: (.*)/.exec(q.task)?.[1];
      subject = hex;
      return { text: hex ? `A 16:9 desktop shot ${writer += 1}, header and `
        + `hero, with a language switch EN / AR and a hero in ${hex}.`
        : '{"stands":false,"words":"Cut."}', costUsd: 0,
      callId: `writer-${writer}` };
    },
    talkAsk: async (q) => {
      const t = `${q.system}${q.task}`;
      if (/"confirmed"/.test(t)) {
        return { text: n.silent ? '' : '{"confirmed":true,"words":"Yes."}',
          costUsd: 0 };
      }
      return { text: /"stands"/.test(t)
        ? '{"stands":false,"words":"Show the cup alone."}'
        : /"settled"/.test(t) ? '{"settled":false,"words":"Not yet."}'
          : 'A cup alone on a table.', costUsd: 0 };
    },
    image: async () => {
      n.images.push(subject);
      return { png: PNG, costUsd: 0 };
    },
    floorGate, wordmark: f.wordmark });
  const job = f.w.o['job-number'];
  const rows = () => openRows(f.w.file, job)
    .filter((r) => r.matter.includes(f.ids[0]));
  return { f, n, make, job, rows };
}

test('passed concepts are kept; a changed order is judged again',
  async () => {
    const p = await preview('once-passed', (_, v) => v);
    await p.make();
    const [images, judged] = [p.n.images.length, p.n.judged.length];
    assert.deepEqual([images, judged], [p.f.ids.length, p.f.ids.length]);
    await p.make();
    await p.make();
    assert.deepEqual([p.n.images.length, p.n.judged.length],
      [images, judged]);
    const order = JSON.parse(fs.readFileSync(p.f.w.file, 'utf8'));
    fs.writeFileSync(p.f.w.file, JSON.stringify({ ...order,
      judgeBy: 'owner' }));
    await p.make();
    assert.equal(p.n.judged.length, judged, 'the owner judges now');
  });

test('a release gives one more paid picture and no other', async () => {
  const p = await preview('once-released', (_, v) => ({ ...v,
    outcome: 'back' }));
  p.n.silent = true;
  await p.make();
  const first = () => p.n.judged.filter((s) => s === p.f.ids[0]).length;
  assert.equal(p.rows().length, 1, JSON.stringify(p.rows()));
  p.n.silent = false;
  const before = [p.n.images.length, first()];
  await releaseRow(p.f.w.file, p.job, { matter: p.rows()[0].matter,
    words: 'Read it again.', by: 'account-manager' },
  judgeSeats({ job: p.job, ask: async (_, task) => (/"takes"/.test(task)
    ? '{"takes":true,"words":"Cutting."}'
    : '{"confirmed":true,"words":"I have it."}') }));
  for (let pass = 0; pass < 3; pass += 1) await p.make();
  assert.ok(p.n.images.length - before[0] <= 1, 'at most one more bought');
  assert.ok(first() - before[1] <= 1, 'at most one more judged');
  const after = [p.n.images.length, first()];
  await p.make();
  assert.deepEqual([p.n.images.length, first()], after);
  assert.equal(p.rows().length, 1, JSON.stringify(p.rows()));
});

test('the releaser\'s words on a spent row reach the writer', async () => {
  const p = await preview('once-words', (_, v) => ({ ...v,
    outcome: 'back' }));
  await p.make();
  const [row] = p.rows();
  assert.ok(row.makes, JSON.stringify(p.rows()));
  const asked = p.n.asked.length;
  await releaseRow(p.f.w.file, p.job, { matter: row.matter,
    words: 'Show the cup from above.', by: 'account-manager' },
  judgeSeats({ job: p.job, ask: async () => '' }));
  await p.make();
  assert.ok(p.n.asked.slice(asked).some((t) => t
    .includes('Show the cup from above.')), 'the writer is told');
});

test('a floor talk whose row was never filed gets it on the next run',
  async () => {
    let died = true;
    const p = await preview('once-died', async (a, v) => {
      const seats = judgeSeats({ job: a.job, ask: async (_, task) =>
        (/"confirmed"|"takes"/.test(task) ? ''
          : '{"stands":false,"words":"Cut."}') });
      for (let n = 1; n <= 4; n += 1) {
        await marketingTalkJudged(talkShelf(path.dirname(a.out)), {
          id: `floor:${a.subject}`, client: 'mubinflow-floor',
          channel: 'floor-judge', opener: 'creative-director',
          answerer: 'web-developer', at: `2026-01-0${n}T00:00:00Z`,
          open: 'Still.', words: 'Still.',
          ...(n > 1 ? { mended: 'm' } : {}) }, seats);
      }
      // the run dies with the talk filed and nothing else
      if (died) throw new Error('the process stopped here');
      return v;
    });
    await p.make();
    died = false;
    await p.make();
    await p.make();
    assert.equal(p.rows().length, 1, JSON.stringify(p.rows()));
    assert.equal(p.n.judged.filter((s) => s === p.f.ids[0]).length, 1);
  });
