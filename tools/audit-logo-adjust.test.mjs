// The client's words about a logo route are answered by a changed route:
// a reply that holds no route, or is not JSON, is asked again and never
// counts as the adjustment. A stand-in answers; nothing is paid.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { makers, orderStore } from './lib/logo-run.mjs';
import { standInSpec } from './lib/logo-standin-routes.mjs';

const ROUTE = { id: 's1-r1', name: 'Palm', idea: 'a palm', story: 'roots',
  mark: 'date-palm', font: 'inter', layout: 'side',
  headline: { en: 'Grow', ar: 'ازدهر' }, palette: { ground: '#fbf8f1',
    ink: '#1f2a1c', primary: '#556b2f', secondary: '#c8a24a',
    accent: '#8b3a2b' } };
ROUTE.spec = standInSpec(ROUTE);

function store() {
  const st = orderStore(fs.mkdtempSync(path.join(os.tmpdir(), 'logo-')));
  st.put('sets.json', [{ set: 1, routes: [ROUTE] }]);
  st.put('pick.json', { concept: ROUTE.id });
  st.put('sheet.json', { sector: 'hospitality' });
  fs.writeFileSync(path.join(st.dir, 'feedback.txt'), 'A stacked layout.');
  return st;
}

test('a reply without a route is asked again', async () => {
  const replies = ['I will look at it.', '{"note":"done"}',
    '{"route":{"layout":"stack"}}'];
  const st = store();
  const r = await makers({ st, ask: async () => replies.shift() })
    .adjust('c', 'o');
  assert.deepEqual(r, { ok: true });
  assert.equal(st.get('overrides.json')[ROUTE.id].layout, 'stack');
});

test('three replies without a route fail and change nothing', async () => {
  const st = store();
  const r = await makers({ st, ask: async () => '{}' }).adjust('c', 'o');
  assert.equal(r.ok, false);
  assert.match(r.message, /no route/);
  assert.equal(st.get('overrides.json', null), null);
});

test('a changed colour is asked for its reference again', async () => {
  const green = { ...ROUTE.palette, primary: '#2a9d8f' };
  const replies = [{ palette: green },
    { palette: green, spec: standInSpec({ ...ROUTE, palette: green }) }]
    .map((route) => JSON.stringify({ route }));
  const asked = [];
  const r = await makers({ st: store(), ask: async (q) => {
    asked.push(q); return replies.shift(); } }).adjust('c', 'o');
  assert.deepEqual(r, { ok: true });
  assert.match(asked[1], /"#2a9d8f" a Pantone reference/);
});
