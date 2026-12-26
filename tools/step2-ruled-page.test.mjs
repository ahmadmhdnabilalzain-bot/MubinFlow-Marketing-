// A page talk ruled "stands" and not confirmed by both holds the order with
// one row, on a passing build too; the released, confirmed talk lets it go.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pageReviewDue, pageReviewStep } from './lib/page-review.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { doorSeats } from './lib/talk-seats.mjs';
import { order, run, seats } from './lib/page-review-testkit.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const rows = (f) => (read(f).approvals ?? [])
  .filter((x) => x.kind === 'held');

/** A new build of the site, filed as the builder's next record. */
function rebuild(file, n) {
  const dir = path.join(path.dirname(file), `build${n}`);
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'index.html'),
    '<meta charset="utf-8"><h1>Run your brokerage from one place</h1>'
    + `<p>Words${'.'.repeat(n)}</p>`);
  const o = read(file);
  o.records.push({ artifact: 'website-build', kind: 'make',
    buildDir: `build${n}` });
  fs.writeFileSync(file, JSON.stringify(o));
}

/** The files of record `from` filed again as a new build. */
function copy(file, from, name) {
  const root = path.dirname(file);
  fs.cpSync(path.join(root, from), path.join(root, name),
    { recursive: true });
  const o = read(file);
  o.records.push({ artifact: 'website-build', kind: 'make',
    buildDir: name });
  fs.writeFileSync(file, JSON.stringify(o));
}

/** Seats that rule "does not stand"; `met`: what the reviewer then says
 * of a new build. `asked` keeps what it was shown. */
const refuses = (met, asked = []) => ({ door: async (q) => {
  if (q.step === 'met') {
    asked.push(q);
    return { costUsd: 0, model: 'judge-test', text: JSON.stringify({ met,
      words: met ? 'The heading now says it.' : 'The same weakness.' }) };
  }
  return { costUsd: 0, model: 'judge-test',
    text: q.task.includes('--- the ruling')
      ? '{"confirmed":true,"words":"I have it."}'
      : '{"stands":false,"words":"It does not stand."}' };
} });
const NO = refuses(true);

/** Ruled "does not stand", confirmed by both; its ruled build's folder. */
async function against() {
  const file = order();
  for (let n = 1; n <= 4; n += 1) {
    if (n > 1) rebuild(file, n);
    await run(file, 3, NO);
    if (read(file).talks.some((t) => t.ruler)) {
      return { file, ruledDir: read(file).records.at(-1).buildDir };
    }
  }
  return assert.fail('never ruled');
}

/** Held: not ok, one row, still due, and no seat was asked to judge. */
async function held(file, why = /have not changed/) {
  for (let i = 0; i < 2; i += 1) {
    const { done, filed } = await run(file, 9, NO);
    assert.equal(done.ok, false);
    assert.match(done.message, why);
    assert.deepEqual(filed, []);
  }
  assert.equal(rows(file).length, 1);
  assert.equal(pageReviewDue(read(file)), true);
}

test('ruled against: the same files built again are held', async () => {
  const { file, ruledDir } = await against();
  copy(file, ruledDir, 'copy');
  await held(file);
  rebuild(file, 8);
  assert.deepEqual((await run(file, 9, NO)).done, { ok: true });
  assert.deepEqual(rows(file), []);
});

test('ruled against: brought back after a weak change, held', async () => {
  const { file, ruledDir } = await against();
  rebuild(file, 8);
  assert.equal((await run(file, 3, NO)).done.ok, false);
  copy(file, ruledDir, 'back');
  await held(file);
});

// files that differ with nothing that shows: cannot say, never "unchanged"
const touched = (page) => [
  ['a zero-width mark', (d) => page(d, (h) => h.replace('one', 'o\u200bne'))],
  ['a direction mark', (d) => page(d, (h) => h.replace('one', '\u202bone'))],
  ['a trailing newline', (d) => page(d, (h) => `${h}\n`)],
  ['an HTML comment', (d) => page(d, (h) => `<!-- again -->${h}`)],
];
const onPage = (dir, change) => {
  const f = path.join(dir, 'index.html');
  fs.writeFileSync(f, change(fs.readFileSync(f, 'utf8')));
};

