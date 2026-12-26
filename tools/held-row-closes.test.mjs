// A held row lives as long as its cause: filed, gone once the same work
// closes well, and filed anew when it is held again. Each road that files
// one runs here by its own code.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { writerGate } from './lib/arabic-talk.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { generate } from './lib/gen-loop.mjs';
import { ruled } from './lib/had-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { gated as ruledGated } from './lib/site-ruled.mjs';
import { LOOPS } from './lib/held-loops-testkit.mjs';
import { ROADS, rowsAt, tmp } from './lib/held-roads-testkit.mjs';

/** The make loop on one order: one job whose two makes are both faulted,
 * then the same job asked again and passed, then faulted again. */
function makeLoop() {
  const dir = tmp();
  let bad = true;
  let n = 0;
  const review = (c) => JSON.stringify({ adjustments: bad
    && c.task.includes('--- the made thing ---')
    ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
  checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });
  const run = () => generate(job({ kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate(), shelf: { dir, take: true },
    task: `Make picture ${n += 1}.` }), { config: config(false),
    folder: { job: 'J1' },
    model: fakeModel({ review,
      confirm: () => '{"settled":false,"words":"Still bent."}',
      adjust: () => JSON.stringify({ outcomes: [{ index: 0,
        status: 'applied', reason: 'straightened' }], text: 'draft v2' }),
      rule: () => ruled('It is not used.', false) }),
    part: { save: () => {}, done: () => {} },
    render: async () => ({ content: 'made', model: 'm',
      files: [{ name: 'x.png', bytes: Buffer.from(`x${n}`) }] }) })
    .catch((e) => e);
  return { hold: () => { bad = true; return run(); },
    close: () => { bad = false; return run(); },
    rows: () => rowsAt(path.join(dir, 'held.json')) };
}

const ALL = { ...ROADS, ...LOOPS, makeLoop };
for (const [name, road] of Object.entries(ALL)) {
  test(`${name}: held, closed well, held again`, async () => {
    const w = road();
    await w.hold();
    assert.equal(w.rows().length, 1, 'held files a row');
    await w.close();
    assert.equal(w.rows().length, 0, 'closed well takes it away');
    await w.hold();
    assert.equal(w.rows().length, 1, 'held again is told again');
  });
}

/** The Arabic gate on one piece; `how` it takes the next lines. */
function gated(more = {}) {
  const dir = tmp();
  let how;
  const gate = async (lines) => ({ approved: true, lines: how === 'clean'
    ? lines : lines.map((l) => ({ ...l, ar: `${l.ar} نعم` })) });
  const say = async () => { throw new Error('the writer did not answer'); };
  const run = (next, sent) => {
    how = next;
    return writerGate(gate, () => ({ dir, say, job: 'J1', piece: 'post-1',
      ...more }))(
      Object.entries(sent).map(([id, ar]) => ({ id, ar })))
      .catch((e) => e);
  };
  return { run, rows: () => rowsAt(path.join(dir, 'held.json')) };
}

test('arabic: new words on a held place take the old row\'s place, and '
  + 'the row names the lines', async () => {
  const w = gated();
  await w.run('held', { 'caption.ar': 'سطر أول' });
  await w.run('held', { 'caption.ar': 'سطر ثان' });
  assert.equal(w.rows().length, 1);
  assert.match(w.rows()[0].why, /Lines: caption\.ar "سطر ثان"/);
  assert.deepEqual(w.rows()[0].places, ['caption.ar']);
});

test('arabic: replaced words the gate passes at once take the row off',
  async () => {
    const w = gated();
    await w.run('held', { 'caption.ar': 'سطر أول' });
    await w.run('clean', { 'title.ar': 'عنوان' });
    assert.equal(w.rows().length, 1, 'another place holds nothing back');
    await w.run('clean', { 'caption.ar': 'سطر ثان' });
    assert.equal(w.rows().length, 0);
  });

test('arabic: a place that is gone leaves with a piece read whole',
  async () => {
    const w = gated({ whole: true });
    await w.run('held', { 'headline.2': 'سطر أول' });
    await w.run('clean', { 'headline.1': 'سطر ثان' });
    assert.equal(w.rows().length, 0);
  });

test('arabic: a gate not told what its lines are of refuses', async () => {
  const w = gated({ piece: undefined });
  assert.match((await w.run('held', { a: 'سطر' })).message, /not told/);
});

test('a stopped ruling is not closed well: the row stays', async () => {
  const road = await ROADS.floor();
  await road.hold();
  await road.stop();
  assert.equal(road.rows().length, 1);
});

test('two ruled documents: one passing leaves the other held', async () => {
  const dir = tmp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1' }));
  const ctx = { cacheDir: path.join(dir, 'cache'), file, jobNumber: 'J1',
    pageGate: async (lines) => ({ approved: true, models: ['claude-x'],
      lines: lines.map((l) => (l.ar.includes('ألف')
        ? { ...l, ar: `${l.ar} نعم` } : l)) }) };
  await assert.rejects(ruledGated(ctx, 'measurement-plan', {}, { a: 'ألف' }));
  assert.equal(rowsAt(file).length, 1);
  await ruledGated(ctx, 'arabic-brand-sheet', {}, { b: 'باء' });
  assert.equal(rowsAt(file).length, 1, 'the first document is still held');
});

// the silent side back, the piece is ruled against: the row then asks its
// maker for the new one, and goes when that passes
test('a floor row asks for the new piece once its side is back',
  async () => {
    const road = await ROADS.floor();
    await road.hold();
    await road.back();
    assert.equal(road.rows().length, 1);
    assert.match(road.rows()[0].why, /hands in a new piece/);
    await road.close();
    assert.equal(road.rows().length, 0);
  });
