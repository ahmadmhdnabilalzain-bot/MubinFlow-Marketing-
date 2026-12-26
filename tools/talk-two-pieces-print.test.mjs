// A yes is for the print it was given on: another take of the same files
// stays on the piece's talk and passes only on its own look.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { withActions } from './lib/actions.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import './lib/open-hold-for-tests.mjs';
import { mediaTalk, returnedBy } from './lib/media-talk.mjs';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { makerWords } from './talk-probes/version-kit.mjs';

test('media-review: a yes on print A passes no print B', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'print-'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{"jobNumber":"J1"}');
  const file = path.join(dir, 'a.png');
  const run = (bytes, verdict) => {
    fs.writeFileSync(file, bytes);
    const text = `Read.\nVerdict: ${verdict}`;
    return mediaTalk({ a: { role: 'creative-director', maker: 'film-editor',
      job: 'J1', order, step: 'pictures', piece: 'item-1', media: [file],
      out: path.join(dir, 'review.md') }, text, returned: returnedBy(text),
    say: async (who, c) => makerWords(c.task) });
  };
  const a = await run('print A', 'pass');
  assert.equal(a.talk.state, 'confirmed');
  const b = await run('print B', 'returned');
  assert.notEqual(b.talk.id, a.talk.id, 'B took up A\'s yes');
  assert.notEqual(b.talk.state, 'confirmed', 'B passed on A\'s yes');
  assert.doesNotMatch(b.line, /confirmed/);
});

// reader: a re-run whose task moved
test('open-talk: a re-run with a longer task keeps its talk', async () => {
  let dies = true;
  const seats = (c) => {
    if (c.agent === 'web-developer') {
      return c.task.includes('"confirmed"') ? had('I have it.') : 'ANSWER';
    }
    if (c.agent !== 'copywriter') return 'ok';
    if (!c.task.includes('## Your talks')) {
      return dies ? JSON.stringify({ ask: { to: 'web-developer',
        question: 'How long for A?' } }) : 'work';
    }
    if (dies) throw new Error('the run dies here');
    return 'SETTLED: done.\nwork';
  };
  const w = openTalkWorld();
  const run = (task) => withActions({ pieceId: 'A' },
    () => w.run(seats, 'web-copy', task));
  await assert.rejects(run('PIECE-A: write it.'));
  dies = false;
  await run('PIECE-A: write it. Mend line 2.');
  assert.deepEqual(w.talks().filter((t) => t.state !== 'confirmed'), []);
});

test('open-talk: other work under one name with no piece id is held',
  async () => {
    const seats = (c) => {
      if (c.agent === 'web-developer') return 'ANSWER';
      if (!c.task.includes('## Your talks')) {
        return JSON.stringify({ ask: { to: 'web-developer', question: 'A?' } });
      }
      throw new Error('the run dies here');
    };
    const w = openTalkWorld();
    await assert.rejects(w.run(seats, 'web-copy', 'PIECE-A'), /dies/);
    await assert.rejects(w.run(seats, 'web-copy', 'PIECE-B'),
      /which piece is this/);
    const rows = JSON.parse(fs.readFileSync(path.join(w.dir, 'held.json'),
      'utf8'));
    assert.equal(rows.length, 1);
    assert.match(rows[0].why, /which piece is this/i);
    // outside a test run the row stands and the run does its own work
    const was = process.env.NODE_TEST_CONTEXT;
    delete process.env.NODE_TEST_CONTEXT;
    try {
      const got = await w.run(() => 'work for B', 'web-copy', 'PIECE-B');
      assert.equal(got.text, 'work for B');
    } finally { process.env.NODE_TEST_CONTEXT = was; }
    assert.equal(w.talks().filter((t) => t.state !== 'confirmed').length, 1);
  });

test('media-review: a take made before the ruling is no try on it',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'early-'));
    const order = path.join(dir, 'order.json');
    fs.writeFileSync(order, '{"jobNumber":"J1"}');
    const file = path.join(dir, 'a.png');
    const asked = [];
    const run = (bytes, at) => {
      fs.writeFileSync(file, bytes);
      if (at) fs.utimesSync(file, at, at);
      const text = `Read ${bytes}.\nVerdict: returned`;
      return mediaTalk({ a: { role: 'creative-director', maker: 'film-editor',
        job: 'J1', order, step: 'pictures', piece: 'item-1', media: [file],
        out: path.join(dir, 'review.md') }, text, returned: true,
      say: async (who, c) => {
        asked.push(c.task);
        if (c.task.includes('"stands"')) return ruled('Show it.', false);
        if (c.task.includes('"confirmed"')) return had('I have it.');
        return '{"settled":false,"words":"Not yet."}';
      } });
    };
    let talk;
    for (let n = 1; n <= 3; n += 1) ({ talk } = await run(`take ${n}`));
    assert.equal(talk.stands, false, 'not ruled');
    const before = asked.length;
    // the judged take again with a new file time is no new take, and an
    // older take brought back is none either, however new its file
    await run('take 2', new Date(Date.now() + 3_600_000));
    assert.ok(!asked.slice(before).some((t) => t.includes('Confirm or not')),
      'an early take was judged on the ruling');
  });

test('open-talk: the "which piece" row goes when its talk is confirmed',
  async () => {
    let dies = true;
    const seats = (c) => {
      if (c.agent === 'web-developer') {
        return c.task.includes('"confirmed"') ? had('I have it.') : 'ANSWER';
      }
      if (c.agent !== 'copywriter') return 'ok';
      if (!c.task.includes('## Your talks')) {
        return c.task.includes('PIECE-A') && dies ? JSON.stringify({ ask:
          { to: 'web-developer', question: 'A?' } }) : 'work';
      }
      if (dies) throw new Error('the run dies here');
      return 'SETTLED: done.\nwork';
    };
    const w = openTalkWorld();
    const rows = () => JSON.parse(fs.readFileSync(
      path.join(w.dir, 'held.json'), 'utf8'));
    await assert.rejects(w.run(seats, 'web-copy', 'PIECE-A'), /dies/);
    const was = process.env.NODE_TEST_CONTEXT;
    delete process.env.NODE_TEST_CONTEXT;
    try {
      await w.run(seats, 'web-copy', 'PIECE-B');
      assert.equal(rows().length, 1);
      dies = false;
      await w.run(seats, 'web-copy', 'PIECE-A');
    } finally { process.env.NODE_TEST_CONTEXT = was; }
    assert.ok(w.talks().every((t) => t.state === 'confirmed'));
    assert.deepEqual(rows(), [], 'the row stays for good');
  });