for (const [name, touch] of touched(onPage)) {
  test(`ruled against: ${name} cannot be told, held`, async () => {
    const { file, ruledDir } = await against();
    copy(file, ruledDir, 'again');
    touch(path.join(path.dirname(file), 'again'));
    await held(file, /cannot say what a visitor sees.*files differ/);
  });
}

test('ruled against: an added junk file is no new build', async () => {
  const { file, ruledDir } = await against();
  copy(file, ruledDir, 'again');
  fs.writeFileSync(path.join(path.dirname(file), 'again', '.DS_Store'), 'x');
  await held(file);
});

test('ruled against: a changed build the reviewer says does not meet '
  + 'it goes back', async () => {
  const { file } = await against();
  const asked = [];
  rebuild(file, 8);
  const { done } = await run(file, 9, refuses(false, asked));
  assert.equal(done.ok, false);
  assert.ok(done.returns.some((r) => /ruling not met: The same/.test(r)));
  assert.match(asked[0].task, /It does not stand\./);
  assert.match(asked[0].task, /changed: index\.html@1440/);
  assert.ok(asked[0].files.length >= 2);
  assert.ok(asked[0].files.every((f) => f.name && f.bytes.length));
  assert.equal(pageReviewDue(read(file)), true);
  assert.equal((await run(file, 9, refuses(false))).done.ok, false);
  rebuild(file, 9);
  assert.deepEqual((await run(file, 9, refuses(true))).done, { ok: true });
});

test('a crash at the ruler, then the same files: held, never ok', async () => {
  const file = order();
  const crash = { door: async (q) => {
    if (q.step === 'rule') throw new Error('the ruler call died');
    return NO.door(q);
  } };
  let died = false;
  for (let n = 1; n <= 4 && !died; n += 1) {
    if (n > 1) rebuild(file, n);
    await run(file, 3, crash).catch(() => { died = true; });
  }
  assert.ok(died);
  copy(file, read(file).records.at(-1).buildDir, 'again');
  const before = read(file).visualFloor.length;
  await held(file);
  assert.equal(read(file).visualFloor.length, before, 'none was judged');
});

test('a build two takes of which differ: held, none judged', async () => {
  const file = order();
  const dir = path.dirname(file);
  fs.writeFileSync(path.join(dir, 'build', 'index.html'), '<p id="t"></p>'
    + '<script>t.textContent = crypto.randomUUID();</script>');
  const { done, filed: none } = await run(file, 9, NO);
  assert.equal(done.ok, false);
  assert.match(done.message, /cannot say what a visitor sees.*two takes/);
  assert.deepEqual(none, []);
  assert.equal(rows(file).length, 1);
});

/** Weak builds until the manager rules; neither side has confirmed. */
async function ruled() {
  const file = order();
  for (let n = 1; n <= 4; n += 1) {
    if (n > 1) rebuild(file, n);
    await run(file, 3, seats);
    if (read(file).talks.some((t) => t.ruler)) return file;
  }
  return assert.fail('never ruled');
}

test('ruled, not confirmed: a passing build does not go on', async () => {
  seats.yes = false;
  const file = await ruled();
  rebuild(file, 8);
  for (let i = 0; i < 2; i += 1) {
    const { done } = await run(file, 9, seats);
    assert.equal(done.ok, false);
    assert.match(done.message, /not confirmed/);
    assert.equal(done.returns, undefined, 'nothing sent back to rebuild');
  }
  assert.equal(rows(file).length, 1);
  seats.yes = true;
  await releaseRow(file, 'C-1-J1', { matter: rows(file)[0].matter,
    words: 'Ask again.', by: 'account-manager' }, doorSeats(seats.door));
  const { done } = await run(file, 9, seats);
  assert.deepEqual(done, { ok: true });
  assert.equal(pageReviewDue(read(file)), false);
  assert.deepEqual(rows(file), []);
});
