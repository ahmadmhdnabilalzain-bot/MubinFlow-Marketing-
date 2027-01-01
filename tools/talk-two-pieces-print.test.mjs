// A yes is for the print it was given on: another take of the same files
// stays on the piece's talk and passes only on its own look.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { sweepHeld } from './lib/held-sweep.mjs';
import { withActions } from './lib/actions.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import './lib/open-hold-for-tests.mjs';
import { mediaTalk, returnedBy, reviewTalkFault }
  from './lib/media-talk.mjs';
import { claudeAsk } from './lib/claude-ask.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { fakeCommand, openTalkWorld } from './lib/open-talk-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { withUsage } from './lib/usage.mjs';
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

/** One seat stand-in under two calls of the door at once. */
async function twoAtOnce({ die = false } = {}) {
  const w = openTalkWorld();
  let second;
  const call = (task) => withUsage({ job: w.job, root: w.root,
    step: 'web-copy', role: 'copywriter', service: 'social-content' },
  () => claudeAsk({ model: 'claude-sonnet-5-6', system: 'One line.', task,
    channel: 'open-talk' }));
  useSpawn(fakeCommand((c) => {
    if (c.agent === 'web-developer') {
      second ??= call('PIECE-B').catch((e) => e);
      return 'ANSWER';
    }
    if (c.agent !== 'copywriter') return 'ok';
    if (c.task.includes('PIECE-B')) return 'work for B';
    if (die && c.task.includes('## Your talks')) {
      throw new Error('the run dies here');
    }
    return c.task.includes('## Your talks') ? 'SETTLED: done.\nwork'
      : JSON.stringify({ ask: { to: 'web-developer', question: 'A?' } });
  }, [], 'copywriter'));
  try {
    const first = await call('PIECE-A').catch((e) => e);
    return { w, first, second: await second };
  } finally { useSpawn(null); }
}

const rowsOf = (w) => (fs.existsSync(path.join(w.dir, 'held.json'))
  ? JSON.parse(fs.readFileSync(path.join(w.dir, 'held.json'), 'utf8')) : []);

test('open-talk: two works at once under one name are held, and only they',
  async () => {
    const got = await twoAtOnce();
    assert.match(got.second.message, /which piece is this/);
    // the first talk ended, and the row went with it
    assert.equal(got.w.talks().filter((t) => t.state === 'confirmed').length,
      1);
    assert.deepEqual(rowsOf(got.w), []);
  });

test('open-talk: a later run with other work replaces the old talk',
  async () => {
    let dies = true;
    const seats = (c) => {
      if (c.agent === 'web-developer') return 'ANSWER';
      if (c.task.includes('PIECE-B')) return 'work for B';
      if (!c.task.includes('## Your talks')) {
        return JSON.stringify({ ask: { to: 'web-developer', question: 'A?' } });
      }
      assert.ok(dies);
      throw new Error('the run dies here');
    };
    const w = openTalkWorld();
    await assert.rejects(w.run(seats, 'web-copy', 'PIECE-A'), /dies/);
    dies = false;
    await w.run(seats, 'web-copy', 'PIECE-B');
    const [a] = w.talks();
    assert.equal(a.replacedBy, 'a new version of this piece');
    // the old talk's row goes; nobody has judged the new work, so one row
    assert.equal(rowsOf(w).length, 1);
    assert.match(rowsOf(w)[0].why, /eplaced, not yet judged/);
  });

test('open-talk: the release of a "which piece" row ends the hold',
  async () => {
    const got = await twoAtOnce({ die: true });
    const [row] = rowsOf(got.w).filter((r) => /which piece/i.test(r.why));
    assert.ok(row, 'no row to release');
    const file = path.join(got.w.dir, 'order.json');
    fs.writeFileSync(file, '{"jobNumber":"INT-open-talk"}');
    await releaseRow(file, 'INT-open-talk', { matter: row.matter,
      words: 'go on', by: 'person' });
    assert.deepEqual(got.w.talks().filter((t) => t.state !== 'confirmed'),
      []);
  });

