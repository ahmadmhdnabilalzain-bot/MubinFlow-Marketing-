// Landed check for U-org-7: the gaps U-org-6 could not close.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { routeOf, routeScope, ROUTE_IDS } from './lib/routes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const flat = (p) => read(p).replace(/\s+/g, ' ');
const services = JSON.parse(read('org/services.json'));
const route = (id) => routeOf(services.routes, id);
const svc = (id) => services.services.find((s) => s.id === id);

const NEW = ['content', 'scheduling', 'campaigns', 'all-in-one',
  'all-in-one-plus-rework'];
const STRATEGY = ['marketing-strategy', 'content-pillars', 'roadmap-90d',
  'budget-allocation'];

test('the five package routes exist and are known ids (1)', () => {
  for (const id of NEW) {
    assert.ok(route(id), `route ${id}`);
    assert.ok(ROUTE_IDS.includes(id), `ROUTE_IDS ${id}`);
  }
  assert.equal(services.routes.length, ROUTE_IDS.length);
});

test('each route holds the services the owner named (1)', () => {
  const base = ['always', 'organic-social', 'standalone'];
  const camp = [...base, 'paid', 'paid-social'];
  const aio = [...camp, 'paid-search', 'search-optimisation',
    'search-keywords', 'website'];
  const want = { content: base, scheduling: base, campaigns: camp,
    'all-in-one': aio, 'all-in-one-plus-rework': [...aio, 'logo-identity'] };
  for (const [id, list] of Object.entries(want)) {
    assert.deepEqual([...route(id).services].sort(), [...list].sort(), id);
  }
});

test('the route pins are in the three test lists (1)', () => {
  const org = read('tools/check-org.test.mjs');
  const ts = read('packages/contract/tests/marketing-routes.test.ts');
  for (const id of NEW) {
    assert.ok(org.includes(`'${id}'`), `check-org.test.mjs ${id}`);
    assert.ok(ts.includes(`"${id}"`), `marketing-routes.test.ts ${id}`);
  }
});

test('scheduling skips all four strategy documents (2)', () => {
  assert.deepEqual([...route('scheduling').skips].sort(),
    [...STRATEGY].sort());
});

test('content skips only what no content document needs (2)', () => {
  assert.deepEqual([...route('content').skips].sort(),
    ['budget-allocation', 'roadmap-90d']);
  const life = read('org/lifecycle/production.json');
  assert.match(life, /"content-calendar"/);
});

test('skipped documents are in the always service (2)', () => {
  const always = new Set(svc('always').artifacts);
  for (const id of NEW) {
    for (const a of route(id).skips) assert.ok(always.has(a), `${id} ${a}`);
    assert.ok(routeScope(route(id), services.services).size > 0);
  }
});

test('the envelope states conditions, in the protocol and standard (5)', () => {
  const src = flat('packages/contract/src/marketing-envelope.ts');
  assert.match(src,
    /conditions: z\.array\(text\(1, 300\)\)\.min\(1\)\.optional/);
  assert.match(flat('protocol/operating-protocol.md'),
    /`conditions`: optional, one or more strings, aim 300 characters/);
  assert.match(flat('docs/standards/hand-offs.md'),
    /never goes in `openItems`.*`handOff\.next`/);
});

test('ad spend is the client\'s own in the named files (6)', () => {
  const files = [
    'skills/managing-director/checklists/proposal-checks.md',
    'skills/managing-director/checklists/plan-and-field-work-checks.md',
    'skills/managing-director/templates/proposal.md',
    'skills/managing-director/playbooks/pricing-and-packaging.md',
    'skills/managing-director/playbooks/ai-package-pricing.md',
    'skills/account-manager/playbooks/standalone-service-orders.md',
    'skills/account-manager/frameworks/account-financials.md',
    'skills/film-producer/SKILL.md', 'skills/film-producer/tools.md'];
  for (const f of files) {
    const t = flat(f);
    assert.doesNotMatch(t, /ad spend[^.]{0,40}(at cost|listed apart)/i, f);
    assert.doesNotMatch(t, /ad spend, permits/i, f);
    assert.match(t, /ad spend/i, f);
  }
});

test('no pack lists ad spend at cost or as a pass-through (6)', () => {
  const bad = /ad spend[^.]{0,60}(at cost|pass(es)? through|pass-through)/i;
  const dirs = ['skills', 'protocol', 'org', 'agents'];
  const walk = (d) => fs.readdirSync(path.join(root, d),
    { withFileTypes: true }).flatMap((e) => {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) return walk(p);
    return /\.(md|json)$/.test(e.name) ? [p] : [];
  });
  for (const f of dirs.flatMap(walk)) {
    const t = flat(f);
    for (const m of t.matchAll(new RegExp(bad, 'gi'))) {
      const near = t.slice(Math.max(0, m.index - 80), m.index + 120);
      assert.match(near, /\b(never|own|not|no)\b/i, `${f}: ${m[0]}`);
    }
  }
});
