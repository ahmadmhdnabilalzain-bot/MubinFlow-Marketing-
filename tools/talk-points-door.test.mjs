// Every app file that asks a seat for a ruling or its "I have it" hands
// the seat's points to the door, and every place the app files a talk
// holds its turns to the points (org/talk-content.json). The refusals are
// run in the marketing package's talk-points-row and talk-filing tests.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = new URL('..', import.meta.url).pathname;
const channels = JSON.parse(fs.readFileSync(
  `${ROOT}org/talk-channels.json`, 'utf8')).channels;

/** Files that call the door's seats but build none: they pass them on. */
const PASSES = ['talks-gate-take-up.ts'];

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sources = (dir) => fs.readdirSync(path.join(ROOT, dir),
  { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.ts')).map((f) => `${dir}/${f}`);
const app = () => fs.readdirSync(path.join(ROOT, 'packages'))
  .filter((p) => fs.existsSync(path.join(ROOT, 'packages', p, 'src')))
  .flatMap((p) => sources(`packages/${p}/src`))
  .filter((f) => !f.startsWith('packages/contract/'));

/** A file that asks a ruling seat and never reads its points. */
export const unguarded = (text) => /\bmarketingRuling\(/.test(text)
  && !/\bpoints\b|marketingPointsIn|receiptOf|rulingOf|parseReceipt/
    .test(text);

test('every ruling seat of the app hands its points to the door', () => {
  const sites = channels.flatMap((c) => c.sites ?? [])
    .filter((f) => f.startsWith('packages/'));
  const files = [...new Set([...sites, ...app()])]
    .filter((f) => !PASSES.includes(path.basename(f)));
  assert.deepEqual(files.filter((f) => unguarded(read(f))), []);
});

test('a planted seat that drops the points goes red', () => {
  assert.equal(unguarded(
    'have: marketingRuling(async () => ({ confirmed: true, words }))'),
  true);
});

test('every model door of the app adds the points asked', () => {
  const doors = app().filter((f) => /marketingModelNow\(/.test(read(f)));
  // the SDK session takes its task from the door session above it; the
  // runner only picks the model and hands its task to that session
  const sends = ['sdk-session.ts', 'runner/src/runner.ts'];
  const bare = doors.filter((f) => !sends.some((x) => f.endsWith(x))
    && !/marketingPointsNow\(/.test(read(f)));
  assert.ok(doors.length >= 4);
  assert.deepEqual(bare, []);
});

/** Where the live app files a talk, and what holds it to the points. */
const FILED = [
  ['packages/host-prod/src/build.ts',
    /store: marketingPointedStore\(pg\.ports\.store\)/],
  ['packages/host-prod/src/build.ts',
    /joinPointsSeat\(env, pg\.ports\.store\)/],
  ['packages/host-prod/src/kv.ts', /marketingPointedRecords\(/],
  ['packages/worker-service/src/records.ts',
    /return marketingPointedRecords\(records\)/],
  ['packages/engine/src/marketing/talk-verdict.ts',
    /marketingTalkFiledWhole\(t, filed\.get\(t\.id\)\)/],
];
/** The app's talk shelves: each keeps through one of the places above. */
const SHELVES = [
  'packages/engine/src/marketing/talk-verdict.ts',
  'packages/marketing/src/marketing/services/talks-n.ts',
  'packages/worker-service/src/ads-signature.ts',
];
export const isShelf = (text) => text.includes('MarketingTalkShelf')
  && /\bclaim: *(async )?\(/.test(text);

test('every place the app files a talk asks for its points', () => {
  assert.deepEqual(FILED.filter(([f, re]) => !re.test(read(f))), []);
});

test('a channel with a shelf of its own is red by name', () => {
  assert.deepEqual(app().filter((f) => isShelf(read(f))
    && !SHELVES.includes(f)), []);
  assert.equal(isShelf('(): MarketingTalkShelf => ({ claim: (k) => 1 })'),
    true);
});
