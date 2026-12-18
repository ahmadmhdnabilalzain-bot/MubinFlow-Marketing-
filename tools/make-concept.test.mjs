// `make <order> website-concept`, `show`, `go` and `next` (LEDGER 4lc,
// 4ld, 4lk): our own site's concept document is made by the creative
// director's team through the coded flow, from the council's five. The
// model sessions are scripted and act through the real tool host and
// product store (nothing paid); the live run is filed under
// lab/w-website-concept.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { nextStep } from './lib/brand-source.mjs';
import { suiteProblems } from './lib/concept-facts.mjs';
import { goCommand, showCommand } from './lib/concept-show.mjs';
import { conceptFingerprint } from './lib/step-loop.mjs';
import { needsOf, refusals } from './visual-flow.mjs';
import {
  docProblems, keptProblems, makerShared, reviewTask,
} from './lib/make-concept.mjs';
import { orderContext } from './lib/order-context.mjs';
import { overlap } from './lib/make-concept-kept.mjs';
import {
  assessInput, briefInput, inOrder, openOrder, read, readText, says,
  signs, submits, workdir, write, writesRead,
} from './lib/make-testkit.mjs';
import {
  conceptInput, councilRun, makerSession, scriptedAsk,
} from './lib/concept-testkit.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const NAME = { 'name-ar': 'مخبز الصباح' };
const UP = { scenario: 'upgrade', websiteStudy: { url: 'https://e.com/',
  logoFound: 'yes' }, review: { enough: true, gaps: [], by:
  'account-manager', briefVersion: 1, scenario: 'upgrade',
at: '2026-12-16T09:00:00Z' } };

async function run(cmd, file, artifact, opts, deps = {}) {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try {
    await makeDispatch(cmd, file, artifact, opts, { read, write, needsOf,
      agents, root, refusals, ...deps });
  } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
}

/** Our own site's order: read, brief and assessment made and signed,
 * the council recorded with its run (a fictional one). */
const prepared = new Map();
function prepare(name = 'one') {
  if (!prepared.has(name)) prepared.set(name, (async () => {
    const w = workdir('concept');
    process.env.MF_JOBS_ROOT = w.jobs;
    const file = openOrder(w.dir, UP, { job: 'agency-only' });
    const o = { 'job-number': w.job, ...NAME };
    await run('make', file, 'business-read', o, { session: inOrder(
      writesRead(readText()), says('VERDICT: approved\nGrounded.')) });
    const order = read(file);
    await run('make', file, 'client-brief', o, { session: inOrder(
      submits(briefInput(order)), signs('demo-bakery', 'client-brief')) });
    await run('signoff', file, 'client-brief', { typed: 'Confirmed' });
    await run('make', file, 'assessment-website', o, { session: inOrder(
      submits(assessInput(order)), signs('demo-bakery',
        'assessment-website')) });
    const run1 = path.join(w.dir, 'council-run.json');
    write(run1, councilRun());
    const after = read(file);
    after.brand.colours.push({ hex: '10151C', from: 'current-site' });
    after.records.push({ artifact: 'council-record', role:
      'creative-director', kind: 'make', model: 'x', round: 1, files: [],
    findings: 0, points: [], returns: 0, decidedBy: null, done: true,
    started: '2026-12-18T10:00:00+04:00', finished:
      '2026-12-18T10:01:00+04:00', costUsd: 1, orderFileVersion: 1 });
    after.councilRun = { file: path.relative(process.cwd(), run1) };
    write(file, after);
    return { ...w, file, o, run1 };
  })());
  return prepared.get(name);
}

async function keptOf() {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const { conceptsOf } = await import('./lib/make-concept.mjs');
  const rule = await import('../packages/contract/src/index.ts');
  const brand = { logo: 'logo.svg', files: ['logo.svg'],
    colours: ['C9A227', '10151C'] };
  const set = conceptsOf(m, councilRun(), brand, rule);
  return [...set.five, ...set.spare];
}

