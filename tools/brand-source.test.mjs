// The brand source of a website job (LEDGER 4lu, 4lc): an existing
// brand is kept; with none, the logo job comes first. Each rule fails
// when it is broken (planted faults are filed in lab/w-brand-source).
import './lib/open-hold-for-tests.mjs';
import { receiveEvent } from './payment-event.fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';
import { heldNeeds } from './lib/order-wiring.mjs';
import { conceptLoopProblems } from './lib/step-loop.mjs';
import { refusals } from './visual-flow.mjs';
import { signedIntake } from './lib/intake-testkit.mjs';
import { confirmedReadBack } from './lib/readback-testkit.mjs';
import {
  brandConditions, brandKept, brandStartProblems, conceptBrandProblems,
  designBrandProblems, logoFiles, logoJobProblems, nextStep,
  sourceShapeProblems,
} from './lib/brand-source.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const life = loadLifecycle(root, read('org/org.json')).data.artifacts;
const tool = path.join(root, 'tools', 'visual-flow.mjs');
const STEPS = ['website-concept', 'website-concept-pictures',
  'website-visuals'];
const EXISTING = { kind: 'existing', confirmedByClient: true,
  logo: { file: 'client/logo.svg', from: 'client-upload' },
  colours: [{ hex: '0B3D91', from: 'current-site' },
    { hex: 'F2A900', from: 'client-upload' }],
  fonts: [{ name: 'Cairo', from: 'current-site' }],
  tone: [{ note: 'warm and plain', from: 'current-site' }] };
const NONE = { kind: 'none' };
const LOGO = { file: 'logo-job/final.svg', colours: ['112233', 'AABBCC'],
  approvedBy: { role: 'client' } };
const orderOf = (brand, more = {}) => ({ brand, signed: [], ...more });

test('the lifecycle: no brand-guidelines need, a brand source instead',
  () => {
    for (const id of STEPS) {
      const row = life[id];
      assert.equal(row.needsBrandSource, true, id);
      assert.ok(!row.needs.some((n) => n.artifact === 'brand-guidelines'),
        `${id} no longer needs brand-guidelines`);
      const ids = (row.needsWhen ?? []).map((n) => n.whenId);
      assert.ok(ids.includes('brand-is-none'), id);
      assert.ok(ids.includes('brand-guidelines-ordered'), id);
    }
  });

test('brand-guidelines is needed only when the order includes it', () => {
  for (const id of STEPS) {
    const base = heldNeeds(life[id], orderOf(EXISTING));
    assert.ok(!base.includes('brand-guidelines'), id);
    assert.ok(heldNeeds(life[id], orderOf(EXISTING,
      { guidelinesOrdered: true })).includes('brand-guidelines'), id);
  }
});

test('with none, the logo job is a need; with a brand it is not', () => {
  for (const id of STEPS) {
    assert.ok(heldNeeds(life[id], orderOf(NONE)).includes('logo-routes'));
    assert.ok(!heldNeeds(life[id], orderOf(EXISTING))
      .includes('logo-routes'), id);
  }
  assert.deepEqual(brandConditions(orderOf(EXISTING)),
    ['brand-is-existing']);
  assert.deepEqual(brandConditions(orderOf({ ...EXISTING,
    confirmedByClient: false })), []);
});

test('a record of the brand source is shaped', () => {
  assert.deepEqual(sourceShapeProblems(EXISTING), []);
  assert.deepEqual(sourceShapeProblems(NONE), []);
  assert.equal(sourceShapeProblems({ kind: 'other' }).length, 1);
  assert.equal(sourceShapeProblems({ ...EXISTING, logo: {} }).length, 1);
  assert.equal(sourceShapeProblems({ ...EXISTING, colours: [{ hex: 'red',
    from: 'current-site' }] }).length, 1);
  assert.equal(sourceShapeProblems({ ...EXISTING, tone: [{ note: 'x',
    from: 'rumour' }] }).length, 1);
});

