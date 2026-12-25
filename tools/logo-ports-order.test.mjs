// The ports of one logo order (4ty, 4ts): the route writer runs the
// five-step loop with the order's context, and a held loop is no answer.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/logo-tsx.mjs';
import { gateJob, orderFileOf, orderPorts, routeWriter } from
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

test('the gateway takes the job number of an order\'s calls', async () => {
  const { gatedCommand, withUsage, writeOrderId } =
    await import('./lib/usage.mjs');
  const { writeSignedBrief } = await import('./lib/logo-run.mjs');
  const dir = tmp();
  const job = gateJob('logo-l1');
  writeOrderId(dir, 'logo-l1');
  // an order's call also wants its signed brief (the door)
  writeSignedBrief(dir, 'logo-l1', cafeBrief, 'Salma', '2026-12-24');
  let ran = 0;
  // a stub stands for the model: nothing is sent or paid
  await withUsage({ job, dir, root: dir, step: 'logo-read-back', role:
    'quality-reviewer', service: 'logo-and-identity',
  actions: ['logo-mark'] }, () => gatedCommand({ provider: 'anthropic',
    model: 'claude-sonnet-5-6', actions: ['logo-mark'], query: 'x',
    askStep: 'read', estimateUsd: 0.01 }, async () => { ran++;
    return { text: '', costUsd: 0 }; }));
  assert.equal(ran, 1);
  assert.equal(gateJob('C-0001-J001'), 'C-0001-J001');
});