test('am-12: the five carry the kept palette and the logo by ground',
  async () => {
    const m = await import('../packages/marketing/src/marketing/index.ts');
    const rule = await import('../packages/contract/src/index.ts');
    const { conceptsOf } = await import('./lib/make-concept.mjs');
    const brand = { logo: 'ink.svg', files: ['ink.svg', 'paper.svg'],
      colours: ['10151C', 'F4F6F8'] };
    const run = councilRun();
    run.picks[0].draft.palette = ['ABCDEF', 'F4F6F8', '10151C'];
    run.picks[0].draft.logo = 'ink.svg';
    run.picks[1].draft.palette = ['10151C', 'F4F6F8', '123456'];
    run.picks[1].draft.logo = 'ink.svg';
    const { five } = conceptsOf(m, run, brand, rule);
    assert.deepEqual(five[0].palette, ['F4F6F8', '10151C']);
    assert.equal(five[0].logo, 'ink.svg');
    assert.deepEqual(five[1].palette, ['10151C', 'F4F6F8']);
    assert.equal(five[1].logo, 'paper.svg');
  });

/** An input that carries the next version each time it is asked. */
const versioned = (input) => {
  let v = 0;
  return () => {
    v += 1;
    const i = input();
    i.document.envelope.version = v;
    return i;
  };
};

const make = async (w, opts, session, ask) => run('make', w.file,
  'website-concept', { ...w.o, model: 'claude-sonnet-5-5', ...opts },
{ session, ask });
const good = (w, kept, change) => () => conceptInput(read(w.file), kept,
  path.relative(process.cwd(), path.join(w.dir, 'docs',
    'website-concept-bench.json')), change);

test('next walks the chain from what the order records', () => {
  const rec = (artifact) => ({ artifact });
  const base = { brand: { kind: 'existing' }, job: 'agency-only',
    records: [], signed: [] };
  assert.equal(nextStep(base, true).step, 'council-record');
  assert.equal(nextStep(base, false).step, 'floor-guidelines');
  const council = { ...base, records: [rec('council-record')] };
  assert.equal(nextStep(council, false).step, 'website-concept');
  const doc = (v) => () => ({ body: { conceptReview: v } });
  const made = { ...council, records: [...council.records,
    { artifact: 'website-concept', files: ['d.json'] }] };
  const wait = nextStep(made, true, doc({ job: 'agency-only',
    awaitingGo: true }));
  assert.equal(wait.step, 'owner-go');
  assert.equal(nextStep(made, true, doc({ job: 'agency-only' })).step,
    'website-concept');
  const gone = { ...made, ownerGo: true, signed: ['website-concept'] };
  assert.equal(nextStep(gone, true).step, 'website-concept-pictures');
  assert.equal(nextStep({ ...gone, signed: ['website-concept',
    'website-concept-pictures'] }, true).step, 'website-visuals');
});

test('the signed brief decides the suite of our own site', () => {
  const rec = { live: ['MubinFlow for Insurance Brokers'],
    next: ['MubinFlow Marketing'], comingCount: 6 };
  const c = { id: 'c', suite: { live: ['MubinFlow for Insurance Brokers'],
    next: ['MubinFlow Marketing'], coming: [], comingCount: 6,
    how: 'The live product shows a Live mark.' } };
  assert.deepEqual(suiteProblems(c, rec), []);
  const bad = { ...c, suite: { ...c.suite, live: ['MubinFlow Marketing'] } };
  assert.match(suiteProblems(bad, rec).join(), /is live in the signed/);
  assert.match(suiteProblems({ ...c, suite: { ...c.suite,
    comingCount: 3 } }, rec).join(), /says 6 are coming/);
  assert.ok(suiteProblems(c).length > 0, 'the site\'s own list differs');
});

test('the made document is judged against the order\'s suite record',
  async () => {
    const kept = (await keptOf()).filter((c) => c.status === 'approved');
    const body = { landingConcepts: kept, conceptComments: [] };
    const order = { job: 'agency-only', signed: [] };
    const site = docProblems(body, order).filter((p) => /suite|product/
      .test(p));
    assert.deepEqual(site, [], 'the site\'s own list holds these');
    const rec = { live: ['MubinFlow for Insurance Brokers'],
      next: ['MubinFlow Marketing'], comingCount: 6 };
    const got = docProblems(body, order, rec).filter((p) => /signed brief/
      .test(p));
    assert.ok(got.length > 0, 'the signed brief decides when it speaks');
  });

