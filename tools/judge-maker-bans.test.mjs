// 4vc, 5dt: the judge of a piece carries the same ban lists and owner
// rules as its maker, whole, and their usage lines record one hash.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gatedCommand, readUsage, withUsage, writeCap }
  from './lib/usage.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const TABLE = json('org/door-services.json').services;
const MODULES = json('org/model-door.json').modules;

/** The ban lists the door binds to a service, as filed. */
const bansOf = (service) => MODULES.filter((m) => TABLE[service]
  .includes(m.id) && /-bans(-\w+)?$/.test(m.id))
  .flatMap((m) => m.files).map((f) => fs.readFileSync(
    path.join(ROOT, f), 'utf8'));

/** One call through the gateway: what it carried and its usage line. */
async function call(root, job, role, step, service) {
  let carried;
  await withUsage({ job, root, role, step, service }, () => gatedCommand(
    { provider: 'anthropic', model: 'claude-sonnet-5-6',
      estimateUsd: 0.01 }, async (k) => {
      carried = k;
      return { costUsd: 0.001, units: {}, requestId: step, text: '{}' };
    }));
  const lines = readUsage(path.join(root, 'internal', job));
  return { carried, line: lines.find((l) => l.requestId === step) };
}

test('a piece\'s judge carries its maker\'s ban lists, one hash', async () => {
  for (const service of ['website', 'social-content', 'social-campaigns',
    'logo-and-identity']) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jmb-'));
    const job = 'INT-jmb';
    fs.mkdirSync(path.join(root, 'internal', job), { recursive: true });
    writeCap(path.join(root, 'internal', job), 1);
    // a website call carries its order's file (the sector bar)
    process.env.MF_ORDER_FILE = path.join(root, 'order.json');
    fs.writeFileSync(process.env.MF_ORDER_FILE,
      JSON.stringify({ id: job, sector: 'property', service }));
    const made = await call(root, job, 'generation-specialist', 'write',
      service);
    const judged = await call(root, job, 'quality-reviewer', 'judge',
      service);
    const bans = bansOf(service);
    assert.ok(bans.length >= 4, `${service}: ${bans.length} ban lists`);
    for (const k of [made.carried, judged.carried]) {
      for (const b of bans) assert.ok(k.text.includes(b), service);
    }
    assert.match(made.line.rulesVersion, /^[0-9a-f]{12}$/, service);
    assert.equal(judged.line.rulesVersion, made.line.rulesVersion, service);
    assert.deepEqual(judged.line.rules.modules, made.line.rules.modules);
  }
});
