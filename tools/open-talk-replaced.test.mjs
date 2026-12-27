// A piece that comes back with new work replaces its open talk. Nobody has
// judged the new work yet: it holds with one row, and only a confirmed
// talk on the piece with that colleague clears it.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { withActions } from './lib/actions.mjs';
import { had } from './lib/had-testkit.mjs';
import { fileHeldIn } from './lib/held-file.mjs';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { orderTalkProblems } from './lib/talk-gate.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const ask = JSON.stringify({ ask: { to: 'web-developer',
  question: 'How long may the line be?' } });
const settling = (c) => /SETTLED/.test(c.task);

async function world() {
  const w = openTalkWorld();
  const run = (say, task) => withActions({ pieceId: 'p1' },
    () => w.run(say, 'web-copy', task));
  await assert.rejects(run((c) => {
    if (c.agent === 'web-developer') return 'Forty.';
    if (settling(c)) throw new Error('lost run');
    return ask;
  }, 'Write the first line.'));
  const rows = () => ['held.json', 'order.json'].flatMap((n) => {
    const file = path.join(w.dir, n);
    if (!fs.existsSync(file)) return [];
    const got = JSON.parse(fs.readFileSync(file, 'utf8'));
    return (got.approvals ?? (Array.isArray(got) ? got : []))
      .filter((r) => r.kind === 'held');
  });
  // the order is named only now: the door asks a named one for its brief
  const problems = () => {
    fs.mkdirSync(path.join(w.dir, 'order-file'), { recursive: true });
    const id = path.join(w.dir, 'order-file', 'order-id.json');
    fs.writeFileSync(id, '{"orderId":"o-talk"}');
    const got = orderTalkProblems({ orderId: 'o-talk' }, w.root);
    fs.rmSync(id);
    return got;
  };
  const turns = () => w.talks()[0].turns.length;
  return { w, run, rows, problems, turns };
}

test('new work nobody judged holds with one row, replaced once',
  async () => {
    const { run, rows, problems, turns } = await world();
    const seen = [];
    for (let n = 0; n < 3; n += 1) {
      await run(() => 'Built.', 'Write the second line.');
      seen.push(turns());
    }
    assert.equal(new Set(seen).size, 1, `turns grew: ${seen}`);
    assert.equal(problems().length, 1);
    assert.match(problems()[0], /replaced, not yet judged/);
    assert.equal(rows().length, 1);
    assert.match(rows()[0].why, /eplaced, not yet judged/);
  });

test('the same colleague confirms the new work: nothing holds', async () => {
  const { run, rows, problems } = await world();
  await run(() => 'Built.', 'Write the second line.');
  await run((c) => {
    if (c.task.includes('was ruled on')) return had('I have it.');
    if (c.agent === 'web-developer') return 'Forty.';
    return settling(c) ? 'SETTLED: taken.\nDone.' : ask;
  }, 'Write the second line.');
  assert.deepEqual(problems(), []);
  assert.deepEqual(rows(), []);
});

test('another colleague confirms the new work: nothing holds', async () => {
  const { run, rows, problems } = await world();
  await run(() => 'Built.', 'Write the second line.');
  await run((c) => {
    if (c.task.includes('was ruled on')) return had('I have it.');
    if (c.agent === 'seo-specialist') return 'Yes.';
    if (settling(c)) return 'SETTLED: taken.\nDone.';
    return JSON.stringify({ ask: { to: 'seo-specialist',
      question: 'Is the line found?' } });
  }, 'Write the second line.');
  assert.deepEqual(problems(), []);
  assert.deepEqual(rows(), []);
});

test('a person releases that row: judged, and it stays gone', async () => {
  const { w, run, rows, problems } = await world();
  await run(() => 'Built.', 'Write the second line.');
  const [{ matter }] = rows();
  await releaseRow(path.join(w.dir, 'order.json'), w.job, { matter,
    words: 'I have read the new line.', by: 'account-manager' });
  await run(() => 'Built.', 'Write the second line.');
  assert.deepEqual(problems(), []);
  assert.deepEqual(rows(), []);
});

test('a talk the release replaced: its later row releases for good',
  async () => {
    const { w, run, rows, problems } = await world();
    const file = path.join(w.dir, 'talks', 'web-copy--copywriter.json');
    const [talk] = w.talks();
    fs.writeFileSync(file, JSON.stringify([{ ...talk, unclear: true }]));
    fileHeldIn(w.dir, { order: w.job, matter: talk.id, why: 'which piece?',
      seat: 'operations-manager', at: new Date().toISOString() });
    const release = () => releaseRow(path.join(w.dir, 'order.json'), w.job,
      { matter: talk.id, words: 'I have read it.', by: 'account-manager' });
    await release();
    await run(() => 'Built.', 'Write the second line.');
    assert.equal(rows().length, 1);
    await release();
    await run(() => 'Built.', 'Write the second line.');
    assert.deepEqual(problems(), []);
    assert.deepEqual(rows(), []);
  });

test('a refused talk released as unclear does not go out on the same work',
  async () => {
    const { w, run, rows, problems } = await world();
    const file = path.join(w.dir, 'talks', 'web-copy--copywriter.json');
    const [talk] = w.talks();
    fs.writeFileSync(file, JSON.stringify([{ ...talk, unclear: true,
      state: 'confirmed', ruler: 'account-manager', stands: false }]));
    fileHeldIn(w.dir, { order: w.job, matter: talk.id, why: 'which piece?',
      seat: 'operations-manager', at: new Date().toISOString() });
    const release = () => releaseRow(path.join(w.dir, 'order.json'), w.job,
      { matter: talk.id, words: 'I have read it.', by: 'account-manager' });
    for (let n = 0; n < 2; n += 1) {
      await release();
      await run(() => 'Built.', 'Write the first line.');
    }
    assert.equal(problems().length, 1);
    assert.equal(rows().length, 1);
    await run(() => 'Built.', 'Write the second line.');
    // back to the refused bytes: a release still does not pass them
    await run(() => 'Built.', 'Write the first line.');
    await release();
    await run(() => 'Built.', 'Write the first line.');
    assert.equal(problems().length, 1);
    assert.equal(rows().length, 1);
    await run(() => 'Built.', 'Write the second line.');
    await release();
    await run(() => 'Built.', 'Write the second line.');
    assert.deepEqual(problems(), []);
    assert.deepEqual(rows(), []);
  });
