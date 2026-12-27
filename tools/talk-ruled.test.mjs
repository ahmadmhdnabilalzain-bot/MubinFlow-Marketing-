// A ruling that the work does not stand, planted on every talk a probe
// runs: the maker is handed the ruling's own words, and a maker that
// changes nothing leaves the talk not acted. A file with a ruled talk that
// no planted ruling reaches has no case, and fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { planted as run, ROOT, rows } from './lib/talk-rows.mjs';
import { ruledSites } from './lib/talk-ruled-sites.mjs';
import { waitFaults } from './lib/talk-waits.mjs';

async function all(mode, ids = rows()) {
  const out = [];
  const queue = [...ids];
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

// a road whose takes are all spent has no maker to hand a ruling to until
// a person releases it: it names the test that walks that release
const RELEASED = JSON.parse(fs.readFileSync(path.join(ROOT,
  'tools/talk-waits.json'), 'utf8')).filter((w) => w.release);

test('every ruled channel shows its maker the ruling', async () => {
  assert.deepEqual((await changed).filter((r) => r.ruled && !r.reached
    && !r.talk?.acted && !RELEASED.some((w) => w.id === r.id))
    .map(where), []);
  for (const w of RELEASED) {
    assert.match(fs.readFileSync(path.join(ROOT, w.release), 'utf8'),
      /the maker got the words of the ruling/, w.id);
  }
});

test('no ruling asks a change that nothing starts', async () => {
  const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  // a road that waits is run again with a maker that gives new work
  const first = await changed;
  const fresh = await all('fresh', first.filter((r) => r.ruled
    && !r.talk?.acted).map((r) => r.id));
  const started = new Map(fresh.filter((r) => r.talk?.acted)
    .map((r) => [r.id, r]));
  const got = first.map((r) => started.get(r.id) ?? r);
  assert.deepEqual(waitFaults(got, JSON.parse(read(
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
