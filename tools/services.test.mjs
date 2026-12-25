import fs from 'node:fs';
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

// LEDGER 4dz: the three standalone services and their Arabic names, as
// the owner agreed them. The contract is generated from the data.
const DATA = JSON.parse(fs.readFileSync('org/services.json', 'utf8'));
// The Arabic of the names is filed in the gated store (4me).
const STORE = JSON.parse(fs.readFileSync(
  'org/client-arabic/groups/services.json', 'utf8'));
const stored = (lang, key) => {
  const v = STORE[lang][key];
  return Array.isArray(v) ? v.join('') : v;
};
const CONTRACT = fs.readFileSync(
  'packages/contract/src/marketing-product.ts', 'utf8');
const NAMES_4DZ = [
  ['website', 'Website Design & Build', 'تصميم وبناء المواقع'],
  ['logo', 'Logo & Brand Identity', 'الشعار والهوية البصرية'],
  ['profile', 'Company Profile & Business Kit',
    'ملف الشركة وأدوات الأعمال'],
];

test('4dz: the three service names and Arabic match the ledger', () => {
  for (const [id, en, ar] of NAMES_4DZ) {
    const route = DATA.routes.find((r) => r.id === id);
    assert.equal(route?.name, en, `route ${id} name`);
    assert.equal(route?.nameAr, undefined, `route ${id} holds no Arabic`);
    assert.equal(stored('ar', `${id}.name`), ar, `route ${id} Arabic name`);
    assert.equal(stored('en', `${id}.name`), en, `route ${id} English`);
    assert.ok(CONTRACT.includes(`name: "${en}"`), `contract ${en}`);
  }
});

// LEDGER 4dv: each standalone service has its own approval route: the
// roles that sign the documents it holds, from the catalogue and the
// route's own signers. None of them goes through marketing-strategy.
const CATALOGUE = JSON.parse(
  fs.readFileSync('org/artifacts.json', 'utf8'));
const STANDALONE = ['website', 'logo', 'profile'];

function derived(route) {
  const skips = new Set(route.skips);
  const own = route.roles?.signers ?? {};
  const inScope = DATA.services.filter((s) => route.services.includes(s.id))
    .flatMap((s) => s.artifacts).filter((a) => !skips.has(a));
  const sign = (id) => own[id] ?? CATALOGUE.artifacts.find(
    (a) => a.id === id)?.signOff;
  return { inScope, who: [...new Set(inScope.map(sign).filter(Boolean))]
    .sort() };
}

test('4dv: a standalone route lists the signers its documents need', () => {
  for (const id of STANDALONE) {
    const route = DATA.routes.find((r) => r.id === id);
    const { who } = derived(route);
    assert.ok(who.length > 0, `route ${id} has no signer`);
    assert.deepEqual([...(route.approvers ?? [])].sort(), who,
      `route ${id} approvers differ from the derived signers`);
    const shown = who.map((w) => `"${w}"`).join(', ');
    assert.ok(CONTRACT.includes(`approvers: [${shown}]`),
      `contract carries approvers for ${id}`);
  }
});

test('4dv: no standalone route goes through marketing-strategy', () => {
  for (const id of STANDALONE) {
    const { inScope } = derived(DATA.routes.find((r) => r.id === id));
    assert.ok(!inScope.includes('marketing-strategy'), `route ${id}`);
  }
});

// LEDGER 4lg: the search service is named with all five parts, each with
// a plain line, in English and Arabic; no umbrella name stands alone.
const FIVE = ['SEO', 'GEO', 'AEO', 'AIO', 'SXO'];

test('4lg: the search service names all five parts in both languages', () => {
  const s = DATA.services.find((x) => x.id === 'search-optimisation');
  const key = (l) => Array.from({ length: s.description.length },
    (_, i) => [stored(l, `${s.id}.d${i}`)]);
  for (const [name, lines] of [[s.name, s.description],
    [stored('ar', `${s.id}.name`), key('ar')]]) {
    for (const part of FIVE) {
      assert.ok(name.includes(part), `name lacks ${part}: ${name}`);
      assert.ok(lines.map((l) => l.join(' ')).some((l) =>
        l.startsWith(`${part}:`) && l.length > 12),
      `no plain line for ${part}`);
    }
  }
  for (const part of FIVE) assert.ok(CONTRACT.includes(`${part}:`), part);
});

test('4lg: the priced search item carries the five-part name', () => {
  const prices = JSON.parse(fs.readFileSync('org/prices.json', 'utf8'));
  const item = prices.items.find((x) => x.id === 'seo-geo');
  const svc = DATA.services.find((x) => x.id === 'search-optimisation');
  assert.equal(item.name, svc.name);
  // 5ca: no selling price is set yet, so every price is 0
  assert.equal(item.price, 0);
});