test('media-review: a bare pass on the returned bytes is refused', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bare-'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{"jobNumber":"J1"}');
  const file = path.join(dir, 'a.png');
  fs.writeFileSync(file, 'take 1');
  const run = (text) => mediaTalk({ a: { role: 'creative-director',
    maker: 'film-editor', job: 'J1', order, step: 'pictures',
    piece: 'item-1', media: [file], out: path.join(dir, 'review.md') },
  text, returned: returnedBy(text),
  say: async (who, c) => makerWords(c.task) });
  const rows = () => JSON.parse(fs.readFileSync(order, 'utf8')).approvals
    ?? [];
  await run('The sign is cut off.\nVerdict: returned');
  const bare = await run('Looks fine.\nVerdict: pass');
  assert.notEqual(bare.talk.state, 'confirmed', 'unchanged work passed');
  assert.equal(rows().length, 1);
  const said = await run('Withdrawn: yes\nBecause: the sign is whole at '
    + 'full size; I read the thumbnail.\nVerdict: pass');
  assert.equal(said.talk.state, 'confirmed');
  assert.deepEqual(rows(), []);
});

test('open-talk: page A left open stays open when page B runs later',
  async () => {
    let dies = true;
    const seats = (c) => {
      if (c.agent === 'web-developer') return 'ANSWER';
      if (c.task.includes('PAGE-B')) return 'work for B';
      if (!c.task.includes('## Your talks')) {
        return JSON.stringify({ ask: { to: 'web-developer', question: 'A?' } });
      }
      assert.ok(dies);
      throw new Error('the run dies here');
    };
    const w = openTalkWorld();
    const page = (id) => withActions({ pieceId: id },
      () => w.run(seats, 'web-copy', `PAGE-${id}`));
    await assert.rejects(page('A'), /dies/);
    dies = false;
    await page('B');
    const [a] = w.talks();
    assert.notEqual(a.state, 'confirmed', 'B ended A');
    assert.equal(a.replacedBy, undefined);
  });

const NOT_WITHDRAWN = ['Withdrawn:', 'Withdrawn: yes',
  'Withdrawn: the sign is whole at full size.',
  'Withdrawn: no, it still stands', 'Withdrawn: not at all',
  'Because: the sign is whole at full size.',
  ...['<what changed in your view>', 'nothing', 'none', 'n/a', 'لا شيء',
    'لا يوجد', 'the sign is cut off', 'Too dark to read it.']
    .map((why) => `Withdrawn: yes\nBecause: ${why}`),
  'Withdrawn: no\nBecause: the sign is whole at full size.'];

test('media-review: only a declared withdrawal passes returned bytes',
  async () => {
    const w = reviews();
    await w.run('dark', 'Too dark to read it. The sign is cut off.\n'
      + 'Verdict: returned');
    for (const none of NOT_WITHDRAWN) {
      const got = await w.run('dark', `${none}\nVerdict: pass`);
      assert.notEqual(reviewTalkFault(got.line), '', none);
    }
    const ar = await w.run('dark', 'Withdrawn: yes\nBecause: اللافتة '
      + 'ظاهرة كاملة\nVerdict: pass');
    assert.equal(reviewTalkFault(ar.line), '');
  });

test('media-review: two names are two pieces', async () => {
  const names = [];
  for (const piece of ['post 1', 'post_1']) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'names-'));
    const file = path.join(dir, 'a.png');
    fs.writeFileSync(file, 'take 1');
    const got = await mediaTalk({ a: { role: 'creative-director',
      maker: 'film-editor', job: 'J1', step: 'pictures', piece,
      media: [file], out: path.join(dir, 'review.md') },
    text: 'Dark.\nVerdict: returned', returned: true,
    say: async (who, c) => makerWords(c.task) });
    names.push(got.talk.id.split('@')[0]);
  }
  assert.notEqual(names[0], names[1]);
});

