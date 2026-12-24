// The client's words about a logo can change its symbol: the agent writes
// a new idea and it takes the same road as a first one (4qr, 5be). A
// stand-in picture maker answers; nothing is paid.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { makers, orderStore } from './lib/logo-run.mjs';
import { makeRoutes } from './lib/logo-routes.mjs';
import { standInRoutes } from './lib/logo-standin-routes.mjs';
import { standInGuide, standInIdea, standInSymbols } from
  './lib/logo-symbol-sample.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'redesign-'));
const symbols = () => standInSymbols(standInGuide(tmp()));
const made = await makeRoutes({ brief: {}, name: 'Olive',
  ask: async () => JSON.stringify(standInRoutes(1)), symbols: symbols(),
  sector: 'hospitality' });
assert.equal(made.ok, true, made.problems?.join());
const [ROUTE] = made.routes;

function store() {
  const st = orderStore(tmp());
  st.put('sets.json', [{ set: 1, routes: made.routes }]);
  st.put('pick.json', { concept: ROUTE.id });
  st.put('sheet.json', { sector: 'hospitality' });
  fs.writeFileSync(path.join(st.dir, 'feedback.txt'), 'Another symbol.');
  return st;
}

async function adjust(route, ports) {
  const st = store();
  const asked = [], pictures = [];
  const s = ports && { ...ports, picture: (q) => {
    pictures.push(q); return ports.picture(q); } };
  const r = await makers({ st, symbols: s, ask: async (q) => {
    asked.push(q); return JSON.stringify({ route }); } }).adjust('c', 'o');
  return { r, asked, pictures,
    now: st.get('overrides.json', {})[ROUTE.id] };
}

test('a new written idea gets a new symbol from a picture', async () => {
  const a = await adjust({ symbol: standInIdea(8) }, symbols());
  assert.deepEqual(a.r, { ok: true });
  assert.ok(a.pictures.length > 0);
  assert.equal(a.now.symbol.idea.subject, standInIdea(8).subject);
  assert.notEqual(a.now.symbol.master.d, ROUTE.symbol.master.d);
});

test('the agent is shown the idea, never the paths', async () => {
  const a = await adjust({ layout: 'stack' }, symbols());
  assert.match(a.asked[0], /stand-in flat shape number 0/);
  assert.ok(!a.asked[0].includes(ROUTE.symbol.master.d));
});

test('a change that leaves the symbol pays for no picture', async () => {
  const a = await adjust({ layout: 'stack' }, symbols());
  assert.deepEqual(a.r, { ok: true });
  assert.equal(a.pictures.length, 0);
  assert.equal(a.now.symbol.master.sha, ROUTE.symbol.master.sha);
});

test('paths sent by the agent are never taken', async () => {
  const forged = { ...ROUTE.symbol, master: { d: 'M0 0H9V9z' } };
  const a = await adjust({ symbol: forged, layout: 'stack' }, symbols());
  assert.equal(a.now.symbol.master.d, ROUTE.symbol.master.d);
});

test('a symbol like another route of the order is refused', async () => {
  const a = await adjust({ symbol: standInIdea(1) }, symbols());
  assert.equal(a.r.ok, false);
  assert.match(a.r.message, /looks like/);
  assert.equal(a.now, undefined);
});

test('no new symbol without a picture maker', async () => {
  const a = await adjust({ symbol: standInIdea(8) }, undefined);
  assert.equal(a.r.ok, false);
  assert.match(a.r.message, /picture/);
});