test('a step is refused without a brand source, and with an unconfirmed '
  + 'one', () => {
  const row = life['website-concept'];
  assert.match(brandStartProblems('website-concept', row,
    orderOf(undefined))[0], /no brand source is recorded/);
  assert.match(brandStartProblems('website-concept', row,
    orderOf({ ...EXISTING, confirmedByClient: false }))[0],
  /has not confirmed/);
  assert.deepEqual(brandStartProblems('website-concept', row,
    orderOf(EXISTING)), []);
  assert.deepEqual(brandStartProblems('website-copy', life['website-copy'],
    orderOf(undefined)), []);
});

test('none without an approved logo is refused; with one it passes', () => {
  const row = life['website-concept'];
  assert.match(brandStartProblems('website-concept', row,
    orderOf(NONE))[0], /logo job comes first/);
  assert.deepEqual(brandStartProblems('website-concept', row,
    orderOf(NONE, { logoJob: { delivered: true, approved: true,
      ...LOGO } })), []);
  assert.equal(brandStartProblems('website-concept', row, orderOf(NONE,
    { logoJob: { delivered: true, approved: false, ...LOGO } })).length, 1);
});

test('the logo job is recorded only when delivered and approved', () => {
  assert.deepEqual(logoJobProblems(LOGO, orderOf(NONE)), []);
  assert.equal(logoJobProblems({ ...LOGO, approvedBy: { role: 'owner' } },
    orderOf(NONE)).length, 1);
  assert.equal(logoJobProblems({ ...LOGO, file: '' }, orderOf(NONE))
    .length, 1);
  assert.equal(logoJobProblems(LOGO, orderOf(EXISTING)).length, 1);
});

test('the brand to keep is the recorded one, or the approved logo', () => {
  assert.deepEqual(brandKept(orderOf(EXISTING)),
    { logo: 'client/logo.svg', files: ['client/logo.svg'],
      colours: ['0B3D91', 'F2A900'] });
  assert.equal(brandKept(orderOf(NONE)), null);
  assert.deepEqual(brandKept(orderOf(NONE, { logoJob: { approved: true,
    ...LOGO } })), { logo: 'logo-job/final.svg',
    colours: ['112233', 'AABBCC'] });
});

const kept = brandKept(orderOf(EXISTING));
const doc = read('packages/contract/tests/fixtures/marketing/'
  + 'website-concept.json');
const one = { id: 'c1', logo: 'client/logo.svg',
  palette: ['0B3D91', 'F2A900', 'FFFFFF'] };

test('a concept that replaces the brand is refused', () => {
  assert.deepEqual(conceptBrandProblems(one, kept), []);
  assert.match(conceptBrandProblems({ ...one, palette: ['0B3D91',
    'FFFFFF'] }, kept)[0], /F2A900.*an existing brand is kept/);
  assert.match(conceptBrandProblems({ ...one, logo: 'new.svg' }, kept)[0],
    /replaces the logo; an existing brand is kept/);
  assert.match(conceptBrandProblems({ ...one, logo: undefined }, kept)[0],
    /does not carry the recorded logo/);
  assert.deepEqual(conceptBrandProblems({ ...one, logo: 'x' }, null), []);
});

test('the concept loop carries the check for every approved concept', () => {
  const body = structuredClone(doc.body);
  const wrong = conceptLoopProblems(body, { whole: true, brand: kept })
    .filter((p) => /brand|logo/.test(p));
  const approved = body.landingConcepts.filter((c) =>
    c.status === 'approved').length;
  assert.ok(approved >= 5);
  assert.ok(wrong.length >= approved, 'each approved concept is refused');
  for (const c of body.landingConcepts) {
    c.logo = kept.logo;
    c.palette = [...kept.colours, ...c.palette].slice(0, 8);
  }
  assert.deepEqual(conceptLoopProblems(body, { whole: true, brand: kept })
    .filter((p) => /brand|logo/.test(p)), []);
});

test('a website design must carry the logo and the brand colours', () => {
  const good = { brand: { logo: 'client/logo.svg',
    colours: ['0B3D91', 'F2A900', '000000'] } };
  assert.deepEqual(designBrandProblems(good, kept), []);
  assert.match(designBrandProblems({ brand: { logo: 'client/logo.svg',
    colours: ['0B3D91'] } }, kept)[0], /F2A900 is not in its palette/);
  assert.match(designBrandProblems({ brand: { logo: 'other.svg',
    colours: ['0B3D91', 'F2A900'] } }, kept)[0], /replaces the logo/);
  assert.match(designBrandProblems({}, kept)[0], /does not carry/);
});

