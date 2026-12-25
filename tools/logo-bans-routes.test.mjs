// LEDGER 4ta in the logo order: the route maker offers no mark with a
// banned cliché tag (unless the sector is the named exception), refuses
// a route that uses one, records the sector, and the order refuses a
// sheet with no sector (ruling 8). Planted faults, real library marks.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makers, orderStore } from './lib/logo-run.mjs';
import { catalogueLines, makeRoutes, markPool, OFFERED, one,
  routeProblems } from './lib/logo-routes.mjs';
import { cleanMarks } from './lib/logo-ban-cliche.mjs';

const route = (mark) => ({ name: 'Name', idea: 'idea words', story: 'story '
  + 'words', mark, font: 'inter', layout: 'side', palette: { ground:
  '#ffffff', ink: '#111111', primary: '#336699', secondary: '#996633',
  accent: '#339966' }, headline: { en: 'Hello', ar: 'x y' } });

test('a route that uses a banned mark is refused for its sector', () => {
  const bad = one(route('north-star'), 0, 'hospitality');
  assert.ok(bad.some((p) => /ban-1 tag-sparkle/.test(p)), bad.join());
  assert.deepEqual(one(route('flourish'), 0, 'hospitality'), []);
  assert.deepEqual(one(route('north-star'), 0), [],
    'no sector given: the old behaviour for callers that name none');
});

test('only unbanned marks are offered to the agent', () => {
  const lines = catalogueLines('hospitality');
  assert.doesNotMatch(lines, /north-star|pixel-plus|arc-trio|leaf-duo/);
  assert.match(lines, /flourish/);
  assert.match(catalogueLines(), /north-star/);
});

test('the clean pool still makes a set; an exhausted one makes none',
  async () => {
    const pool = markPool([], 'hospitality');
    assert.equal(pool.enough, true);
    const clean = cleanMarks(OFFERED, 'hospitality').map((l) => l.id);
    assert.equal(pool.left, clean.length);
    assert.ok(clean.length < OFFERED.length, 'some marks are banned');
    // earlier sets used all but three clean marks: no set of five is left
    const earlier = clean.slice(0, clean.length - 3);
    assert.equal(markPool(earlier, 'hospitality').enough, false);
    // a new set no longer draws library marks (5be): without a picture
    // maker nothing is made and no agent is asked
    let asked = 0;
    const r = await makeRoutes({ brief: {}, name: 'N', sector: 'hospitality',
      earlier, ask: async () => { asked++; return ''; } });
    assert.equal(r.ok, false);
    assert.match(r.problems[0], /5be/);
    assert.equal(asked, 0);
  });

test('a set with a banned mark carries the ban in its problems', () => {
  const five = ['north-star', 'quarter-split', 'flourish', 'swash',
    'orange-loop'].map(route);
  five.forEach((r, i) => { r.palette.primary = ['#cc3333', '#33cc33',
    '#3333cc', '#cccc33', '#33cccc'][i]; r.idea = `idea ${i} unique${i}`;
  r.story = `story${i} other${i}`; r.font = ['inter', 'poppins',
    'dm-serif', 'bebas', 'archivo'][i]; });
  const p = routeProblems(five, [], 'hospitality');
  assert.ok(p.some((x) => x.includes('ban-1 tag-sparkle')), p.join('|'));
});

test('the order refuses a sheet that records no sector (ruling 8)',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-sector-'));
    const st = orderStore(dir);
    st.put('sheet.json', { tradeName: { en: 'N' } });
    st.put('brief.json', {});
    const m = makers({ st, ask: async () => '' });
    st.put('events.json', [{ kind: 'paid' }]);
    const r = await m.routes('c', 'o', 1);
    assert.equal(r.ok, false);
    assert.match(r.message, /sector/);
  });
