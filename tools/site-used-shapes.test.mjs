// The maker of a ruled source answers in any shape: only the source's own
// form is filed; anything else is no answer, held with a row, and a release
// buys one more. Stand-in seats and store, USD 0.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { had, ruled } from './lib/had-testkit.mjs';
import { walked } from './lib/kill-writes-testkit.mjs';
import { writeAtomic } from './lib/atomic-write.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { usedRows } from './lib/site-used.mjs';

const AT = 'assessment-website@1';
const GOOD = JSON.stringify({ finding: 'MENU-NAMED' });
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'shapes-'));
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** `answer`: the maker's rewrite, or 'throw'. `filed`: the order files the
 * source too, as the record it is. */
function world(answer, { filed = true } = {}) {
  const dir = tmp();
  const file = path.join(dir, 'order.json');
  const stored = { body: { finding: 'hidden' }, envelope: {
    artifact: 'assessment-website', version: 1, author: 'web-developer' } };
  if (filed) {
    fs.writeFileSync(path.join(dir, 'a.json'), JSON.stringify(stored));
  }
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1', talks: [],
    records: filed ? [{ kind: 'make', artifact: 'assessment-website',
      role: 'web-developer', round: 1, files: ['a.json'] }] : [] }));
  const w = { dir, file, filings: [], made: 0, checked: 0, cache: tmp() };
  const seat = async (s) => {
    if (s.step === 'used-website-brief') {
      return JSON.stringify({ [AT]: { words: 'No menu.', wrong: true },
        own: { wrong: false } });
    }
    if (s.step === 'used-answer') return '{"wrong":false,"words":"It has."}';
    if (s.step === 'used-read') return '{"settled":false,"words":"Not."}';
    if (s.step === 'used-rule') return ruled('Name it.', false);
    if (s.step === 'used-remake') {
      w.made += 1;
      const now = w.answer ?? answer;
      if (now === 'throw') throw new Error('the line is down');
      return now;
    }
    if (s.step === 'used-check') {
      w.checked += 1;
      if (w.check === 'throw') throw new Error('the line is down');
      return w.check ?? '{"settled":true,"words":"Yes."}';
    }
    return had('I have the ruling.');
  };
  const store = { list: async (_c, _k, of) => ({ ok: true,
    records: [stored, ...w.filings].filter(of).map((record) =>
      ({ record })) }),
  create: async (_c, _k, record) => {
    if (w.filings.some((f) => f.envelope.version
      === record.envelope.version)) return { ok: false, message: 'taken' };
    w.filings.push(record);
    return { ok: true };
  } };
  w.run = async () => {
    const order = read(file);
    const ctx = { order, file, jobNumber: 'J1', seat, cacheDir: w.cache,
      save: () => writeAtomic(file, `${JSON.stringify(order)}\n`) };
    const got = await usedRows(ctx, { client: 'c1', store }, 'website-brief',
      'account-manager', [`add to \`used\` your own sentence for ${AT}: `
      + 'what you took from it'],
      { envelope: { builtFrom: [] }, body: { aim: 'x' } });
    ctx.save();
    return got;
  };
  w.rows = () => (read(file).approvals ?? []).filter((r) =>
    r.kind === 'held');
  return w;
}

const BAD = { prose: 'I added the menu to the page.',
  'JSON and a line': `${GOOD}\nI added the menu.`,
  'other keys': '{"note":"see above"}',
  'two files': `--- a.json ---\n${GOOD}\n--- b.json ---\n${GOOD}`,
  nothing: '{}' };

for (const [name, answer] of Object.entries(BAD)) {
  test(`${name}: no version is filed, held with one row, two tries, and a `
    + 'release buys one more', async () => {
    const w = world(answer);
    for (let i = 0; i < 5; i += 1) assert.ok((await w.run()).hold);
    assert.deepEqual([w.made, w.filings.length, w.rows().length],
      [2, 0, 1]);
    assert.equal(read(w.file).records.length, 1);
    const [row] = w.rows();
    await releaseRow(w.file, 'J1', { matter: row.matter,
      words: 'Once more.', by: 'account-manager' }, {});
    for (let i = 0; i < 3; i += 1) await w.run();
    assert.deepEqual([w.made, w.rows().length], [3, 1]);
  });
}

for (const filed of [true, false]) {
  test(`the source's own form is filed once (order files ${filed}), at any `
    + 'write', async () => {
    const run = async (at) => {
      const w = world(`\`\`\`json\n${GOOD}\n\`\`\``, { filed });
      const writes = await walked(at, 5, () => w.run());
      return { w, writes };
    };
    const { w, writes } = await run(0);
    assert.deepEqual([w.made, w.filings.map((f) => f.body.finding),
      read(w.file).records.length], [1, ['MENU-NAMED'], filed ? 3 : 0]);
    if (filed) {
      const next = read(path.join(w.dir, 'a.r2.json'));
      assert.deepEqual([next.body.finding, next.envelope.version],
        ['MENU-NAMED', 2]);
    }
    for (let at = 1; at <= writes; at += 1) {
      const again = (await run(at)).w;
      assert.ok(again.made <= 2 && again.filings.length === 1
        && again.rows().length <= 1, `write ${at}: ${again.made}`);
    }
  });
}

/** `n` looks of the clock, `minutes` apart. */
async function looks(w, n, minutes, mockTime) {
  for (let i = 0; i < n; i += 1) {
    mockTime.setTime(Date.now() + minutes * 60_000);
    assert.ok((await w.run()).hold ?? true);
  }
}

for (const [name, down] of [['throws', 'throw'], ['says nothing', '']]) {
  test(`a maker that ${name} is no try: asked on the clock for good, one `
    + 'row, and takes it up when the line is back', async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const w = world(down);
    await w.run();
    await looks(w, 5, 1, t.mock.timers);
    assert.equal(w.made, 1, 'not before its time');
    await looks(w, 100, 360, t.mock.timers);
    assert.ok(w.made > 50, `still asked: ${w.made}`);
    assert.equal(w.rows().length, 1);
    w.answer = GOOD;
    await looks(w, 2, 360, t.mock.timers);
    assert.equal(w.filings.length, 1);
  });

  test(`a checker that ${name} is asked on the clock for good; the paid `
    + 'text is kept', async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const w = world(GOOD);
    w.check = down;
    await w.run();
    await looks(w, 100, 360, t.mock.timers);
    assert.ok(w.checked > 50, `still asked: ${w.checked}`);
    assert.deepEqual([w.made, w.rows().length], [1, 1]);
    delete w.check;
    await looks(w, 2, 360, t.mock.timers);
    assert.deepEqual([w.made, w.filings.length], [1, 1]);
  });
}

test('a source filed as two files: the newest make record names what the '
  + 'store holds', async () => {
  const w = world(GOOD);
  const order = read(w.file);
  fs.writeFileSync(path.join(w.dir, 'b.md'), 'OLD notes');
  order.records[0].files.push('b.md');
  fs.writeFileSync(w.file, JSON.stringify(order));
  await w.run();
  const last = read(w.file).records.findLast((r) => r.kind === 'make');
  assert.equal(last.round, 2);
  const text = last.files.map((f) =>
    fs.readFileSync(path.join(w.dir, f), 'utf8')).join();
  assert.match(text, /MENU-NAMED/);
  assert.doesNotMatch(text, /hidden|OLD notes/);
  assert.equal(w.filings[0].body.finding, 'MENU-NAMED');
});