test('the flow refuses a concept and a design that change the brand', () => {
  const order = { ...orderOf(EXISTING, { signed: ['client-brief',
    'council-record', 'brand-guidelines'] }), scenario: 'new',
  job: 'client', orderVersion: 1 };
  const rec = { artifact: 'website-design', role: 'creative-director',
    kind: 'sign-off', orderFileVersion: 1, points: [],
    reviewFile: 'lab/w-claude-only/fixtures/review.md' };
  const bad = refusals(order, rec, { body: { brand: { logo: 'x.svg',
    colours: ['000000'] } } }, [], 'graphic-designer',
  life['website-design']);
  assert.ok(bad.some((b) => /replaces the logo/.test(b)), bad.join('\n'));
  assert.ok(bad.some((b) => /brand colour 0B3D91/.test(b)));
});

const run = (args) => spawnSync('node', [tool, ...args], { cwd: root,
  encoding: 'utf8' });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-source-'));
const file = (n, v) => { const f = path.join(tmp, n);
  fs.writeFileSync(f, JSON.stringify(v)); return f; };

test('none records a linked logo order; the next step is the logo job',
  () => {
    const o = path.join(tmp, 'order.json');
    run(['init', o, '--brand', 'none', '--logo-order', 'L-1',
      '--signed', 'client-brief,council-record', '--intake',
      file('in1.json', signedIntake())]);
    confirmedReadBack(o);
    const order = JSON.parse(fs.readFileSync(o, 'utf8'));
    assert.deepEqual(order.logoOrder, { id: 'L-1', status: 'waiting' });
    assert.equal(nextStep(order).step, 'logo-job');
    assert.equal(JSON.parse(run(['next', o]).stdout).step, 'logo-job');
    const rec = { artifact: 'website-concept', role: 'creative-director',
      kind: 'make', orderFileVersion: 1, points: [] };
    const r = run(['step', o, file('r.json', rec)]);
    assert.match(r.stdout, /REFUSED website-concept: .*logo job comes/);
    const no = run(['logo', o, file('l0.json', { ...LOGO,
      approvedBy: { role: 'owner' } })]);
    assert.match(no.stdout, /REFUSED logo job: the client has not approved/);
    assert.match(run(['logo', o, file('l1.json', LOGO)]).stdout,
      /RECORDED the approved logo/);
    const after = JSON.parse(fs.readFileSync(o, 'utf8'));
    assert.equal(after.logoOrder.status, 'delivered');
    assert.equal(nextStep(after).step, 'council-record');
  });

test('an existing brand opens the job straight to the council', () => {
  const o = path.join(tmp, 'order2.json');
  const src = file('src.json', EXISTING);
  run(['init', o, '--brand', 'existing', '--brand-file', src,
    '--intake', file('in2.json', signedIntake({
      brandSource: EXISTING }))]);
  const order = JSON.parse(fs.readFileSync(o, 'utf8'));
  assert.equal(order.logoOrder, undefined);
  assert.equal(nextStep(order).step, 'council-record');
  assert.equal(nextStep({}).step, 'intake');
});

test('--brand is a cross-check: it cannot contradict the intake', () => {
  const o = path.join(tmp, 'order3.json');
  const none = file('in3.json', signedIntake());
  const clash = run(['init', o, '--brand', 'existing', '--intake', none]);
  assert.match(clash.stdout, /REFUSED --brand existing contradicts/);
  assert.equal(fs.existsSync(o), false);
  const other = file('other.json', { ...EXISTING, colours: [{
    hex: '000000', from: 'client-upload' }] });
  const inEx = file('in4.json', signedIntake({ brandSource: EXISTING }));
  assert.match(run(['init', o, '--brand', 'existing', '--brand-file',
    other, '--intake', inEx]).stdout, /--brand-file contradicts/);
  run(['init', o, '--intake', inEx]);
  assert.deepEqual(JSON.parse(fs.readFileSync(o, 'utf8')).brand, EXISTING);
  const o2 = path.join(tmp, 'order3b.json');
  run(['init', o2, '--brand', 'existing', '--intake', inEx]);
  assert.deepEqual(JSON.parse(fs.readFileSync(o2, 'utf8')).brand, EXISTING);
});