// the run dies at each file write in turn, then runs again
test('media-review: no row outlives its talk, wherever the run dies',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const pass = 'Reads well.\nVerdict: pass';
    for (let n = 1, died = true; died; n += 1) {
      const w = reviews();
      await w.run('dark', 'Too dark to read it.\nVerdict: returned');
      const real = fs.writeFileSync;
      let writes = 0;
      fs.writeFileSync = (file, ...rest) => {
        if (!String(file).includes('.lock') && ++writes >= n) {
          throw new Error('killed');
        }
        return real(file, ...rest);
      };
      try {
        await w.run('light', pass);
      } catch { /* the kill */ } finally { fs.writeFileSync = real; }
      died = writes >= n;
      // rule (c): a dead run's filed call is a call; the seat is due later
      t.mock.timers.tick(11 * 60_000);
      const got = await w.run('light', pass);
      assert.equal(reviewTalkFault(got.line), '', `write ${n}`);
      assert.deepEqual(w.rows(), [], `write ${n}`);
    }
  });

test('open-talk: a remade picture ends the old talk as replaced',
  async () => {
    let dies = true;
    const seats = (c) => {
      if (c.agent === 'web-developer') {
        return c.task.includes('"confirmed"') ? had('I have it.') : 'ANSWER';
      }
      if (c.agent !== 'copywriter') return 'ok';
      if (!c.task.includes('## Your talks')) {
        return dies ? JSON.stringify({ ask: { to: 'web-developer',
          question: 'Is the sign whole?' } }) : 'work';
      }
      if (dies) throw new Error('the run dies here');
      return 'SETTLED: done.\nwork';
    };
    const w = openTalkWorld();
    const look = (bytes) => withActions({ pieceId: 'frame-1' },
      () => w.run(seats, 'web-copy', 'Judge it.', 'copywriter',
        [{ name: 'frame.png', bytes: Buffer.from(bytes) }]));
    await assert.rejects(look('take 1'), /dies/);
    dies = false;
    await look('take 2');
    const [old] = w.talks();
    assert.match(old.turns.at(-1).text, /^Replaced by /);
    assert.deepEqual(w.talks().filter((t) => t.state !== 'confirmed'), []);
  });

/** One piece of work reviewed take after take. */
function reviews() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'takes-'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{"jobNumber":"J1"}');
  const file = path.join(dir, 'a.png');
  const run = (take, text) => {
    fs.writeFileSync(file, take);
    return mediaTalk({ a: { role: 'creative-director', maker: 'film-editor',
      job: 'J1', order, step: 'pictures', piece: 'A', media: [file],
      out: path.join(dir, 'review.md') }, text, returned: returnedBy(text),
    say: async (who, c) => makerWords(c.task) });
  };
  const rows = () => JSON.parse(fs.readFileSync(order, 'utf8')).approvals
    ?? [];
  return { order, run, rows };
}

test('media-review: returned bytes stay returned after another take passes',
  async () => {
    const w = reviews();
    await w.run('dark', 'Too dark to read.\nVerdict: returned');
    await w.run('light', 'Reads well.\nVerdict: pass');
    const got = await w.run('dark', 'Fine.\nVerdict: pass');
    assert.notEqual(reviewTalkFault(got.line), '');
    assert.equal(w.rows().length, 1);
    const said = await w.run('dark', 'Withdrawn: yes\nBecause: it reads '
      + 'at full size.\nVerdict: pass');
    assert.equal(reviewTalkFault(said.line), '');
    assert.deepEqual(w.rows(), []);
  });

test('media-review: a run that died leaves no row for a closed talk',
  async () => {
    const w = reviews();
    await w.run('dark', 'Too dark to read.\nVerdict: returned');
    // the take goes back to its maker: the sweep files the row if left
    const real = Date.now;
    Date.now = () => real() + 11 * 60_000;
    try { sweepHeld(w.order, 'J1'); } finally { Date.now = real; }
    const [row] = w.rows();
    assert.match(row.why, /is open, not confirmed/);
    await w.run('light', 'Reads well.\nVerdict: pass');
    // the talk was saved confirmed; the run died before the row went
    fs.writeFileSync(w.order, JSON.stringify({ approvals: [row] }));
    await w.run('light', 'Reads well.\nVerdict: pass');
    assert.deepEqual(w.rows(), []);
  });

test('media-review: a short line of the refusal does not spoil a reason',
  async () => {
    const w = reviews();
    await w.run('dark', 'Read.\nVerdict: returned');
    const got = await w.run('dark', 'Withdrawn: yes\nBecause: it reads at '
      + 'full size.\nVerdict: pass');
    assert.equal(reviewTalkFault(got.line), '');
  });
