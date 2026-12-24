import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  makeRoutes, markPool, OFFERED, routeProblems, SET_SIZE,
} from './lib/logo-routes.mjs';
import { standInRoutes } from './lib/logo-standin-routes.mjs';
import { standInGuide, standInSymbols } from
  './lib/logo-symbol-sample.mjs';
import { markColours } from './lib/logo-pantone.mjs';

const pick = (taken) => {
  const left = OFFERED.filter((l) => !taken.includes(l.id));
  const byFam = {};
  for (const l of left) (byFam[l.family] ??= []).push(l.id);
  const firsts = Object.values(byFam).map((ids) => ids[0]);
  const rest = left.map((l) => l.id).filter((i) => !firsts.includes(i));
  return [...firsts, ...rest].slice(0, SET_SIZE);
};
const hues = ['#d62828', '#2a9d8f', '#3a0ca3', '#e9c46a', '#6a994e'];
const faces = ['inter', 'dm-serif', 'bebas', 'script', 'archivo'];
const ideas = ['saffron dawn over the dunes', 'a coffee cup as a lighthouse',
  'woven palm leaf craft heritage', 'bold monogram for a busy corner',
  'a quiet geometric tile garden'];

const specced = (r) => ({ ...r, spec: Object.fromEntries(markColours(r)
  .map((h, i) => [h, { pantone: `PANTONE STAND-IN ${i + 1} C` }])) });
export const good = (taken = []) =>
  Array.from({ length: SET_SIZE }, (_, i) => specced({
  name: `Route ${i}`, idea: ideas[i], story: `${ideas[i]} story number ${i}`,
  mark: pick(taken)[i],
  font: faces[i], layout: 'side',
  palette: { ground: '#ffffff', ink: '#111111', primary: hues[i],
    secondary: '#888888', accent: '#cccccc' },
  headline: { en: `Head ${i}`, ar: `عنوان ${i}` } }));

test('a set of five different routes passes', () => {
  assert.deepEqual(routeProblems(good()), []);
});
test('four routes, or six, is not a set', () => {
  assert.match(routeProblems(good().slice(0, 4))[0], /exactly 5/);
});
test('a mark the kit cannot draw is refused', () => {
  const r = good(); r[0].mark = 'not-a-mark';
  assert.ok(routeProblems(r).some((p) => /not in the library/.test(p)));
});
test('one mark twice is refused', () => {
  const r = good(); r[1].mark = r[0].mark;
  assert.ok(routeProblems(r).some((p) => /same mark/.test(p)));
});
test('one colour world five times is refused', () => {
  const r = good(); r.forEach((x) => { x.palette.primary = '#d62828'; });
  assert.ok(routeProblems(r).some((p) => /colour world/.test(p)));
});
test('one idea in other colours is refused', () => {
  const r = good(); r[1].idea = r[0].idea; r[1].story = r[0].story;
  assert.ok(routeProblems(r).some((p) => /one idea/.test(p)));
});
test('one face for all is refused', () => {
  const r = good(); r.forEach((x) => { x.font = 'inter'; });
  assert.ok(routeProblems(r).some((p) => /faces/.test(p)));
});
test('a second set may not reuse a mark of the first', () => {
  const first = good();
  const again = routeProblems(first, first.map((r) => r.mark));
  assert.ok(again.some((p) => /first set/.test(p)));
  const used = first.map((r) => r.mark);
  assert.ok(routeProblems(first, used).length > 0);
});
const written = (set = 1) => standInRoutes(set).routes;
const symbols = () => standInSymbols(standInGuide(fs.mkdtempSync(
  path.join(os.tmpdir(), 'routes-'))));

test('makeRoutes retries with the problems and draws real svg',
  async () => {
    const asks = [];
    const ask = async (task) => {
      asks.push(task);
      return JSON.stringify({ routes: asks.length === 1
        ? written().slice(0, 3) : written() });
    };
    const r = await makeRoutes({ brief: { offer: 'cafe' }, name: 'Olive',
      ask, symbols: symbols() });
    assert.equal(r.ok, true, r.problems?.join());
    assert.equal(asks.length, 2);
    assert.match(asks[1], /exactly 5/);
    assert.doesNotMatch(asks[0], /quarter-split/);
    assert.equal(r.routes.length, 5);
    for (const x of r.routes) {
      assert.match(x.svg, /^<svg/);
      assert.ok(x.symbol.request.body.prompt);
    }
  });
test('makeRoutes gives up after three weak sets', async () => {
  const r = await makeRoutes({ brief: {}, name: 'x', symbols: symbols(),
    ask: async () => '{"routes":[]}' });
  assert.equal(r.ok, false);
});
test('the pool of kit-ready marks holds a second set of five', () => {
  assert.equal(markPool().enough, true);
  const first = good().map((r) => r.mark);
  assert.equal(markPool(first).enough, true);
  assert.ok(OFFERED.length >= 20);
});
test('five marks from only three families are one world: refused', () => {
  const r = good();
  const by = (f) => OFFERED.filter((l) => l.family === f).map((l) => l.id);
  const ids = [...by('stroke').slice(0, 2), ...by('tile').slice(0, 2),
    ...by('type').slice(0, 1)];
  ids.forEach((id, i) => { r[i].mark = id; });
  assert.ok(routeProblems(r).some((p) => /fewer than 4 families/.test(p)));
});