test('a concept\'s keys in another order are the same concept',
  async () => {
    const kept = await keptOf();
    const swap = (c) => Object.fromEntries(Object.entries(c).reverse()
      .map(([k, v]) => [k, k === 'suite' ? Object.fromEntries(Object
        .entries(v).reverse()) : v]));
    const body = { landingConcepts: kept.map(swap) };
    assert.deepEqual(keptProblems(body, kept), []);
  });

test('am-14: a maker that corrects footer, suite status and an action keeps '
  + 'the idea and lists its corrections', async () => {
  const kept = await keptOf();
  const fix = (c) => ({ ...c,
    heroTreatment: 'Hero shows the harbour with Book a demo only.',
    layout: [...c.layout.slice(0, -1), 'Footer: maker, licence, '
      + 'copyright, Privacy, Terms'],
    suite: { ...c.suite, how: 'Marketing: not live yet.' },
    headline: 'The velvet harbour', corrections: [
      { field: 'heroTreatment', was: 'Ask to be told', now: 'removed',
        rule: 'no action the brief does not hold' },
      { field: 'layout', was: 'footer lacked copyright', now: 'S7 footer',
        rule: 'S7' },
      { field: 'suite', was: 'no status', now: 'Not live yet',
        rule: 'S2' }] });
  const body = { landingConcepts: [fix(kept[0]), ...kept.slice(1)] };
  assert.deepEqual(keptProblems(body, kept), []);
  const bare = structuredClone(body);
  delete bare.landingConcepts[0].corrections;
  const got = keptProblems(bare, kept).join();
  assert.match(got, /heroTreatment differs .* not listed/);
  assert.match(got, /suite differs/);
  const thin = structuredClone(body);
  thin.landingConcepts[0].corrections[0].rule = '';
  assert.match(keptProblems(thin, kept).join(), /has no rule/);
});

