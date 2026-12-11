import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';
import { checkRoutes } from './lib/check-routes.mjs';
import {
  routeOf, routeScope, routeNeeds, walkRoute,
} from './lib/routes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(
  fs.readFileSync(path.join(root, 'org', f), 'utf8'));
const org = read('org.json');
const file = read('services.json');
const life = loadLifecycle(root, org).data;
const packs = read('packs.json').packs;
const agents = new Set(org.agents.map((a) => a.id));
const always = file.services.find((s) => s.id === 'always').artifacts;
const real = (routes = file.routes) => checkRoutes(routes, {
  services: file.services, life, agents, packs, always });
const route = (id) => routeOf(file.routes, id);
const has = (out, needle) =>
  assert.ok(out.some((p) => p.includes(needle)), `${needle} in ${out}`);
const edit = (id, fn) => {
  const routes = structuredClone(file.routes);
  fn(routeOf(routes, id));
  return real(routes);
};

test('the real routes are consistent', () => {
  assert.deepEqual(real(), []);
});

test('the marketing route loses no need', () => {
  const r = route('marketing');
  const scope = routeScope(r, file.services);
  for (const [id, row] of Object.entries(life.artifacts)) {
    if (!scope.has(id)) continue;
    const kept = routeNeeds(r, row, scope, true).map((n) => n.artifact);
    const all = [...(row.needs ?? []), ...(row.needsWhen ?? [])
      .filter((n) => Array.isArray(n.holdsWhen)
        && n.holdsWhen.some((x) => r.services.includes(x)))]
      .map((n) => n.artifact);
    assert.deepEqual(kept, all, id);
  }
  assert.deepEqual(walkRoute(r, file.services, life).stuck, []);
});

test('a need on a skipped document is dropped for that route only', () => {
  const logo = route('logo');
  const scope = routeScope(logo, file.services);
  const row = life.artifacts['brand-guidelines'];
  assert.ok(row.needs.some((n) => n.artifact === 'marketing-strategy'));
  const names = routeNeeds(logo, row, scope).map((n) => n.artifact);
  assert.ok(!names.includes('marketing-strategy'));
  assert.ok(!names.includes('research-dossier'));
  assert.ok(names.includes('logo-brief'));
  assert.ok(names.includes('logo-routes'));
  const mk = route('marketing');
  const all = routeNeeds(mk, row, routeScope(mk, file.services))
    .map((n) => n.artifact);
  assert.ok(all.includes('marketing-strategy'));
  assert.ok(!all.includes('logo-brief'));
});

test('a logo-only client goes from brief to signed acceptance', () => {
  const logo = route('logo');
  const { done, stuck } = walkRoute(logo, file.services, life);
  assert.deepEqual(stuck, []);
  for (const gone of ['marketing-strategy', 'research-dossier',
    'roadmap-90d', 'project-plan', 'agency-recommendation',
    'win-plan', 'measurement-plan', 'proposal']) {
    assert.ok(!done.includes(gone), gone);
  }
  const at = (id) => {
    assert.ok(done.includes(id), `${id} is reached`);
    return done.indexOf(id);
  };
  assert.ok(at('client-brief') < at('service-plan'));
  assert.ok(at('client-brief') < at('logo-brief'));
  assert.ok(at('logo-brief') < at('logo-routes'));
  assert.ok(at('logo-routes') < at('brand-guidelines'));
  assert.ok(at('brand-guidelines') < at('design-deliverable'));
  assert.ok(at('service-plan') < at('service-update'));
  assert.ok(at('service-plan') < at('change-order'));
  at('review-decision');
});

test('with its Arabic mark the sheet comes before the routes', () => {
  const logo = route('logo');
  const { done, stuck } = walkRoute(logo, file.services, life, true);
  assert.deepEqual(stuck, []);
  assert.ok(done.indexOf('arabic-brand-sheet')
    < done.indexOf('logo-routes'));
  assert.ok(!done.includes('marketing-strategy'));
});

test('the sold logo route has one revision round', () => {
  assert.equal(route('logo').rounds, 1);
});

test('a route that is not yet built is not available', () => {
  for (const id of ['website', 'profile']) {
    assert.equal(route(id).available, false, id);
  }
});

test('a missing, repeated or unknown route fails', () => {
  has(real(file.routes.slice(1)), 'route marketing: missing');
  has(real([...file.routes, file.routes[0]]), 'duplicate id');
  has(edit('logo', (r) => { r.id = 'mystery'; }), 'not a known route');
});

test('a lead must be an agent; an open route needs a built pack', () => {
  has(edit('logo', (r) => { r.lead = 'ghost'; }), 'not an agent');
  has(edit('logo', (r) => { r.available = true; }),
    'pack of logo-designer is not written');
  has(edit('profile', (r) => { r.available = true; }),
    'available with no lead');
  has(edit('profile', (r) => { delete r.pendingLead; }), 'no pendingLead');
});

test('skips and conditions name always documents only', () => {
  has(edit('logo', (r) => { r.skips.push('logo-brief'); }),
    'not an always document');
  has(edit('logo', (r) => { r.conditional.push('ghost'); }),
    'not an always document');
  has(edit('logo', (r) => { r.conditional.push(r.skips[0]); }),
    'skipped and conditional');
  has(edit('marketing', (r) => { r.skips.push('sop'); }),
    'skips nothing');
});

test('role overrides name documents in the route and known agents', () => {
  has(edit('logo', (r) => { r.roles.producers['sop'] = 'logo-designer'; }),
    'is not in the route');
  has(edit('logo', (r) => {
    r.roles.signers['brand-guidelines'] = 'ghost';
  }), '"ghost" is not an agent');
});

test('a document that cannot be reached fails', () => {
  const rows = structuredClone(life);
  rows.artifacts['logo-routes'].needs.push(
    { artifact: 'design-deliverable', status: 'signed-off' });
  const out = checkRoutes(file.routes, { services: file.services,
    life: rows, agents, packs, always });
  has(out, 'route logo: "logo-routes" cannot be reached');
});

test('a sold-alone route holds the standalone service', () => {
  has(edit('logo', (r) => {
    r.services = r.services.filter((s) => s !== 'standalone');
  }), 'holds the standalone service');
});