// LEDGER 4lu: an existing brand is never changed by any step. It is
// written once, at intake; no tool assigns it afterwards; and the
// flow's later verbs leave it as it was.
const WRITES = new RegExp('\\border\\w*\\.brand\\s*=[^=]|'
  + '\\{\\s*\\.\\.\\.order\\w*,[^}]*\\bbrand\\s*:|'
  + '\\bbrand\\s*:\\s*(next|new|other)\\w*', 'm');

/** Tool files that write the order's brand, apart from the intake. */
export function brandWriters(named) {
  return Object.entries(named).filter(([f, t]) =>
    !f.endsWith('visual-flow-init.mjs') && WRITES.test(t)).map(([f]) => f);
}

test('4lu: only the intake writes the brand of an order', () => {
  const named = {};
  for (const d of ['tools', 'tools/lib']) {
    for (const f of fs.readdirSync(path.join(root, d))) {
      if (f.endsWith('.mjs') && !/\.test\./.test(f)) {
        named[`${d}/${f}`] = fs.readFileSync(path.join(root, d, f), 'utf8');
      }
    }
  }
  assert.deepEqual(brandWriters(named), []);
  assert.deepEqual(brandWriters({ 'tools/x.mjs': 'order.brand = other;' }),
    ['tools/x.mjs']);
  assert.deepEqual(brandWriters({ 'tools/lib/visual-flow-init.mjs':
    'order.brand = x;' }), []);
});

test('4lu: later verbs leave an existing brand as it was', () => {
  const o = path.join(tmp, 'order5.json');
  const inEx = file('in5.json', signedIntake({ brandSource: EXISTING }));
  run(['init', o, '--intake', inEx, '--signed',
    'client-brief,council-record']);
  const before = fs.readFileSync(o, 'utf8');
  assert.deepEqual(JSON.parse(before).brand, EXISTING);
  run(['logo', o, file('l5.json', LOGO)]);
  receiveEvent(o);
  run(['step', o, file('r5.json', { artifact: 'website-concept',
    role: 'creative-director', kind: 'make', orderFileVersion: 1,
    points: [] })]);
  assert.deepEqual(JSON.parse(fs.readFileSync(o, 'utf8')).brand, EXISTING);
  // a concept that would change the brand is refused, not recorded
  assert.match(conceptBrandProblems({ id: 'z', logo: 'new.svg',
    palette: ['0B3D91', 'F2A900'] }, kept)[0], /replaces the logo/);
});

const JOINED = 'ink.svg, paper.svg, favicon.svg, icon.png';
const joinedOrder = () => orderOf({ ...EXISTING, logo: { file: JOINED,
  from: 'client-upload' } });

test('am-9: the kept logo reads as a list from a string, a list, a '
  + 'joined string', () => {
  assert.deepEqual(logoFiles('x.svg'), ['x.svg']);
  assert.deepEqual(logoFiles(['x.svg', 'y.svg']), ['x.svg', 'y.svg']);
  assert.deepEqual(logoFiles(JOINED), ['ink.svg', 'paper.svg',
    'favicon.svg', 'icon.png']);
  assert.deepEqual(logoFiles(' x.svg ;y.svg,, x.svg'), ['x.svg', 'y.svg']);
  assert.deepEqual(logoFiles(undefined), []);
});

test('am-9: a draft keeps the brand with any kept logo file', () => {
  const kept = brandKept(joinedOrder());
  assert.equal(kept.logo, 'ink.svg');
  const c = (logo) => conceptBrandProblems({ id: 'c1', logo,
    palette: ['0B3D91', 'F2A900'] }, kept);
  assert.deepEqual(c('ink.svg'), []);
  assert.deepEqual(c('favicon.svg'), []);
  assert.match(c('other.svg').join(), /replaces the logo/);
  assert.deepEqual(designBrandProblems({ brand: { logo: 'icon.png',
    colours: ['0B3D91', 'F2A900'] } }, kept), []);
  assert.match(designBrandProblems({ brand: { logo: 'x.svg',
    colours: ['0B3D91', 'F2A900'] } }, kept).join(), /replaces/);
  assert.deepEqual(sourceShapeProblems(joinedOrder().brand), []);
});
