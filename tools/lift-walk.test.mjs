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

for (const mode of ['hard', 'silent']) {
  test(`both seats ${mode}: no road ends a talk lifted`, async (t) => {
    const unreached = [];
    for (const id of ROADS) {
      const { talks, asked } = await walk(id, mode);
      assert.deepEqual(talks.filter((x) => x?.lifted === true), [], id);
      if (!asked) unreached.push(id);
    }
    // its stand-in manager never says "stands" on a refusal
    t.diagnostic(`not reached by the walk: ${unreached.join(', ')}`);
    assert.ok(unreached.length < ROADS.length, 'no road was reached');
  });
}

const files = fs.readdirSync(`${ROOT}tools/lib`).filter((f) => f.endsWith(
  '.mjs') && !f.endsWith('testkit.mjs'));
const using = (re) => files.filter((f) => re.test(fs.readFileSync(
  `${ROOT}tools/lib/${f}`, 'utf8').replace(/^\s*(\/\/|\/\*\*|\*).*$/gm, '')))
  .sort();

test('only the shared function sets a lift', () => {
  assert.deepEqual(using(/\blifted\s*:\s*(true|false|got)|\.lifted\s*=\s*(true|false|got)/),
    ['lift-ask.mjs', 'talks.mjs']);
  assert.deepEqual(using(/\bliftAsk\(/), ['lift-ask.mjs', 'talk-seats.mjs']);
  assert.deepEqual(using(/\bsecondLook\(/), ['lift-second.mjs',
    'media-talk.mjs', 'people-talk.mjs', 'picture-talk.mjs']);
  assert.deepEqual(using(/\b(mayLift|cannotLift)\(/), ['may-lift.mjs',
    'media-talk.mjs', 'people-talk.mjs', 'picture-talk.mjs']);
});
