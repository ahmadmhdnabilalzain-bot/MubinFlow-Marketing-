import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkServices, SERVICE_IDS } from './lib/services.mjs';

const ARTS = [{ id: 'plan', inProduct: true },
  { id: 'price', inProduct: false }];
const svc = (id, artifacts = [], available = id !== 'agency-only') =>
  ({ id, available, artifacts,
    ...(artifacts.length ? {} : { partOf: 'always' }) });
const good = () => SERVICE_IDS.map((id) => svc(id,
  id === 'always' ? ['plan'] : id === 'agency-only' ? ['price'] : []));
const LIFE = () => ({ artifacts: { plan: { needsWhen: [
  { artifact: 'price', status: 'draft', when: 'x', whenId: 'plan-is-new',
    holdsWhen: 'agent' },
  { artifact: 'price', status: 'draft', when: 'y', whenId: 'plan-is-paid',
    holdsWhen: ['paid-social', 'paid-search'] }] } } });
const run = (fn = () => {}) => {
  const s = { services: good(), arts: structuredClone(ARTS), life: LIFE() };
  fn(s);
  return checkServices(s.services, s.arts, s.life);
};
const has = (out, needle) =>
  assert.ok(out.some((p) => p.includes(needle)), `${needle} in ${out}`);

test('a consistent set passes', () => {
  assert.deepEqual(run(), []);
});

test('a missing service fails', () => {
  has(run((s) => {
    s.services = s.services.filter((x) => x.id !== 'agency-only');
    s.services[0].artifacts.push('price');
  }), 'service agency-only: missing');
});

test('an unknown or repeated service fails', () => {
  has(run((s) => { s.services.push(svc('mystery')); }), 'not a known');
  has(run((s) => { s.services.push(svc('always')); }), 'duplicate id');
});

test('available must be true or false; agency-only is never available', () => {
  has(run((s) => { delete s.services[1].available; }), 'available');
  has(run((s) => {
    s.services.find((x) => x.id === 'agency-only').available = true;
  }), 'never available');
});

test('a service with no documents needs partOf, with documents', () => {
  has(run((s) => { delete s.services[1].partOf; }),
    'no documents and no partOf');
  has(run((s) => { s.services[1].partOf = 'ghost'; }),
    'partOf "ghost"');
  has(run((s) => { s.services[1].partOf = 'organic-social'; }),
    'partOf "organic-social"');
  has(run((s) => { s.services[0].partOf = 'always'; }),
    'has documents and partOf');
});

test('local-profile is no longer a service', () => {
  has(run((s) => { s.services.push(svc('local-profile')); }),
    'not a known');
});

test('an artifact in no service fails', () => {
  has(run((s) => { s.services[0].artifacts = []; }),
    'artifact plan: in no service');
});

test('an artifact in two services fails', () => {
  has(run((s) => { s.services[1].artifacts = ['plan']; }),
    'in services always and organic-social');
});

test('a service listing an unknown artifact fails', () => {
  has(run((s) => { s.services[1].artifacts = ['ghost']; }),
    'service lists "ghost"');
});

test('an artifact needs inProduct, true outside agency-only', () => {
  has(run((s) => { delete s.arts[0].inProduct; }), 'inProduct is missing');
  has(run((s) => { s.arts[0].inProduct = false; }),
    'inProduct false but service is always');
  has(run((s) => { s.arts[1].inProduct = true; }),
    'inProduct true but service is agency-only');
});

test('a whenId is kebab-case and names one condition', () => {
  has(run((s) => { delete s.life.artifacts.plan.needsWhen[0].whenId; }),
    'whenId "undefined"');
  has(run((s) => {
    s.life.artifacts.plan.needsWhen[1].whenId = 'plan-is-new';
  }), 'used for another condition');
  assert.deepEqual(run((s) => {
    const w = s.life.artifacts.plan.needsWhen;
    w[1] = { ...w[0], artifact: 'plan' };
  }), []);
});

test('inScopeWhenAny names other known services', () => {
  const sk = (s) => { s.services[1].inScopeWhenAny = ['paid-social']; };
  assert.deepEqual(run(sk), []);
  has(run((s) => { s.services[1].inScopeWhenAny = ['ghost']; }),
    'inScopeWhenAny "ghost"');
  has(run((s) => { s.services[1].inScopeWhenAny = ['agency-only']; }),
    'inScopeWhenAny "agency-only"');
  has(run((s) => { s.services[1].inScopeWhenAny = []; }), 'is empty');
});

test('holdsWhen may be plan', () => {
  assert.deepEqual(run((s) => {
    s.life.artifacts.plan.needsWhen[1].holdsWhen = 'plan';
  }), []);
});

test('holdsWhen is agent, plan or known services only', () => {
  const w = (s) => s.life.artifacts.plan.needsWhen[1];
  has(run((s) => { w(s).holdsWhen = ['nowhere']; }), 'holdsWhen "nowhere"');
  has(run((s) => { w(s).holdsWhen = ['agency-only']; }), 'agency-only');
  has(run((s) => { w(s).holdsWhen = []; }), 'must be "agent"');
  has(run((s) => { w(s).holdsWhen = 'sometimes'; }), 'must be "agent"');
  has(run((s) => { delete w(s).holdsWhen; }), 'must be "agent"');
});
