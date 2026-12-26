// Every road of the talk walk (talk-probes) with the two seats of a "stands"
// naming a hard fault, or silent: no talk may end lifted. And no caller
// decides a lift around the shared function.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { seatsSay } from './lib/had-testkit.mjs';
import { probeFile } from './lib/talk-channels.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const LIST = JSON.parse(fs.readFileSync(`${ROOT}org/talk-channels.json`,
  'utf8'));
const ROADS = LIST.channels.filter((r) => r.built
  && fs.existsSync(probeFile(ROOT, r.id))).map((r) => r.id);

/** What a probe's talks say of a lift; a road that stops has lifted none. */
async function walk(id, mode) {
  Object.assign(seatsSay, { mode, asked: 0 });
  try {
    const probe = (await import(probeFile(ROOT, id))).default;
    const got = await probe();
    return { talks: [got?.confirmed, got?.third], asked: seatsSay.asked };
  } catch {
    return { talks: [], asked: seatsSay.asked };
  } finally {
    seatsSay.mode = undefined;
  }
}

/** Who may take a finding back on a road; every other road: the two shared
 * seats, and where they cannot be asked, nobody. */
const WHO = {
  'rule-read': 'its own reader alone (ruling 7)',
  'film-bar': 'its own judge: no ruling lifts the bar',
  'cards-drop': '"does not stand" lifts there, never "stands"',
};

for (const mode of ['hard', 'silent']) {
  test(`both seats ${mode}: every "stands" is held on every road`,
    async (t) => {
      const unasked = [];
      for (const id of ROADS) {
        const { talks, asked } = await walk(id, mode);
        const stood = talks.filter((x) => x?.state === 'confirmed'
          && x.stands === true && !WHO[id]);
        assert.deepEqual(stood.filter((x) => x.lifted !== false), [], id);
        if (!asked) unasked.push(id);
      }
      // no seat was put a question there: the road holds without one
      t.diagnostic(`held without a question: ${unasked.join(', ')}`);
      assert.ok(unasked.length < ROADS.length, 'no road was reached');
    });
}

for (const id of Object.keys(WHO)) {
  test(`${id} is on the walk`, () => assert.ok(ROADS.includes(id)));
}

const files = fs.readdirSync(`${ROOT}tools/lib`).filter((f) => f.endsWith(
  '.mjs') && !f.endsWith('testkit.mjs'));
const using = (re) => files.filter((f) => re.test(fs.readFileSync(
  `${ROOT}tools/lib/${f}`, 'utf8').replace(/^\s*(\/\/|\/\*\*|\*).*$/gm, '')))
  .sort();

test('only the shared function sets a lift', () => {
  const sets = /\blifted\s*(:|=)\s*(true|false|got)/;
  assert.deepEqual(using(sets),
    ['lift-ask.mjs', 'talks.mjs']);
  assert.deepEqual(using(/\bliftAsk\(/), ['lift-ask.mjs', 'talk-seats.mjs']);
  assert.deepEqual(using(/\b(mayLift|cannotLift)\(/), ['brief-arabic-make.mjs',
    'may-lift.mjs']);
});
