// The `council` step of the website flow (LEDGER 4lm 3-4, 4lc): the
// order's council-record comes only from an accepted council run, and
// website-concept cannot start without it. Members are scripted here
// (nothing paid); the live run is filed under lab/w-council.
import { receiveEvent } from './payment-event.fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { councilCommand } from './lib/visual-flow-council.mjs';
import { needsOf, refusals } from './visual-flow.mjs';
import { init } from './lib/visual-flow-init.mjs';
import { startProblems } from './lib/step-loop.mjs';
import { EXISTING_BRAND, signedIntake } from './lib/intake-testkit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'council-flow-'));
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2));
const deps = (extra = {}) => ({ read, write, needsOf, refusals, ...extra });

function openOrder(name, change = {}, noRead = false) {
  const intake = path.join(dir, `${name}-intake.json`);
  write(intake, signedIntake({ brandSource: EXISTING_BRAND,
    brief: { 'The business': 'A home bakery in Dubai that sells cakes.',
      'Who buys': 'Families and offices in Dubai ordering for events.',
      'What is sold': 'Custom cakes, boxes of pastries and gift sets.',
      'The goal': 'More repeat orders and more office accounts.',
      'The brand': 'Warm, homely and exact, in English and Arabic.',
      'What sets it apart': 'Small batches baked the same morning.',
      'Legal pages': 'The standard legal pages under UAE rules.' },
    ...change }));
  const order = path.join(dir, `${name}-order.json`);
  init(order, { intake, job: 'client', client: 'demo-bakery',
    signed: 'client-brief', ...(noRead ? {} : { read: 'b.md',
      'read-by': 'strategist', 'read-signed-by': 'creative-director' }) });
  receiveEvent(order); // LEDGER 4re: concept work needs a paid order
  return order;
}

/** A member that answers each round from its prompt, as a model would. */
function member(id, vendor, bench = 'council') {
  const pick = (p, re) => [...p.matchAll(re)].map((m) => m[1]);
  return { id, vendor, model: `${id}-model`, readsPacks: false,
    async ask(a) {
      const p = a.prompt;
      const logo = /logo file: (\S+)/.exec(p)?.[1];
      const cols = /colours: ([0-9A-F, ]+)/.exec(p)?.[1].split(', ') ?? [];
      const ids = pick(p, /^(S\d+): /gm);
      const out = (o) => ({ text: JSON.stringify(o), costUsd: 0.01 });
      if (p.startsWith('Confirm the ruling')) {
        return out({ confirm: true, words: 'Agreed: I take the five.' });
      }
      if (a.phase === 'brainstorm') {
        return out({ sector: 's', attractive: 'a', extraValue: 'v',
          core: /website knowledge core, id (\w{16})/.exec(p)?.[1] });
      }
      if (a.phase === 'draft') {
        return out({ concepts: [1, 2].map((n) => concept(id, n, logo,
          cols, given(p)[n - 1] ?? ids[0], p)) });
      }
      if (a.phase === 'review') {
        const rows = JSON.parse(p.slice(p.indexOf('\n[\n', p.indexOf(
          '[DATA drafts')) + 1, p.lastIndexOf('\n]\n[END DATA]') + 2));
        const seen = new Set();
        const first = rows.filter((r) => !seen.has(r.statement)
          && seen.add(r.statement)).map((r) => r.label);
        const rest = rows.map((r) => r.label).filter((l) => !first
          .includes(l));
        return out({ backs: [...first, ...rest].slice(0, 6),
          comment: 'ok' });
      }
      if (a.phase === 'distinct') return out({ same: [], why: 'ok' });
      const x = a.prompt.slice(a.prompt.indexOf('Set X'),
        a.prompt.indexOf('Set Y'));
      const ref = x.includes('Constellation');
      return out({ why: 'w', better: bench === 'tie' ? 'tie'
        : (bench === 'council') === !ref ? 'X' : 'Y' });
    } };
}

/** The statements dealt to the member, from its prompt. */
const given = (p) => /in this\s+order: ([S0-9, ]+)\./.exec(p)?.[1]
  .split(', ') ?? [];

function concept(id, n, logo, cols, statement, p) {
  const ruleId = /### ([A-Z]\d+)\./.exec(p)?.[1] ?? 'L1';
  return { headline: `H ${id} ${n}`, message: `Msg ${id}${n}x ${id}${n}y`,
    leadBelief: `Bel ${id}${n}x ${id}${n}y`,
    centralIdea: `Ide ${id}${n}x ${id}${n}y`,
    layout: ['hero', `story ${id} ${n}`, 'work', 'contact'],
    palette: [...cols, `${(n * 40 + id.length).toString(16)
      .padStart(2, '0').toUpperCase()}7755`], logo,
    lookAndFeel: 'look', type: { families: 'f', scale: 's' },
    heroTreatment: `Hero ${id} ${n}`, suite: { live: ['A', 'B'],
      coming: [], how: 'row' }, productAndWork: 'p', motion: 'm',
    statement, shows: 'none', screenIds: [], sampleLabelled: true,
    pagePicturePrompt: `page ${id} ${n}`, cites: [ruleId] };
}