test('am-14: an idea rewritten into another is not the council\'s',
  async () => {
  const kept = await keptOf();
    const other = { ...kept[0], centralIdea: 'A wholly different notion '
      + 'about tickets and queues', message: 'Pay less, sign faster today.' };
    const got = keptProblems({ landingConcepts: [other, ...kept.slice(1)] },
      kept).join();
    assert.match(got, /centralIdea is not the council's idea/);
    assert.match(got, /message is not the council's idea/);
    assert.equal(overlap('The velvet harbour way', 'The velvet harbour'), 1);
    assert.ok(overlap('Quiet orchard', 'Granite meadow plan') < 0.6);
    const fixed = { ...kept[0], logo: 'other.svg' };
    assert.match(keptProblems({ landingConcepts: [fixed] }, [kept[0]])
      .join(), /logo is not the council's/);
  });

test('am-14: the stored concept schema keeps the corrections list',
  async () => {
    const { MarketingWrittenConcept: W } = await import(
      '../packages/contract/src/marketing-landing-concepts.ts');
    const kept = (await keptOf())[0];
    const note = { field: 'suite', was: 'no status', now: 'Not live yet',
      rule: 'S2' };
    const r = W.safeParse({ ...kept, suite: { ...kept.suite, live: ['A',
      'B'] }, corrections: [note] });
    assert.ok(r.success, JSON.stringify(r.error?.issues));
    assert.deepEqual(r.data.corrections, [note]);
  });

test('am-15: the review is given the suite record and the signed facts', () => {
  const rec = { live: ['Insurance Brokers'], next: ['Marketing'],
    comingCount: 6 };
  const task = reviewTask({ landingConcepts: [] }, rec, { logo: 'a.svg',
    colours: ['10151C'] }, '\nTAIL');
  assert.match(task, /Suite record \(signed brief\): .*Insurance Brokers/);
  assert.match(task, /Kept brand: .*10151C/);
  assert.match(task, /corrections/);
  assert.match(task, /TAIL$/);
  assert.match(reviewTask({}, undefined, undefined), /none recorded/);
});

test('am-15: maker start and review carry the brief, deliverables '
  + 'and website study', async () => {
  const w = await prepare('brief');
  const file = path.join(w.dir, 'ctx-intake.json');
  const mk = (study) => {
    write(file, { brief: { Scope: 'Email form only, no prices.' },
      deliverables: { list: ['Home page with eight product cards.',
        'Contact page with a demo request.'] },
      transcript: { text: `${'old '.repeat(6000)}LATEST: Start goes to `
        + 'Contact.' },
      ...(study ? { websiteStudy: { found: study } } : {}) });
    return { ...read(w.file), intake: { kind: 'chat', file } };
  };
  const order = mk('The current site has a blue banner');
  const task = reviewTask({}, undefined, undefined, '',
    orderContext(order));
  const start = makerShared('S', order, [], 0, 'b.json', 'none');
  for (const t of [task, start]) {
    assert.match(t, /Home page with eight product cards/);
    assert.match(t, /Contact page with a demo request/);
    assert.match(t, /blue banner/);
  }
  assert.match(task, /against the signed client brief/);
  for (const t of [task, start]) {
    assert.match(t, /LATEST: Start goes to Contact/, 'the talk, tail kept');
    assert.ok(t.length < 120_000);
  }
  assert.doesNotMatch(task, /(old ){5000}/, 'the old part is cut');
  const none = mk(null);
  assert.doesNotMatch(makerShared('S', none, [], 0, 'b', 'n'),
    /blue banner/);
  assert.match(reviewTask({}, undefined, undefined, '',
    orderContext(none)), /website study: none recorded/);
});

test('no council run, no concept', async () => {
  const w = await prepare();
  const order = read(w.file);
  const saved = order.councilRun;
  delete order.councilRun;
  write(w.file, order);
  const r = await make(w, {}, inOrder());
  assert.equal(r.code, 1);
  assert.match(r.out, /make-council: no council run is named/);
  write(w.file, { ...read(w.file), councilRun: saved });
});

test('a document that changes a council concept is revised once, then '
  + 'refused; nothing is filed', async () => {
  const w = await prepare('twist');
  const kept = await keptOf();
  const twist = (b) => {
    b.landingConcepts[0] = { ...b.landingConcepts[0],
      headline: 'Something quite else' };
    return b;
  };
  const { ask, seen } = scriptedAsk();
  const again = versioned(good(w, kept, twist));
  const r = await make(w, {}, inOrder(makerSession(again),
    makerSession(again)), ask);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /make-out-of-step: .*headline is not the council's/);
  assert.equal(read(w.file).records.filter((x) =>
    x.artifact === 'website-concept').length, 0);
  assert.equal(seen.filter((t) => !t.startsWith('Ten')).length, 0,
    'the director is not asked about a document that fails the gates');
});

test('the five beaten by the owner\'s five are not written', async () => {
  const w = await prepare();
  const { ask } = scriptedAsk(['approved'], true);
  const r = await make(w, {}, inOrder(), ask);
  assert.equal(r.code, 1);
  assert.match(r.out, /make-bench: the five are beaten/);
});

test('a gate fault is revised once and the document then stands, '
  + 'awaiting the owner\'s go', async () => {
  const w = await prepare('stand');
  const kept = await keptOf();
  const first = (b) => { b.conceptReview.bench = 'no-such-bench.json';
    return b; };
  const { ask } = scriptedAsk(['approved']);
  let v = 0;
  const input = versioned(() => {
    v += 1;
    return good(w, kept, v === 1 ? first : undefined)();
  });
  const r = await make(w, {}, inOrder(makerSession(input),
    makerSession(input)), ask);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /AWAITING the owner's go/);
  const order = read(w.file);
  const rec = order.records.find((x) => x.artifact === 'website-concept');
  assert.equal(rec.returns, 1);
  assert.ok(order.signed.includes('council-record'));
  assert.ok(!order.signed.includes('website-concept'));
  const doc = read(rec.files[0]);
  assert.equal(doc.body.conceptReview.awaitingGo, true);
  assert.equal(doc.body.conceptReview.ownerGo, undefined);
  const five = doc.body.landingConcepts.filter((c) =>
    c.status === 'approved');
  assert.equal(five.length, 5);
  assert.deepEqual(keptProblems(doc.body, kept), []);
  assert.equal(doc.body.landingConcepts.length >= 8, true);
  const { needs, producer, row } = needsOf('website-concept', order);
  assert.deepEqual(refusals(order, rec, { body: doc.body }, needs,
    producer, row), [], 'the flow\'s own gates stand');
  const usage = fs.readFileSync(path.join(w.jobs, 'internal', w.job,
    'usage.jsonl'), 'utf8');
  assert.match(usage, /"step":"website-concept"/);
  assert.match(usage, /"step":"concept-bench"/);
  const review = fs.readFileSync(rec.reviewFile, 'utf8');
  assert.match(review, /^Model: claude-opus-5-5$/m);
  assert.equal(nextStep(order, true, (f) => read(f)).step, 'owner-go');
});

test('the creative director\'s review asks for changes: one revision, '
  + 'then the document stands; a second ask is a refusal', async () => {
  const w = await prepare('review');
  const kept = await keptOf();
  const one = versioned(good(w, kept));
  const ok = scriptedAsk(['changes-asked', 'approved']);
  const r = await make(w, {}, inOrder(makerSession(one),
    makerSession(one)), ok.ask);
  assert.equal(r.code, 0, r.out);
  assert.equal(ok.seen.filter((t) => !t.startsWith('Ten')).length, 2);
  const w2 = await prepare('review2');
  const two = versioned(good(w2, kept));
  const no = scriptedAsk(['changes-asked']);
  const bad = await make(w2, {}, inOrder(makerSession(two),
    makerSession(two)), no.ask);
  assert.equal(bad.code, 1);
  assert.match(bad.out, /make-out-of-step: .*asks for changes/);
});

test('a document that speaks of the agent\'s tools is returned once',
  async () => {
    const w = await prepare('meta');
    const kept = await keptOf();
    const say = (b) => { b.theIdea.bigIdea = 'Call artifact_submit now.';
      return b; };
    const one = versioned(() => good(w, kept, say)());
    const r = await make(w, {}, inOrder(makerSession(one),
      makerSession(one)), scriptedAsk().ask);
    assert.equal(r.code, 1);
    assert.match(r.out, /it says .*artifact_submit/);
  });

test('show then go: the go needs the owner, the sheet shown and the '
  + 'same five; picture steps wait for it', async () => {
  const w = await prepare('go');
  const one = versioned(good(w, await keptOf()));
  const made = await make(w, {}, inOrder(makerSession(one)),
    scriptedAsk().ask);
  assert.equal(made.code, 0, made.out);
  const file = w.file;
  const deps = { read, write, needsOf, refusals };
  const quiet = (fn) => {
    const out = [];
    const log = console.log;
    console.log = (...a) => out.push(a.join(' '));
    process.exitCode = 0;
    try { fn(); } finally { console.log = log; }
    const code = process.exitCode;
    process.exitCode = 0;
    return { out: out.join('\n'), code };
  };
  const said = { by: 'Ahmad', said: 'Go ahead with the five.' };
  const early = quiet(() => goCommand(file, said, deps));
  assert.match(early.out, /the owner has not been shown these five/);
  const noOne = quiet(() => goCommand(file, { by: 'Ahmad' }, deps));
  assert.match(noOne.out, /--said/);
  const shown = quiet(() => showCommand(file, deps));
  assert.match(shown.out, /Fingerprint: [0-9a-f]+/);
  assert.match(shown.out, /1\. The velvet harbour way/);
  const lead = quiet(() => goCommand(file, { said: 'ok' }, deps));
  assert.match(lead.out, /--by/);
  const picture = refusals(read(file), { artifact:
    'website-concept-pictures', role: 'generation-specialist', kind:
    'make', orderFileVersion: 1 }, undefined, [], 'generation-specialist');
  assert.ok(picture.some((p) => /no picture call before the owner/
    .test(p)));
  const go = quiet(() => goCommand(file, said, deps));
  assert.equal(go.code, 0, go.out);
  const order = read(file);
  assert.equal(order.ownerGo, true);
  assert.ok(order.signed.includes('website-concept'));
  const doc = read(order.records.at(-1).files[0]);
  const g = doc.body.conceptReview.ownerGo;
  assert.equal(g.by.role, 'owner');
  assert.equal(g.fingerprint, conceptFingerprint(doc.body
    .landingConcepts));
  assert.equal(g.set.length, 5);
  assert.equal(nextStep(order, true, (f) => read(f)).step,
    'website-concept-pictures');
  assert.match(quiet(() => goCommand(file, said, deps)).out,
    /already given the go/);
  const changed = structuredClone(doc.body);
  changed.landingConcepts[0].headline = 'Changed after the go';
  const { needs, producer, row } = needsOf('website-concept', order);
  assert.ok(refusals(order, { ...order.records.at(-1) }, { body: changed },
    needs, producer, row).some((p) => /changed after the go/.test(p)));
});
