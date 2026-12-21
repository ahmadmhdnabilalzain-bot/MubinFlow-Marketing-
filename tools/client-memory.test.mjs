// Client memory (owner rule 4vc): a returning client never gets the
// same work twice. Fixtures are labelled and invented; nothing is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dhashOfGray, dhashOfImage, hamming, PICTURE_DISTANCE }
  from './lib/phash.mjs';
import { addPiece, attachResults, summaryText, tokensOf, windowOf }
  from './lib/client-record.mjs';
import { freshAngle, freshProblems, noveltyProblems }
  from './lib/client-novelty.mjs';
import { barLines, NO_RESULTS, reportAgainstBar, winningFormats }
  from './lib/client-bar.mjs';
import { historyOf } from './lib/client-history.mjs';
import { clientNoveltyFaults } from './lib/client-novelty-gate.mjs';
import { orderContext } from './lib/order-context.mjs';
import { reviewTask } from './lib/make-concept.mjs';
import { fixtureClient, piece } from './lib/client-fixture.mjs';

const NOW = '2026-10-05';
const { dir, record } = fixtureClient();
const fresh = (o) => ({ id: 'n1', idea: 'a night market of dates',
  hook: 'Meet us after sunset', visualWorld: 'collage',
  heroDevice: 'cutout-portrait', pictures: [], ...o });

