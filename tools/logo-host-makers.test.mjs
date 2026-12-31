// The real makers behind a host's records (LEDGER 5be): what the client's
// screen reads is what the makers made. Stand-in designer and synthetic
// pictures; no model is called and nothing is paid.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { hostMakers } from './lib/logo-host-makers.mjs';
import { cafeBrief, cafeSheet } from './lib/logo-fixture.mjs';
import { standInRoutes } from './lib/logo-standin-routes.mjs';
import { standInGuide, standInSymbols } from
  './lib/logo-symbol-sample.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'hostmk-'));

function world(sheet) {
  const rows = new Map();
  const records = { get: async (a, k) => rows.get(`${a}|${k}`),
    put: async (a, k, v) => { rows.set(`${a}|${k}`, v); } };
  const events = [{ kind: 'intake' }, { kind: 'paid' }];
  const root = tmp();
  const m = hostMakers({ records, root, events: async () => events,
    sheetOf: async () => sheet ?? { ok: true, sheet: cafeSheet(),
      brief: cafeBrief },
    ports: () => ({ symbols: standInSymbols(standInGuide(root)),
      ask: async () => JSON.stringify(standInRoutes(1)) }) });
  return { m, records, events, root };
}

// The routes are drawn once and the two cases below share that order.
let drawn;
const routed = () => drawn ??= (async () => {
  const w = world();
  return { w, r: await w.m.routes('cafe', 'l1', 1) };
})();

test('the routes reach the client with their pictures', async () => {
  const { w, r } = await routed();
  assert.deepEqual(r, { ok: true });
  const work = await w.records.get('logo-work', 'cafe/l1');
  assert.equal(work.sets[0].concepts.length, 5);
  for (const c of work.sets[0].concepts) {
    assert.match(c.id, /^s1-r\d$/);
    assert.equal(c.standIn, undefined);
    assert.equal(c.picture.type, 'image/png');
    assert.equal(Buffer.from(c.picture.base64, 'base64')
      .subarray(1, 4).toString(), 'PNG');
  }
});

test('a missing fact is our fault and nothing is made', async () => {
  const w = world({ ok: false, missing: ['address', 'services'] });
  const r = await w.m.routes('cafe', 'l1', 1);
  assert.equal(r.ok, false);
  assert.match(r.message,
    /fault of our checklist, the intake lacks: address, services/);
  assert.equal(await w.records.get('logo-work', 'cafe/l1'), undefined);
});

test('an order cannot leave its own folder', async () => {
  const w = world();
  await assert.rejects(w.m.routes('..', 'l1', 1), /not an order/);
});

test('spending waits for payment', async () => {
  const w = world();
  w.events.pop();
  assert.equal((await w.m.maySpend('cafe', 'l1', 'routes')).ok, false);
});

test('the picked route becomes the kit and the zip the client gets',
  { timeout: 600_000 }, async () => {
    const { w } = await routed();
    w.events.push({ kind: 'picked', concept: 's1-r3' });
    const made = await w.m.kit('cafe', 'l1');
    assert.equal(made.ok, true, made.message);
    const work = await w.records.get('logo-work', 'cafe/l1');
    assert.ok(work.kitBin['logo/favicon.svg'],
      Object.keys(work.kitBin).slice(0, 5).join());
    const sent = await w.m.deliver('cafe', 'l1');
    assert.equal(sent.ok, true, sent.message);
    const z = await w.records.get('logo-delivery', 'cafe/l1');
    assert.equal(z.bytes, Buffer.from(z.base64, 'base64').length);
    assert.ok(z.paths.includes('logo/favicon.svg'));
  });

test('the rival logos of the intake go into the order\'s folder', async () => {
  const w = world({ ok: true, sheet: cafeSheet(), brief: cafeBrief,
    rivals: [{ name: '../x/Rival One.png', bytes: Buffer.from('png') }] });
  w.events.push({ kind: 'picked', concept: 'none' });
  await w.m.gates('cafe', 'l1').catch(() => {});
  assert.deepEqual(fs.readdirSync(path.join(w.root, 'cafe', 'l1',
    'rivals')), ['Rival-One.png']);
});
