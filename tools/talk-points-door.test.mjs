// Every app file that asks a seat for a ruling or its "I have it" hands
// the seat's points to the door, and every counted asking says which move
// it is or is named here as still open (org/talk-content.json).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = new URL('..', import.meta.url).pathname;
const channels = JSON.parse(fs.readFileSync(
  `${ROOT}org/talk-channels.json`, 'utf8')).channels;

/** Files that call the door's seats but build none: they pass them on. */
const PASSES = ['talks-gate-take-up.ts'];
/** Seats the door does not reach yet: the take-back question alone. */
const OPEN = ['team-talk.ts'];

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
    .filter((f) => ![...PASSES, ...OPEN].includes(path.basename(f)));
  assert.deepEqual(files.filter((f) => unguarded(read(f))), []);
});

test('a planted seat that drops the points goes red', () => {
  assert.equal(unguarded(
    'have: marketingRuling(async () => ({ confirmed: true, words }))'),
  true);
});

test('the engine asks each ruling and receipt under its move', () => {
  const engine = read('packages/engine/src/marketing/talk-verdict.ts');
  assert.match(engine, /now, keep, "ruling"\)/);
  assert.match(engine, /now, keep,\s*"receipt"\)/);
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
