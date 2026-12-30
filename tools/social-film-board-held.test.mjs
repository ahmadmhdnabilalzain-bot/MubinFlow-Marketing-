// The film board's `script` and `mend` over a talk that lacks its
// confirmation say so and end as a held step does, run as the real command.
// No model is called: the talk is silent-held, so nothing is asked.
import { jobTalks } from './lib/had-testkit.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { after, test } from 'node:test';
import { settleScript } from './lib/social-film-talk.mjs';

const root = path.resolve(import.meta.dirname, '..');
const order = `test-film-held-${process.pid}`;
const home = path.join(root, 'jobs', order);
after(() => fs.rmSync(home, { recursive: true, force: true }));

const BRIEF = { business: 'Kestrel Bakery', offer: 'Bread for cafes' };
const SCRIPT = { caption: 'Bread by 6.', shots: [] };

/** A script.json whose talk the writer never confirms. */
async function heldScript() {
  const got = { talks: jobTalks(), script: SCRIPT, base: '' };
  const ask = async ({ task }) => {
    if (task.includes('Confirm or not')) {
      return { text: '{"settled":false,"words":"Say the hour."}' };
    }
    if (task.includes('the manager above both')) {
      return { text: '{"stands":true,"words":"Film it."}' };
    }
    return { text: task.includes('"confirmed"') ? '' : 'It says the hour.' };
  };
  await settleScript({ ask, got, brief: BRIEF,
    write: async () => JSON.stringify(SCRIPT),
    door: async (_step, _role, fn) => fn() }).catch(() => {});
  return got;
}

// the hold's own test override: an open hold in a file of this test
const hold = path.join(home, 'hold.json');
const run = (verb) => spawnSync(process.execPath, ['--import', 'tsx',
  path.join(root, 'tools/social-film-board.mjs'), verb, order, 'p1'],
{ cwd: root, encoding: 'utf8', timeout: 120_000,
  env: { ...process.env, MF_JUDGING_HOLD_FILE: hold } });

test('script and mend say the talk is held and end as held', async () => {
  const dir = path.join(home, 'work', 'p1');
  const facts = path.join(home, 'records', 'social-facts');
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(facts, { recursive: true });
  fs.writeFileSync(path.join(facts, 'v1.json'),
    JSON.stringify({ value: { brief: BRIEF } }));
  fs.writeFileSync(hold, JSON.stringify({ held: false, needs: [] }));
  const got = await heldScript();
  assert.ok(got.talks.length, 'the fixture has its talk');
  fs.writeFileSync(path.join(dir, 'script.json'), JSON.stringify(got));
  for (const verb of ['mend', 'script']) {
    const r = run(verb);
    assert.match(r.stderr + r.stdout, /film-script#1.*not confirmed/s, verb);
    assert.equal(r.status, 1, `${verb}: ${r.stderr.slice(-600)}`);
  }
});
