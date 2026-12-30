// LEDGER 5dt: what the model door adds to a call holds the owner's rules
// for the service, the rule modules outside the pool and the signed
// brief. No pack, pool page or guide is read, for any agent and service.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assemble, registry, recordOf } from './lib/model-door.mjs';
import { cardsFor } from './lib/ledger-scope.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SERVICES = Object.keys(JSON.parse(rd('org/door-services.json'))
  .services);
const AGENTS = fs.readdirSync(path.join(ROOT, 'agents'))
  .filter((a) => fs.existsSync(path.join(ROOT, 'agents', a, 'agent.md')));

test('5dt: every agent gets a call for every service, with the rules of '
  + 'that service and no pack', () => {
  assert.equal(AGENTS.length, 23);
  for (const service of SERVICES) {
    const cards = cardsFor(ROOT, service);
    for (const agent of AGENTS) {
      const k = assemble(agent, ROOT, { service });
      for (const c of cards) assert.ok(k.text.includes(`${c.id}: ${c.text}`),
        `${agent} ${service} lacks ${c.id}`);
      const r = recordOf(k);
      assert.equal(r.packs, undefined);
      assert.equal(r.pool, undefined);
    }
  }
});

test('5dt: no module of the door is a file of the old pool', () => {
  const modules = registry(ROOT).modules;
  assert.ok(modules.length > 5);
  for (const m of modules) {
    for (const f of m.files) {
      assert.doesNotMatch(f, /^(skills|knowledge-index|library|pool)\//,
        `${m.id}: ${f}`);
    }
  }
});

test('5dt: the door reads nothing under the old pool', () => {
  const seen = [];
  const real = fs.readFileSync;
  fs.readFileSync = (f, ...a) => {
    seen.push(String(f));
    return real(f, ...a);
  };
  try {
    for (const service of SERVICES) assemble('copywriter', ROOT, { service });
  } finally { fs.readFileSync = real; }
  const pool = seen.map((f) => path.relative(ROOT, f)).filter((f) =>
    /^(skills|knowledge-index|library|pool)\/|knowledge-(pool|map)\.json/
      .test(f));
  assert.deepEqual(pool, []);
});
