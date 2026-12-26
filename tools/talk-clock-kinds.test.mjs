// Every kind of talk (org/talk-channels.json) is on exactly one of the two
// clocks, or named here with why it is on none. A new kind fails until it
// is placed.
//   tools: the order tools' clock (lib/talk-due.mjs, order-held.ts)
//   app: the app's clock, which reads the app's own talks
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const { channels } = JSON.parse(fs.readFileSync(new URL(
  '../org/talk-channels.json', import.meta.url), 'utf8'));

/** Kinds the engine files in job files, which the app never reads. */
const IN_JOB_FILES = { 'arabic-approve': 'tools/arabic-gate-clock.test.mjs' };
const NO_CLOCK = {
  'floor-judge': 'two homes: the app\'s floor judges are on the app clock, '
    + 'the beats\' shelf talks on the tools one; neither sees the other\'s',
  'floor-guide': 'written outside any order: no order to hold',
  'read-back': 'the channel goes in merge 3',
};

const clocks = (c) => [
  (c.gate === 'tools' || c.id in IN_JOB_FILES) && !(c.id in NO_CLOCK)
    && 'tools',
  c.gate !== 'tools' && !(c.id in IN_JOB_FILES) && !(c.id in NO_CLOCK)
    && 'app',
].filter(Boolean);

test('each kind of talk is on one clock, or named with why not', () => {
  const wrong = channels.filter((c) => clocks(c).length
    !== (c.id in NO_CLOCK ? 0 : 1)).map((c) => c.id);
  assert.deepEqual(wrong, []);
});

test('the app clock is given only kinds the app keeps', () => {
  const lost = channels.filter((c) => clocks(c).includes('app')
    && c.road !== 'app').map((c) => c.id);
  assert.deepEqual(lost, []);
});

test('each name here is a kind, and each job-file kind has its test', () => {
  const ids = new Set(channels.map((c) => c.id));
  assert.deepEqual([...Object.keys(NO_CLOCK), ...Object.keys(IN_JOB_FILES)]
    .filter((id) => !ids.has(id)), []);
  for (const file of Object.values(IN_JOB_FILES)) {
    assert.ok(fs.existsSync(new URL(`../${file}`, import.meta.url)), file);
  }
});

test('no app kind files its talks in a job folder', () => {
  const filed = /\b(talkShelf|onGateShelf|keepJson)\b/;
  const lost = channels.filter((c) => clocks(c).includes('app')
    && (c.sites ?? []).some((f) => f.startsWith('tools/')
      && filed.test(fs.readFileSync(new URL(`../${f}`, import.meta.url),
        'utf8')))).map((c) => c.id);
  assert.deepEqual(lost, []);
});