const three = (b) => [member('alpha', 'anthropic', b),
  member('beta', 'google', b), member('gamma', 'anthropic', b)];

test('an accepted council run becomes the order\'s council-record',
  async () => {
    const f = openOrder('ok');
    await councilCommand(f, { 'job-number': 'C-0001-J001' },
      deps({ members: three() }));
    const o = read(f);
    const r = o.records.find((x) => x.artifact === 'council-record');
    assert.ok(r, 'a council-record is recorded');
    assert.equal(r.role, 'creative-director');
    assert.equal(process.exitCode ?? 0, 0);
  });

test('a refused council records nothing and sets a failing exit',
  async () => {
    const f = openOrder('lost');
    process.exitCode = 0;
    await councilCommand(f, { 'job-number': 'C-0001-J001' },
      deps({ members: three('reference') }));
    assert.deepEqual(read(f).records, []);
    assert.equal(process.exitCode, 1);
    process.exitCode = 0;
  });

test('website-concept cannot start without the council-record', () => {
  const f = openOrder('none');
  const order = read(f);
  const { needs } = needsOf('website-concept', order);
  assert.ok(startProblems('website-concept', order.signed, needs)
    .some((p) => /council-record/.test(p)));
});

test('a client job without a job number, or twice, is refused',
  async () => {
    const f = openOrder('twice');
    process.exitCode = 0;
    await councilCommand(f, {}, deps({ members: three() }));
    assert.equal(process.exitCode, 1);
    process.exitCode = 0;
    await councilCommand(f, { 'job-number': 'C-0001-J001' },
      deps({ members: three() }));
    assert.equal(process.exitCode ?? 0, 0);
    await councilCommand(f, { 'job-number': 'C-0001-J001' },
      deps({ members: three() }));
    assert.equal(process.exitCode, 1);
    process.exitCode = 0;
  });

test('the brand of the intake reaches the council: a member that '
  + 'writes another logo has the kept one set by code (am-11)', async () => {
  const f = openOrder('brand');
  const ms = three();
  const orig = ms[0].ask;
  ms[0].ask = async (a) => {
    const r = await orig(a);
    return a.phase === 'draft' ? { ...r, text: r.text.replace(
      /"logo":"[^"]*"/g, '"logo":"other.svg"') } : r;
  };
  process.exitCode = 0;
  const run = path.join(dir, 'brand-run.json');
  await councilCommand(f, { 'job-number': 'C-0001-J001', out: run },
    deps({ members: ms }));
  const r = read(run);
  assert.ok(!r.dropped.some((d) => /logo/.test(d.why)));
  assert.ok(r.picks.every((p) => p.draft.logo === 'logo.svg'));
  process.exitCode = 0;
});

test('an accepted run is still refused by the flow\'s own gates',
  async () => {
    const f = openOrder('noread', {}, true);
    process.exitCode = 0;
    await councilCommand(f, { 'job-number': 'C-0001-J001' },
      deps({ members: three() }));
    assert.deepEqual(read(f).records, []);
    assert.equal(process.exitCode, 1);
    process.exitCode = 0;
  });

test('an order the record step would refuse is refused before any '
  + 'paid call', async () => {
  // an order with no business read is refused by the record step: the
  // order alone decides it, so no member may be asked
  const f = openOrder('early', {}, true);
  let asked = 0;
  const counting = three().map((m) => ({ ...m, async ask(a) {
    asked += 1; return m.ask(a); } }));
  process.exitCode = 0;
  await councilCommand(f, { 'job-number': 'C-0001-J001' },
    deps({ members: counting }));
  assert.equal(asked, 0);
  assert.equal(process.exitCode, 1);
  assert.deepEqual(read(f).records, []);
  process.exitCode = 0;
});

test('the suite record of the signed brief: one live, one not yet live, '
  + 'and the coming products by name (am-11, am-13)', async () => {
  const { suiteRecordOf } = await import('./lib/visual-flow-council.mjs');
  const file = path.join(dir, 'client-brief-suite.json');
  fs.writeFileSync(file, JSON.stringify({ body: {
    offerAndSalesProcess: { heroStock: [
      { product: 'MubinFlow for Insurance Brokers', inStock: true },
      { product: 'MubinFlow Marketing', inStock: false }] },
    snapshot: { serviceLines: ['Insurance Brokers system (live)',
      'Legal (coming soon)', 'Coming soon: F&B, Factories'] } } }));
  const r = suiteRecordOf({ records: [{ artifact: 'client-brief',
    files: [file] }] });
  assert.deepEqual(r, { live: ['MubinFlow for Insurance Brokers'],
    next: ['MubinFlow Marketing'], coming: ['Legal', 'F&B', 'Factories'],
    comingCount: 3 });
  assert.equal(suiteRecordOf({ records: [] }), undefined);
});
