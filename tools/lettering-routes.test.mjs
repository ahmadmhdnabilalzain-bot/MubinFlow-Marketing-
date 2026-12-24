// The drawn name in the made routes (LEDGER 5bd): asked for before any
// picture is paid, and never replaced by typed text in a lockup or kit.
import { weightFaults } from './lib/lettering-weight.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/logo-tsx.mjs';
import { drawRoute, makeRoutes } from './lib/logo-routes.mjs';
import { identityOf } from './lib/logo-kit.mjs';
import { fitted } from './lib/lettering-route.mjs';
import { standInRoutes } from './lib/logo-standin-routes.mjs';
import { standInGuide, standInSymbols } from
  './lib/logo-symbol-sample.mjs';
import { cafeSheet } from './lib/logo-fixture.mjs';

const symbols = () => standInSymbols(standInGuide(fs.mkdtempSync(
  path.join(os.tmpdir(), 'letter-'))));
const make = (extra, set = standInRoutes(1), names = {}) => makeRoutes({
  brief: 'a cafe', name: 'Zaytoon Cafe', nameAr: 'مقهى زيتون',
  ask: async () => JSON.stringify(set), sector: 'hospitality',
  symbols: extra, ...names });

test('each made route carries its drawn names into its lockup',
  async () => {
    const r = await make(symbols());
    assert.equal(r.ok, true, r.problems?.join());
    for (const x of r.routes) {
      assert.equal(x.lettering.en.label, 'Zaytoon Cafe');
      assert.equal(x.lettering.ar.label, 'مقهى زيتون');
      assert.ok(x.svg.includes('<path'));
      assert.ok(!x.svg.includes('<text'));
    }
  });

test('a face with nothing to change is refused before any picture',
  async () => {
    const set = standInRoutes(1);
    set.routes[1].font = 'dm-serif';
    const ports = symbols();
    let paid = 0;
    const r = await make({ ...ports, picture: async (q) => { paid += 1;
      return ports.picture(q); } }, set);
    assert.equal(r.ok, false);
    assert.match(r.problems.join(), /dm-serif.*no drawn change/);
    assert.equal(paid, 0);
  });

test('without a lettering port no route is made', async () => {
  const r = await make({ ...symbols(), letter: undefined });
  assert.equal(r.ok, false);
  assert.match(r.problems.join(), /never typed/);
});

test('a kit is never built from a name that is not drawn', async () => {
  const [x] = (await make(symbols())).routes;
  const sheet = cafeSheet();
  assert.throws(() => identityOf({ ...x, lettering: undefined }, sheet),
    /not drawn/);
  assert.throws(() => identityOf(x, { ...sheet,
    tradeName: { en: 'Zaytoon Bakery', ar: sheet.tradeName.ar } }),
  /not the client's en name/);
  assert.ok(drawRoute(x, 'Zaytoon Cafe').includes('<path'));
});

test('a face too heavy for the Arabic is refused before any picture',
  async () => {
    const set = standInRoutes(1);
    set.routes[2].font = 'bebas';
    let paid = 0;
    const ports = symbols();
    // a name whose Latin line still outweighs the heaviest Arabic
    const r = await make({ ...ports, picture: async (q) => { paid += 1;
      return ports.picture(q); } }, set,
    { name: 'Bustan', nameAr: 'بستان' });
    assert.equal(r.ok, false);
    assert.match(r.problems.join(), /bebas sits badly beside the Arabic/);
    assert.equal(paid, 0);
  });

test('the Arabic lettering face fits a set of three', async () => {
  const fit = [];
  for (const f of ['inter', 'poppins', 'bebas', 'archivo']) {
    if (!(await weightFaults(f, { en: 'Sama', ar: 'سما' })).length) {
      fit.push(f);
    }
  }
  assert.ok(fit.length >= 3, `only ${fit}`);
});

const marked = { mark: 'quarter-split', font: 'inter', layout: 'side',
  palette: { ground: '#ffffff', ink: '#14233c', primary: '#2a9d8f',
    secondary: '#888888', accent: '#cccccc' } };

test('5bd: a route without a symbol never sets the name in a font',
  async () => {
    const sheet = cafeSheet();
    assert.throws(() => identityOf(marked, sheet), /not drawn \(5bd\)/);
    assert.throws(() => drawRoute(marked, sheet.tradeName.en), /5bd/);
    const got = await fitted(marked, sheet,
      { letter: symbols().letter });
    assert.equal(got.ok, true, got.faults?.join());
    const { wordmark } = identityOf(got.route, sheet);
    for (const w of Object.values(wordmark)) {
      assert.ok(w.d && !w.text && !w.font, JSON.stringify(w));
    }
    const svg = drawRoute(got.route, sheet.tradeName.en);
    assert.ok(svg.includes('<path') && !svg.includes('<text'));
  });

test('5bd: with no lettering wired that road is shut', async () => {
  const got = await fitted(marked, cafeSheet(), {});
  assert.equal(got.ok, false);
  assert.match(got.faults.join(), /never typed/);
});
