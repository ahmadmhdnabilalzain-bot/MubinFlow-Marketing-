// The ports of one logo order (4ty, 4ts): the route writer runs the
// five-step loop with the order's context, and a held loop is no answer.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/logo-tsx.mjs';
import { orderFileOf, orderPorts, routeWriter } from
  './lib/logo-ports-order.mjs';
import { cafeBrief, cafeSheet } from './lib/logo-fixture.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'oports-'));

test('the order file holds the client\'s brief for every call', () => {
  const file = orderFileOf(tmp(), cafeBrief, cafeSheet());
  const o = JSON.parse(fs.readFileSync(file, 'utf8'));
  const intake = JSON.parse(fs.readFileSync(o.intake.file, 'utf8'));
  assert.equal(intake.brief.feel, cafeBrief.feel);
});

test('a draft the review holds is not a set of routes', async () => {
  const write = routeWriter({ job: 'j', orderFile: orderFileOf(tmp(),
    cafeBrief, cafeSheet()), generate: async () => ({ held: true }) });
  await assert.rejects(write('Make set 1'), /review held/);
});

test('the seats refuse while judging is held', async () => {
  const p = orderPorts({ dir: tmp(), job: 'logo-l1', brief: cafeBrief,
    sheet: cafeSheet() });
  await assert.rejects(p.readBack(Buffer.from('x')), /judging is held/);
  await assert.rejects(p.seatAsk({ seat: 'creative-director' }, {}),
    /judging is held/);
  await assert.rejects(p.symbols.judge({ idea: {}, rubric: 'r' }),
    /judging is held/);
});
