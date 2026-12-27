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

/** Sent back as "nothing changed": still due, and nobody was asked. */
async function held(file) {
  for (let i = 0; i < 2; i += 1) {
    const asked = [];
    const { done, filed } = await run(file, 9, refuses(true, asked));
    assert.equal(done.ok, false);
    assert.ok(done.returns.some((r) => /^nothing changed/.test(r)),
      JSON.stringify(done));
    assert.deepEqual([filed, asked], [[], []]);
  }
  assert.equal(pageReviewDue(read(file)), true);
}

test('ruled against: the same files built again are held', async () => {
  const { file, ruledDir } = await against();
  copy(file, ruledDir, 'copy');
  await held(file);
  rebuild(file, 8);
  assert.deepEqual((await run(file, 9, NO)).done, { ok: true });
});

test('ruled against: brought back after a weak change, held', async () => {
  const { file, ruledDir } = await against();
  rebuild(file, 8);
  assert.equal((await run(file, 3, NO)).done.ok, false);
  copy(file, ruledDir, 'back');
  await held(file);
});

// code that says nothing: the same build
const touched = (page) => [
  ['a trailing newline', (d) => page(d, (h) => `${h}\n`)],
  ['an HTML comment', (d) => page(d, (h) => `<!-- again -->${h}`)],
  ['an added junk file',
    (d) => fs.writeFileSync(path.join(d, '.DS_Store'), 'x')],
];
const onPage = (dir, change) => {
  const f = path.join(dir, 'index.html');
  fs.writeFileSync(f, change(fs.readFileSync(f, 'utf8')));
};

for (const [name, touch] of touched(onPage)) {
  test(`ruled against: ${name} is nothing changed`, async () => {
    const { file, ruledDir } = await against();
    copy(file, ruledDir, 'again');
    touch(path.join(path.dirname(file), 'again'));
    await held(file);
  });
}

/** The ruled build again, its code different and nothing to see. */
async function codeOnly() {
  const { file, ruledDir } = await against();
  copy(file, ruledDir, 'again');
  onPage(path.join(path.dirname(file), 'again'),
    (h) => h.replace('one', 'o\u200bne'));
  return file;
}

/** A refused page that changed is reviewed whole; the repair's own
 * question is asked besides, once. */
for (const met of [true, false]) {
  test(`code differs, nothing shows: the whole review (${met})`, async () => {
    const file = await codeOnly();
    const before = read(file).visualFloor.length;
    const asked = [];
    const { done, filed, order: o } = await run(file, 9, refuses(met, asked));
    assert.equal(done.ok, met, JSON.stringify(done));
    assert.equal(o.visualFloor.length, before + 1, 'no new verdict');
    assert.equal(o.visualFloor.at(-1).outcome, met ? 'pass' : 'fail');
    assert.equal(filed.length, 1);
    assert.equal(asked.length, 1);
    assert.equal(pageReviewDue(o), !met);
  });
}

const SAYS = 'Guaranteed 40% returns every year';
const UNSEEN = {
  'on-click text': (d) => onPage(d, (h) => `${h}<button onclick=`
    + `"alert('${SAYS}')">More</button>`),
  'a page script': (d) => onPage(d, (h) => `${h}<script>`
    + `document.body.title = "${SAYS}";</script>`),
  'a script file': (d) => fs.writeFileSync(path.join(d, 'app.js'),
    `const note = '${SAYS}';`),
};

for (const [name, change] of Object.entries(UNSEEN)) {
  test(`refused, then a claim in ${name}: read and caught`, async () => {
    const { file, ruledDir } = await against();
    copy(file, ruledDir, 'again');
    change(path.join(path.dirname(file), 'again'));
    const { done, order: o } = await run(file, 9, refuses(true));
    assert.equal(done.ok, false, JSON.stringify(done));
    const got = o.visualFloor.at(-1);
    assert.equal(got.outcome, 'fail');
    assert.ok(got.cd.piece.copy.includes(SAYS), got.cd.piece.copy.join());
    assert.deepEqual(got.cd.counts.invented, ['40']);
    // the builder is told why, not only the judge's note
    assert.match(done.returns.join(' | '),
      /creative director: the number 40 is not in the brief/);
    assert.equal(pageReviewDue(o), true);
  });
}

/** The stored silences moved `min` minutes into the past. */
function age(file, min) {
  const o = read(file);
  o.pageWaits.silent = o.pageWaits.silent.map((x) =>
    new Date(Date.parse(x) - min * 60_000).toISOString());
  fs.writeFileSync(file, JSON.stringify(o));
}

for (const met of [true, false]) {
  test(`a silent repair question: held and asked again (${met})`, async () => {
    const file = await codeOnly();
    const before = read(file).visualFloor.length;
    let calls = 0;
    const mute = { door: async (q) => {
      if (q.step !== 'met') return NO.door(q);
      calls += 1;
      return { costUsd: 0, model: 'judge-test', text: '...' };
    } };
    const silent = async (asked) => {
      const { done, filed } = await run(file, 9, mute);
      assert.equal(done.code, 'not-connected', JSON.stringify(done));
      assert.deepEqual([calls, filed.length], [asked, 0]);
      assert.equal(read(file).visualFloor.length, before, 'a verdict');
      assert.equal(rows(file).filter((r) => /:met$/.test(r.matter)).length, 1);
    };
    await silent(3);
    await silent(3); // not yet its time
    for (const [n, min] of [11, 50, 300].entries()) {
      age(file, min);
      await silent(6 + 3 * n);
    }
    const judged = read(file).pageWaits.verdict.at;
    age(file, 360);
    const { done, order: o } = await run(file, 9, refuses(met));
    assert.equal(done.ok, met, JSON.stringify(done));
    assert.equal(o.visualFloor.length, before + 1);
    assert.equal(o.visualFloor.at(-1).at, judged, 'judged twice');
    assert.equal(o.pageWaits, undefined);
    assert.deepEqual(rows(file).filter((r) => /:met$/.test(r.matter)), []);
  });
}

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

