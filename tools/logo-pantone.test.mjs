// A Pantone for every colour the drawn mark uses is asked for before the
// client sees a route; it is shown only as a suggestion to confirm, a
// missing one leaves its row out, and none is ever made up.
import assert from 'node:assert/strict';
import test from 'node:test';
import { cafeSheet } from './lib/logo-fixture.mjs';
import { drawnSample } from './lib/lettering-sample.mjs';
import { colourRows, colourSheet, markColours, onlyPantone,
  pantoneProblems, SUGGESTED } from './lib/logo-pantone.mjs';
import { guidePage } from './lib/logo-guide.mjs';
import { makeKit, slugOf } from './lib/logo-kit.mjs';
import { kitBanFaults } from './lib/logo-ban-adapter.mjs';
import { drawRoute } from './lib/logo-routes.mjs';
import { standInSpec } from './lib/logo-standin-routes.mjs';

const route = (mark) => ({ mark, font: 'inter', layout: 'side',
  palette: { ground: '#ffffff', ink: '#111111', primary: '#2a9d8f',
    secondary: '#888888', accent: '#cccccc' } });

test('every colour of a several-colour mark is asked for', () => {
  const r = route('date-palm');
  const colours = markColours(r);
  assert.ok(colours.includes('#888888'), colours.join());
  const primaryOnly = { ...r, spec: { '#2a9d8f': {
    pantone: 'PANTONE 327 C' } } };
  assert.equal(pantoneProblems(primaryOnly).length, colours.length - 1);
  assert.match(pantoneProblems(primaryOnly).join(), /#888888/);
  assert.deepEqual(pantoneProblems({ ...r, spec: standInSpec(r) }), []);
});

test('upper-case keys count; a malformed or old one does not', () => {
  const r = route('date-palm');
  const upper = Object.fromEntries(Object.entries(standInSpec(r))
    .map(([k, v]) => [k.toUpperCase(), v]));
  assert.deepEqual(pantoneProblems({ ...r, spec: upper }), []);
  const bad = Object.fromEntries(markColours(r).map((h) => [h,
    { pantone: 'a nice teal' }]));
  assert.equal(pantoneProblems({ ...r, spec: bad }).length,
    markColours(r).length);
  const changed = { ...r, spec: standInSpec(r),
    palette: { ...r.palette, primary: '#3a0ca3' } };
  assert.match(pantoneProblems(changed).join(), /#3a0ca3/);
});

test('only missing references count as such; any other fault does not', () => {
  const asked = pantoneProblems(route('date-palm'))
    .map((p) => `route 1: ${p}`);
  assert.ok(asked.length > 1);
  assert.equal(onlyPantone(asked), true);
  assert.equal(onlyPantone([...asked, 'route 2: face not offered']), false);
});

test('shown as a suggestion to confirm; a missing one is left out', () => {
  const rows = colourRows(['#2a9d8f', '#888888'],
    { '#2a9d8f': { pantone: 'PANTONE 327 C' } });
  const text = colourSheet(rows);
  assert.ok(text.includes(`PANTONE 327 C (${SUGGESTED})`));
  assert.equal(text.match(/PANTONE/g).length, 1);
  for (const lang of ['en', 'ar']) {
    assert.ok(guidePage(lang, 'Z').includes(SUGGESTED), lang);
  }
});

test('a date-palm kit meets the Pantone gate on all its colours',
  { timeout: 240_000 }, async () => {
    const sheet = cafeSheet();
    const r = drawnSample(route('date-palm'), sheet);
    r.spec = standInSpec(r);
    r.svg = drawRoute(r, sheet.tradeName.en);
    const kit = await makeKit(r, sheet);
    const faults = await kitBanFaults(kit.files, r, sheet,
      slugOf(sheet.tradeName.en));
    assert.deepEqual(faults.filter((f) => f.startsWith('ban-74')), []);
    const colours = kit.files.find((f) => f.path
      === 'logo/print-colours.txt').bytes.toString();
    assert.ok(colours.includes(SUGGESTED));
  });