test('a repeated idea is refused with the earlier piece named', () => {
  const p = noveltyProblems([fresh({ idea: 'the first date of the harvest,'
    + ' as a countdown' })], record, NOW);
  assert.equal(p.length, 1);
  assert.match(p[0], /same big idea/);
  assert.match(p[0], /earlier piece p1 \(2026-09-10, instagram/);
});

test('a repeated hook is refused', () => {
  const p = noveltyProblems([fresh({ hook: 'Forty days until the first '
    + 'date drops!' })], record, NOW);
  assert.match(p.join(), /same hook/);
});

test('a near-identical picture is refused, a different one passes', () => {
  const near = noveltyProblems([fresh({ pictures: [{ name: 'new-a',
    hash: '00ff00ff00ff01ff' }] })], record, NOW);
  assert.match(near.join(), /picture new-a is near-identical to frame-a/);
  assert.match(near.join(), /1 of 64 hash bits/);
  const far = noveltyProblems([fresh({ pictures: [{ name: 'new-b',
    hash: 'a5a5a5a5a5a5a5a5' }] })], record, NOW);
  assert.deepEqual(far, []);
});

test('a repeated visual world or hero device is refused', () => {
  const p = noveltyProblems([fresh({ visualWorld: 'film',
    heroDevice: 'photograph' })], record, NOW);
  assert.match(p.join(), /visual world "film"/);
  assert.match(p.join(), /hero device "photograph"/);
});

test('a winning format may be used again; copy may not', () => {
  assert.equal(winningFormats(record).instagram, 'reel-15s');
  const ok = noveltyProblems([fresh({ format: 'reel-15s' })], record, NOW);
  assert.deepEqual(ok, []);
  const copy = piece({ id: 'p3', date: '2026-09-20', copy: 'Taste the '
    + 'first harvest of the season before anyone else does',
  visualWorld: '3d', heroDevice: 'looping-motion' });
  const r = addPiece(record, copy);
  const p = noveltyProblems([fresh({ copy: copy.copy })], r, NOW);
  assert.match(p.join(), /same copy/);
});

test('looks older than 12 months are counted, ideas still compared', () => {
  const old = addPiece({ version: 1, pieces: [] }, piece({ id: 'o1',
    date: '2025-01-05' }));
  const looks = noveltyProblems([fresh({ visualWorld: 'film',
    idea: 'something else entirely' })], old, NOW);
  assert.deepEqual(looks, []);
  const idea = noveltyProblems([fresh({ idea: piece().idea })], old, NOW);
  assert.match(idea.join(), /same big idea/);
});

test('the gate reads the order\'s client record', () => {
  const order = { clientRecord: { dir, asOf: NOW } };
  const bad = [{ id: 'c1', distinct: { idea: piece().idea,
    visualWorld: 'collage', heroDevice: 'cutout-portrait' },
  headline: 'Another line' }];
  assert.match(clientNoveltyFaults(order, bad).join(), /same big idea/);
  assert.deepEqual(clientNoveltyFaults({}, bad), []);
});

test('one fresh angle per order: a route the client never had', () => {
  const a = freshAngle(record);
  assert.ok(a.visualWorld && !['film', 'product-macro']
    .includes(a.visualWorld));
  assert.ok(a.heroDevice && !['video', 'photograph'].includes(a.heroDevice));
  const same = freshProblems([fresh({ visualWorld: 'film',
    heroDevice: 'video' })], record);
  assert.match(same.join(), /never had/);
  assert.deepEqual(freshProblems([fresh()], record), []);
});

test('the next brief states last figures and the target to beat', () => {
  const lines = barLines(record);
  assert.ok(lines.some((l) => /^instagram ctr: 1\.7\d% in 2026-09; target: /
    .test(l) && /above/.test(l)));
  assert.ok(lines.some((l) => /instagram cpc: .* target: below/.test(l)));
  const h = historyOf(record, NOW);
  assert.match(h, /Bar to beat/);
  assert.match(h, /Fresh angle \(never had/);
  assert.match(h, /Formats that won \(may be used again\): instagram: reel/);
});

test('with no results the brief says so; nothing is invented', () => {
  const none = addPiece({ version: 1, pieces: [] }, piece());
  assert.deepEqual(barLines(none), [NO_RESULTS]);
  assert.doesNotMatch(historyOf(none, NOW), /target: (above|below)/);
  assert.match(historyOf({ version: 1, pieces: [] }, NOW), /a new client/);
});

test('the monthly report compares against the bar', () => {
  const l = reportAgainstBar(record, { instagram: { ctr: 0.03, cpc: 2.5 },
    tiktok: { ctr: 0.01 } });
  assert.ok(l.some((x) => /instagram ctr: 3\.00% against .*: beaten/.test(x)));
  assert.ok(l.some((x) => /instagram cpc: 2\.5 against .*: not beaten/
    .test(x)));
  assert.ok(l.some((x) => /tiktok ctr: .*no earlier figure, no bar/.test(x)));
});

test('the summary is 12 months, newest first, under 1,500 tokens', () => {
  let r = { version: 1, pieces: [] };
  for (let i = 0; i < 80; i += 1) {
    const m = String(1 + (i % 12)).padStart(2, '0');
    r = addPiece(r, piece({ id: `x${i}`, date: `2025-${m}-${String(1 + (i
      % 27)).padStart(2, '0')}`, idea: `idea number ${i} about dates and `
      + 'the long story of the oasis harvest across many seasons' }));
  }
  const text = summaryText(r, NOW);
  assert.ok(tokensOf(text) <= 1500, `${tokensOf(text)} tokens`);
  assert.match(text, /older piece\(s\) counted, not listed/);
  const dates = text.split('\n').slice(1).map((l) => l.slice(0, 10));
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.ok(windowOf(r, NOW).recent.every((p) => p.date >= '2025-10-05'));
  assert.ok(tokensOf(historyOf(r, NOW)) <= 1500);
});

test('maker and reviewer read the same history in their context', () => {
  const order = { clientRecord: { dir, asOf: NOW }, intake: {},
    records: [] };
  const made = orderContext(order);
  const reviewed = reviewTask({}, undefined, undefined, '',
    orderContext(order));
  for (const t of [made, reviewed]) {
    assert.match(t, /Client history/);
    assert.match(t, /Forty days until the first date drops/);
    assert.match(t, /Bar to beat/);
  }
  assert.match(orderContext({ intake: {}, records: [] }),
    /Client history .*: none recorded/);
});

test('picture hashes: same picture near, unrelated far', async () => {
  const sharp = (await import('node:module')).createRequire(new URL(
    '../packages/asset-pipe/package.json', import.meta.url))('sharp');
  const grad = (f) => Buffer.from(Array.from({ length: 64 * 64 }, (_, i) => f(
    i % 64, Math.floor(i / 64))));
  const mk = (f) => sharp(grad(f), { raw: { width: 64, height: 64,
    channels: 1 } }).png().toBuffer();
  const a = await dhashOfImage(await mk((x, y) => (x * 3 + y) % 256));
  const b = await dhashOfImage(await mk((x, y) => Math.min(255,
    (x * 3 + y) % 256 + 6)));
  const c = await dhashOfImage(await mk((x, y) => (x * y * 7) % 256));
  assert.ok(hamming(a, b) <= PICTURE_DISTANCE);
  assert.ok(hamming(a, c) > PICTURE_DISTANCE);
  assert.equal(hamming(a, a), 0);
  assert.throws(() => dhashOfGray([1, 2]), /grey values/);
});

test('attachResults and addPiece keep the record whole', () => {
  assert.throws(() => addPiece(record, piece()), /already in/);
  assert.throws(() => addPiece(record, { id: 'z' }), /is empty/);
  assert.throws(() => attachResults(record, 'nope', {}), /not in the record/);
});