test('a picture no view holds reaches the reviewer, old and new', async () => {
  const file = order();
  const at = (d, v) => fs.writeFileSync(path.join(path.dirname(file), d,
    'offer.png'), v);
  // every build holds the picture from the start
  for (let n = 1; n <= 4; n += 1) {
    if (n > 1) rebuild(file, n);
    at(read(file).records.at(-1).buildDir, 'red');
    await run(file, 3, NO);
    if (read(file).talks.some((t) => t.ruler)) break;
  }
  copy(file, read(file).records.at(-1).buildDir, 'again');
  at('again', 'blue');
  const asked = [];
  await run(file, 9, refuses(true, asked));
  const names = asked[0].files.map((f) => f.name);
  assert.ok(names.includes('before offer.png'), names.join());
  assert.ok(names.includes('now offer.png'), names.join());
});

test('a price changed only in llms.txt reaches the reviewer as lines',
  async () => {
    const file = order();
    const at = (price) => fs.writeFileSync(path.join(path.dirname(file),
      read(file).records.at(-1).buildDir, 'llms.txt'), `Coffee AED ${price}\n`);
    for (let n = 1; n <= 4; n += 1) {
      if (n > 1) rebuild(file, n);
      at(500);
      await run(file, 3, NO);
      if (read(file).talks.some((t) => t.ruler)) break;
    }
    copy(file, read(file).records.at(-1).buildDir, 'again');
    at(600);
    const asked = [];
    await run(file, 9, refuses(true, asked));
    assert.match(asked[0].task, /\+ Coffee AED 600/);
  });

/** Ruled with an llms.txt of `n` price lines, then every price changed. */
async function prices(n) {
  const file = order();
  const at = (price) => fs.writeFileSync(path.join(path.dirname(file),
    read(file).records.at(-1).buildDir, 'llms.txt'), Array.from(
    { length: n }, (_, i) => `Item ${i} AED ${price}`).join('\n'));
  for (let i = 1; i <= 4; i += 1) {
    if (i > 1) rebuild(file, i);
    at(500);
    await run(file, 3, NO);
    if (read(file).talks.some((t) => t.ruler)) break;
  }
  copy(file, read(file).records.at(-1).buildDir, 'again');
  at(600);
  return file;
}

test('a long text change is read whole, in parts', async () => {
  const file = await prices(80);
  const asked = [];
  assert.deepEqual((await run(file, 9, refuses(true, asked))).done,
    { ok: true });
  assert.equal(asked.length, 3);
  const all = asked.map((q) => q.task).join('\n');
  for (const n of [0, 40, 79]) {
    assert.match(all, new RegExp(`^- Item ${n} AED 500$`, 'm'));
    assert.match(all, new RegExp(`^\\+ Item ${n} AED 600$`, 'm'));
  }
  assert.match(asked[2].task, /part 3 of 3/);
});

test('a fault in any part is a fault', async () => {
  const file = await prices(80);
  const last = { door: async (q) => {
    if (q.step !== 'met') return NO.door(q);
    const bad = /part 3 of 3/.test(q.task);
    return { costUsd: 0, model: 'judge-test', text: JSON.stringify({
      met: !bad, words: bad ? 'The last price is wrong.' : 'Right.' }) };
  } };
  const { done } = await run(file, 9, last);
  assert.equal(done.ok, false);
  assert.ok(done.returns.some((r) => /The last price is wrong/.test(r)));
});

test('more than five parts hold: no pass, a row naming the file', async () => {
  const file = await prices(400);
  const asked = [];
  assert.equal((await run(file, 9, refuses(true, asked))).done.ok, false);
  assert.equal(asked.length, 0);
  assert.ok(rows(file).some((r) => /too long to be read: llms\.txt/
    .test(r.why)), JSON.stringify(rows(file)));
});

test('the reader: 80 lines changed, the wrong one is line 70', async () => {
  const file = await prices(80);
  const dir = path.join(path.dirname(file),
    read(file).records.at(-1).buildDir, 'llms.txt');
  fs.writeFileSync(dir, fs.readFileSync(dir, 'utf8')
    .replace('Item 69 AED 600', 'Item 69 AED 999'));
  const finds = { door: async (q) => {
    if (q.step !== 'met') return NO.door(q);
    const bad = q.task.includes('+ Item 69 AED 999');
    return { costUsd: 0, model: 'judge-test', text: JSON.stringify({
      met: !bad, words: bad ? 'Line 70 shows 999.' : 'Right.' }) };
  } };
  const { done } = await run(file, 9, finds);
  assert.equal(done.ok, false);
  assert.ok(done.returns.some((r) => /Line 70 shows 999/.test(r)));
});
