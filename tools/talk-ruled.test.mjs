// A ruling that the work does not stand, planted on every talk a probe
// runs: the maker is handed the ruling's own words, and a maker that
// changes nothing leaves the talk not acted. A file with a ruled talk that
// no planted ruling reaches has no case, and fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { ruledSites } from './lib/talk-ruled-sites.mjs';
import { waitFaults } from './lib/talk-waits.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const RUN = path.join(ROOT, 'tools/talk-probes/plant-run.mjs');
const IDS = JSON.parse(fs.readFileSync(path.join(ROOT,
  'org/talk-channels.json'), 'utf8')).channels
  .filter((r) => r.road === 'tools' && r.built && r.rounds !== 0)
  .map((r) => r.id);
// cases for ruled talks that no channel probe goes through
const CASES = ['approval-seats', 'arabic-gate', 'hand-over', 'talk-shelf',
  'carried', 'brief-arabic', 'preview', 'field-repair', 'ideas',
  'used'].map((n) => `ruled-${n}`);

const run = (id, mode) => new Promise((done) => execFile(process.execPath,
  ['--import', 'tsx', RUN, id], { cwd: ROOT, timeout: 600000,
    maxBuffer: 2 ** 26, env: { ...process.env, TALK_PLANT: mode } },
  (e, out) => {
    const line = /^PLANT (.*)$/m.exec(out ?? '')?.[1];
    done({ id, ...(line ? JSON.parse(line)
      : { ruled: 0, files: [], error: String(e) }) });
  }));

async function all(mode) {
  const out = [];
  const queue = [...IDS, ...CASES];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) out.push(await run(queue.shift(), mode));
  }));
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

const SITES = ruledSites(ROOT);
// the files that only run talks for others say nothing of which talk it was
const PLUMBING = /\/(talks|talk-ruling|talk-seat|talk-say|usage)\.mjs$/;
/** Where the talk of a probe's ruling is set up, file and line. */
const where = (r) => {
  const hit = SITES.filter((x) => r.files.includes(x.file));
  const own = hit.filter((x) => !PLUMBING.test(x.file));
  const sites = (own.length ? own : hit).map((x) => `${x.file}:${x.line}`);
  // else where the probe's ruling passed through
  return `${r.id} @ ${(sites.length ? sites : (r.at ?? []).filter((x) =>
    !PLUMBING.test(x.split(':')[0])).slice(0, 3)).join(' ') || '?'}`;
};

const changed = all('mark');
const same = all('same');

test('no talk is acted without its maker being handed the ruling',
  async () => {
    assert.deepEqual((await changed).filter((r) => !r.reached
      && r.talk?.stands === false && r.talk.acted).map(where), []);
  });

test('every ruled channel shows its maker the ruling', async () => {
  assert.deepEqual((await changed).filter((r) => r.ruled && !r.reached
    && !r.talk?.acted).map(where), []);
});

test('no ruling asks a change that nothing starts', async () => {
  const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.deepEqual(waitFaults(await changed, JSON.parse(read(
    'tools/talk-waits.json')), read), []);
});

test('a maker that changes nothing leaves the talk not acted', async () => {
  assert.deepEqual((await same).filter((r) => r.talk?.stands === false
    && r.talk.acted).map(where), []);
});

test('every ruled talk ends held when a seat repeats itself for ever',
  async () => {
    assert.deepEqual([...await changed, ...await same]
      .filter((r) => r.looped).map((r) => `${r.id}: ${r.calls} calls`), []);
  });

// a run that crashed or hung proves nothing
test('every ruled channel ends when its maker changes nothing', async () => {
  const unchanged = new Map((await same).map((r) => [r.id, r]));
  assert.deepEqual((await changed).filter((r) => r.ruled
    && !unchanged.get(r.id).ruled).map((r) => r.id), []);
});

test('every channel can be ruled on by its probe', async () => {
  assert.deepEqual((await changed).filter((r) => !r.ruled)
    .map((r) => `${r.id}${r.error ? `: ${r.error}` : ''}`), []);
});

test('every file with a ruled talk has a case', async () => {
  const reached = new Set((await changed).flatMap((r) => r.files));
  assert.deepEqual(SITES.filter((x) => !reached.has(x.file))
    .map((x) => `${x.file}:${x.line}`), []);
});
