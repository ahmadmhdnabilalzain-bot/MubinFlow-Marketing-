// The makers of the later steps (LEDGER 4lc, 4sm): stand-in seams, no
// money. Dry by default, a MAKE record only, "ready to judge" after it.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import {
  GAPS, makersFor, PICTURE_MAKERS,
} from './lib/website-makers.mjs';
import { runBound } from './lib/website-steps.mjs';
import { banFaults, pageFaults } from './lib/website-build-maker.mjs';
import { answerBlockFaults } from './lib/answer-block-gate.mjs';
import { stateOf } from './lib/website-state.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { config as loopOf, receipt, stepAsk }
  from './lib/gen-loop-testkit.mjs';

// the build maker runs the five-step loop (4ty): the stub answers the
// draft, the review has nothing to adjust
const loopy = (ask) => ({ ask: stepAsk(ask), loop: loopOf(false) });

register();
const PAID = { orderId: 'o1', payments: [{ order: 'o1', paid: true }] };
const { orderJobs } = await import(
  '../packages/worker-service/src/website-order.ts');
const { memoryRecords } = await import(
  '../packages/worker-service/src/records.ts');
const { queuedMessages } = await import(
  '../packages/worker-service/src/client-messages.ts');
const { SERVICE_DEFAULTS } = await import(
  '../packages/worker-service/src/settings.ts');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wm-'));
const concept = { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
  layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
const docFile = path.join(dir, 'concept.json');
fs.writeFileSync(docFile, JSON.stringify({ body: {
  landingConcepts: [concept] } }));
const base = (extra = {}) => ({ client: 'c', brand: { kind: 'existing' },
  orderVersion: 1, signed: ['website-concept'], picks: [],
  records: [{ artifact: 'council-record' }, { artifact: 'concept-preview' },
    { artifact: 'website-concept', files: [docFile] }], ...extra });
const put = (o) => {
  const f = path.join(fs.mkdtempSync(path.join(dir, 'o-')), 'order.json');
  fs.writeFileSync(f, JSON.stringify(o));
  return f;
};
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
const wm = path.join(dir, 'wm.png');
fs.writeFileSync(wm, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]));
const seams = (log, live = true) => ({ live, wordmark: wm,
  loop: loopOf(false),
  ask: stepAsk(async (r) => { log.push(`ask:${r.model}`);
    return { text: 'a prompt', costUsd: 0.1, model: 'claude-sonnet-5-6' }; }),
  image: async (r) => { log.push(`image:${r.prompt}`);
    return { png, costUsd: 0.2 }; } });
const flow = (file, log) => ({ main: async (argv) => {
  log.push(argv[0]);
  const o = JSON.parse(fs.readFileSync(file, 'utf8'));
  o.records.push(JSON.parse(fs.readFileSync(argv[2], 'utf8')));
  fs.writeFileSync(file, JSON.stringify(o));
} });

test('three picture makers, the build and the floor, one named gap', () => {
  assert.deepEqual(PICTURE_MAKERS, ['website-concept-pictures',
    'website-visuals', 'website-design']);
  assert.deepEqual(Object.keys(GAPS), ['website-motion']);
});

test('dry by default: no model call, no image call', async () => {
  const log = [];
  const m = makersFor({ ...seams(log), live: false });
  const f = put(base({ spend: { cap: 3 }, ...PAID }));
  const r = await m['website-concept-pictures']({ order: JSON.parse(
    fs.readFileSync(f, 'utf8')), file: f, jobNumber: 'j' });
  assert.equal(r.ok, false);
  assert.match(r.message, /dry/);
  assert.deepEqual(log, []);
});

test('a named gap refuses and says why', async () => {
  const m = makersFor({ live: true });
  for (const s of Object.keys(GAPS)) {
    const r = await m[s]({});
    assert.equal(r.ok, false);
    assert.match(r.message, /named gap/);
  }
});

test('live (stand-ins): one make record, the png written, then held',
  async () => {
    const log = [];
    const f = put(base({ spend: { cap: 3 }, ...PAID }));
    const r = await runBound('website-concept-pictures', { file: f,
      flow: flow(f, log), jobNumber: 'j', makers: makersFor(seams(log)) });
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.deepEqual(log.map((x) => x.split(':')[0]),
      ['ask', 'image', 'step']);
    const o = JSON.parse(fs.readFileSync(f, 'utf8'));
    const rec = o.records.at(-1);
    assert.equal(rec.kind, 'make');
    // one picture, not two
    assert.ok(Math.abs(rec.costUsd - 0.3) < 1e-9, String(rec.costUsd));
    assert.ok(fs.existsSync(path.resolve(rec.files[0])));
    assert.equal(stateOf(o).step, 'ready-to-judge');
    assert.equal(stateOf(o).of, 'website-concept-pictures');
  });

test('the engine holds a made step: no message, no second run',
  async () => {
    const log = [];
    const f = put(base({ spend: { cap: 3 }, ...PAID }));
    const records = memoryRecords();
    const e = { records, settings: SERVICE_DEFAULTS, owner: 't',
      ports: { websiteOrders: websiteOrderPort('c', { c: f },
        flow(f, log), false, makersFor(seams(log))) },
      host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
        store: { get: async () => ({ ok: false }),
          acquireRunLease: async () => ({ ok: true }),
          renewRunLease: async () => ({ ok: true }),
          releaseRunLease: async () => ({ ok: true }) } } } };
    const row = { id: 'website-order', every: 'order', hour: 0, what: '' };
    const tick = (at) => orderJobs(e, row, 'c', at, 'Asia/Dubai');
    const a = await tick('2026-12-07T04:00:00Z');
    assert.equal(a.at(-1).state, 'held');
    assert.equal(a.at(-1).slot, 'ready-to-judge');
    const n = log.length;
    const kinds = (await queuedMessages(records)).map((m) => m.kind);
    await tick('2026-12-20T04:00:00Z');
    assert.equal(log.length, n);
    assert.equal((await queuedMessages(records)).map((m) => m.kind)
      .filter((k) => k === 'reminder').length, kinds
      .filter((k) => k === 'reminder').length);
  });

test('without a spend allowance the live maker never runs', async () => {
  const log = [];
  const f = put(base());
  const r = await runBound('website-concept-pictures', { file: f,
    flow: flow(f, log), makers: makersFor(seams(log)) });
  assert.equal(r.code, 'not-connected');
  assert.deepEqual(log, []);
});

const floorRun = (worst, calls) => async (args) => {
  calls.push(args.join(' '));
  return { code: 0, out: args.includes('--preflight')
    ? `worst case USD ${worst} in all (writer and checker)\nPREFLIGHT` : '' };
};

test('floor-guidelines: a high worst case stops no live run (4ys)',
  async () => {
    const calls = [];
    const m = makersFor({ live: true,
      floorRun: floorRun('41.20', calls) })['floor-guidelines'];
    assert.equal((await m({ jobNumber: 'j' })).ok, true);
    assert.deepEqual(calls, ['--preflight --job j', '--job j']);
  });

test('floor-guidelines: dry runs nothing, live runs it',
  async () => {
    const calls = [];
    const dry = makersFor({ live: false,
      floorRun: floorRun('2.50', calls) })['floor-guidelines'];
    assert.match((await dry({ jobNumber: 'j' })).message, /dry/);
    assert.deepEqual(calls, ['--preflight --job j']);
    const live = makersFor({ live: true,
      floorRun: floorRun('2.50', calls) })['floor-guidelines'];
    assert.equal((await live({ jobNumber: 'j' })).ok, true);
    assert.deepEqual(calls.slice(1), ['--preflight --job j', '--job j']);
  });

const ANSWER = 'Mubin is a marketing studio in Dubai that serves businesses '
  + 'across the UAE. The team plans the work, makes each piece, and shows '
  + 'it to the client for approval before anything is published, with the '
  + 'scope and price model written down first.';
const PAGE = `<!doctype html>\n<html lang="en" dir="ltr"><head><title>Mubin
</title>
<link rel="apple-touch-icon" href="/a.png">
<meta property="og:image" content="/o.png"></head>
<body><header>Mubin</header><main><h1>Clear</h1>
<p>${ANSWER}</p>${'<p>x</p>'.repeat(400)}</main></body></html>`;

test('the build maker: dry calls nothing; live keeps a checked page',
  async () => {
    const log = [];
    const ask = async (r) => { log.push(r.model);
      return { text: PAGE, costUsd: 0.2, model: 'claude-sonnet-5-6' }; };
    const f = put(base({ spend: { cap: 3 }, ...PAID }));
    const order = JSON.parse(fs.readFileSync(f, 'utf8'));
    const dry = makersFor({ live: false, ask })['website-build'];
    assert.match((await dry({ order, file: f })).message, /dry/);
    assert.deepEqual(log, []);
    const m = makersFor({ live: true, ...loopy(ask),
      clip: async () => [], qa: async () => [] })[
      'website-build'];
    const r = await m({ order, file: f, jobNumber: 'j' });
    assert.deepEqual(log, ['claude-sonnet-5-6']);
    assert.equal(r.records[0].artifact, 'website-build');
    assert.equal(r.records[0].role, 'web-developer');
    assert.ok(fs.existsSync(path.resolve(r.records[0].files[0])));
  });

test('the build maker refuses a page that fails its checks', async () => {
  const f = put(base({ spend: { cap: 3 }, ...PAID }));
  const order = JSON.parse(fs.readFileSync(f, 'utf8'));
  const ask = async () => ({ text: '<html><h1>a</h1><h1>b</h1>',
    costUsd: 0.1 });
  const r = await makersFor({ live: true, ...loopy(ask),
    clip: async () => [], qa: async () => [] })['website-build']({
    order, file: f,
    jobNumber: 'j' });
  assert.equal(r.ok, false);
  assert.match(r.message, /no doctype.*not one h1/);
});

test('a clipped page gets two repair rounds, then is dropped', async () => {
  const f = put(base({ spend: { cap: 3 }, ...PAID }));
  const order = JSON.parse(fs.readFileSync(f, 'utf8'));
  const asks = [];
  const ask = async (r) => { asks.push(r.task.includes('refused'));
    return { text: PAGE, costUsd: 0.1 }; };
  const clip = async () => ['360 px ltr: text "Business" is clipped'];
  const m = makersFor({ live: true, ...loopy(ask), clip })['website-build'];
  const r = await m({ order, file: f, jobNumber: 'j' });
  assert.deepEqual(asks, [false, true, true]);
  assert.equal(r.ok, false);
  assert.match(r.message, /clipped/);
  assert.ok(!fs.existsSync(path.join(path.dirname(f), 'build',
    'index.html')));
  let n = 0;
  const heal = async () => (n++ === 0 ? ['x is clipped'] : []);
  const ok = await makersFor({ live: true, ...loopy(ask), clip: heal })[
    'website-build']({ order, file: f, jobNumber: 'j' });
  assert.ok(ok.records, JSON.stringify(ok));
  assert.equal(ok.records[0].costUsd, 0.2);
});

test('fix-site-qa: the QA gate is called and its fault blocks the build',
  async () => {
    const f = put(base({ spend: { cap: 3 }, ...PAID }));
    const order = JSON.parse(fs.readFileSync(f, 'utf8'));
    const asks = [];
    const ask = async (r) => { asks.push(r.task.includes('refused'));
      return { text: PAGE, costUsd: 0.1 }; };
    const seen = [];
    const qa = async (file, d) => { seen.push([path.basename(file), d]);
      return ['390 px: control covered: <button#go> lies under <div>']; };
    const r = await makersFor({ live: true, ...loopy(ask),
      clip: async () => [], qa, handlers: ['lead'] })['website-build']({
      order, file: f, jobNumber: 'j' });
    assert.equal(r.ok, false);
    assert.match(r.message, /control covered/);
    assert.deepEqual(asks, [false, true, true]);
    // the visit counter's own address is known to the gate
    const given = { handlers: ['lead'], posts: ['/api/count'] };
    assert.deepEqual(seen, Array(3).fill(['index.html', given]));
    assert.ok(!fs.existsSync(path.join(path.dirname(f), 'build',
      'index.html')));
  });

test('fix-site-qa: the real gate passes the fixture page', async () => {
  const f = put(base({ spend: { cap: 3 }, ...PAID }));
  const order = JSON.parse(fs.readFileSync(f, 'utf8'));
  const ask = async () => ({ text: PAGE, costUsd: 0.1 });
  const r = await makersFor({ live: true, ...loopy(ask),
    clip: async () => [] })['website-build']({ order, file: f,
    jobNumber: 'j' });
  assert.ok(r.records, JSON.stringify(r));
});

test('the build maker runs the ui bans: a drawn svg is repaired once',
  async () => {
    const f = put(base({ spend: { cap: 3 }, ...PAID }));
    const order = JSON.parse(fs.readFileSync(f, 'utf8'));
    const art = PAGE.replace('<header>', '<svg viewBox="0 0 200 200" '
      + 'width="200" height="200"><g/></svg><header>');
    assert.deepEqual(banFaults(PAGE), []);
    assert.match(banFaults(art)[0], /^svg-art/);
    const tasks = [];
    const ask = async (r) => { tasks.push(r.task);
      return { text: tasks.length === 1 ? art : PAGE, costUsd: 0.1 }; };
    const m = makersFor({ live: true, ...loopy(ask),
      clip: async () => [], qa: async () => [] })[
      'website-build'];
    const r = await m({ order, file: f, jobNumber: 'j' });
    assert.ok(r.records, JSON.stringify(r));
    assert.equal(tasks.length, 2);
    assert.match(tasks[0], /No hand-drawn SVG illustration/);
    assert.match(tasks[1], /refused: svg-art/);
    const kept = fs.readFileSync(path.resolve(r.records[0].files[0]),
      'utf8');
    assert.ok(!/<svg/.test(kept));
  });

test('4tc: the build maker gives every build the technical layer', async () => {
  const ask = async () => ({ text: PAGE, costUsd: 0.1,
    model: 'claude-sonnet-5-6' });
  const f = put(base({ spend: { cap: 3 }, ...PAID }));
  const order = JSON.parse(fs.readFileSync(f, 'utf8'));
  const m = makersFor({ live: true, ...loopy(ask), clip: async () => [],
    qa: async () => [],
    origin: 'https://example.test', now: '2026-12-20' })['website-build'];
  const rec = (await m({ order, file: f, jobNumber: 'j' })).records[0];
  const built = path.resolve(path.dirname(f), rec.buildDir);
  assert.equal(rec.origin, 'https://example.test');
  for (const n of ['robots.txt', 'sitemap.xml', 'llms.txt',
    'llms-full.txt', '404.html']) {
    assert.ok(fs.existsSync(path.join(built, n)), n);
  }
  const html = fs.readFileSync(path.join(built, 'index.html'), 'utf8');
  assert.match(html, /property="og:title"/);
  assert.match(html, /name="twitter:card"/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /rel="canonical"/);
  // no address on the order: filed without the layer, so the gate refuses
  const none = makersFor({ live: true, ...loopy(ask),
    clip: async () => [], qa: async () => [] })[
    'website-build'];
  const r2 = (await none({ order, file: f, jobNumber: 'j' })).records[0];
  assert.match(r2.layer.skipped, /no site address/);
});

test('no domain yet: the page and its description, the hero beside it,'
  + ' the origin files left for handover', async () => {
  const ask = async () => ({ text: PAGE, costUsd: 0.1,
    model: 'claude-sonnet-5-6' });
  const hero = path.join(dir, 'hero-source.png');
  fs.writeFileSync(hero, png);
  const f = put(base({ spend: { cap: 3 }, ...PAID,
    brand: { kind: 'existing', name: 'Demo Bakery' },
    records: [...base().records, { artifact: 'website-concept-pictures',
      files: [hero] }] }));
  const order = JSON.parse(fs.readFileSync(f, 'utf8'));
  const none = makersFor({ live: true, ...loopy(ask),
    clip: async () => [], qa: async () => [] })['website-build'];
  const rec = (await none({ order, file: f, jobNumber: 'j' })).records[0];
  const built = path.resolve(path.dirname(f), rec.buildDir);
  assert.equal(rec.origin, undefined);
  assert.equal(rec.hero, 'demo-bakery-hero-picture.png');
  assert.ok(fs.existsSync(path.join(built, rec.hero)),
    'the hero picture sits beside index.html');
  for (const n of ['robots.txt', 'sitemap.xml', 'llms.txt', '404.html']) {
    assert.ok(!fs.existsSync(path.join(built, n)), `${n} waits`);
  }
  const html = fs.readFileSync(path.join(built, 'index.html'), 'utf8');
  assert.match(html, /name="description"/);
  // the flow's gate: the page level only, the rest named as waiting
  // (this stand-in page has page-level faults of its own; none is a gate
  // that needs the address)
  const { seoGeoRefusals } = await import('./lib/build-seo-gate.mjs');
  const { ORIGIN_GATES } = await import('./lib/seo-geo-gates.mjs');
  const said = seoGeoRefusals(rec, f);
  assert.ok(said.length > 0, 'the page level still runs');
  for (const id of ORIGIN_GATES) {
    assert.ok(!said.some((l) => l.includes(`gate ${id} `)), id);
  }
  // with an address, og:image is the hero picture of the order
  const yes = makersFor({ live: true, ...loopy(ask), clip: async () => [],
    qa: async () => [],
    origin: 'https://example.test', now: '2026-12-20' })['website-build'];
  const r2 = (await yes({ order, file: f, jobNumber: 'j' })).records[0];
  const h2 = fs.readFileSync(path.join(path.resolve(path.dirname(f),
    r2.buildDir), 'index.html'), 'utf8');
  assert.match(h2, new RegExp('og:image"\\s+content="https://example\\.test'
    + '/demo-bakery-hero-picture\\.png"'));
});

test('4tm: a page that calls the products CRM or ERP is refused', async () => {
  const bad = PAGE.replace('<h1>Clear</h1>', '<h1>Clear</h1><p>We build '
    + 'the CRM and ERP systems UAE firms run on.</p>');
  assert.deepEqual(pageFaults(PAGE), []);
  assert.match(pageFaults(bad).join(' '), /4tm/);
  assert.match(pageFaults(PAGE.replace('<h1>', '<h1>ERP ')).join(' '),
    /4tm/);
  const f = put(base({ spend: { cap: 3 }, ...PAID }));
  const order = JSON.parse(fs.readFileSync(f, 'utf8'));
  const asks = [];
  const ask = async (r) => { asks.push(r.system.includes('Never describe'));
    return { text: bad, costUsd: 0.1 }; };
  const r = await makersFor({ live: true, ...loopy(ask),
    clip: async () => [], qa: async () => [] })['website-build']({
    order, file: f,
    jobNumber: 'j' });
  assert.equal(r.ok, false);
  assert.match(r.message, /4tm/);
  assert.deepEqual(asks, [true, true, true]);
});

test('the picture and build makers put the guideline text in the task',
  async () => {
    const f = put(base({ spend: { cap: 3 }, ...PAID }));
    const order = JSON.parse(fs.readFileSync(f, 'utf8'));
    const guidelines = { files: ['g.md'], text: '[DATA guideline g.md]' };
    const tasks = [];
    const ask = async (r) => receipt(r) ?? (tasks.push(r.task),
      { text: PAGE, costUsd: 0.1 });
    await makersFor({ live: true, ask, clip: async () => [],
      qa: async () => [], jobsRoot: dir })[
      'website-build']({ order, file: f, jobNumber: 'j', guidelines });
    assert.match(tasks[0], /\[DATA guideline g\.md\]/);
    const ask2 = async (r) => { tasks.push(r.task);
      throw new Error('stop'); };
    await assert.rejects(() => makersFor({ live: true, ask: ask2,
      wordmark: wm,
      jobsRoot: dir })['website-concept-pictures']({ order, file: f,
      jobNumber: 'j', guidelines }), /stop/);
    assert.match(tasks.at(-1), /\[DATA guideline g\.md\]/);
  });

test('a lead of any length under the h1 passes: its length is an aim', () => {
  const lead = 'Sidr Salon colours and cuts hair on Al Maryah Island, '
    + 'Abu Dhabi, with a quiet team and a small care range.';
  const html = `<!doctype html><html lang="en" dir="ltr"><head><title>`
    + `Sidr Salon</title></head><body><h1>Colour that moves with `
    + `light</h1><p>${lead}</p></body></html>`;
  assert.deepEqual(answerBlockFaults(html), []);
});

// LIB-11: the picker call. The concept's family and mood reach the
// maker's input as elements to draw on; a stand-in concept, no model.
const askedOrder = (c) => {
  const cf = path.join(fs.mkdtempSync(path.join(dir, 'p-')), 'c.json');
  fs.writeFileSync(cf, JSON.stringify({ body: { landingConcepts: [c] } }));
  return base({ spend: { cap: 3 }, ...PAID, records: [
    { artifact: 'website-concept', files: [cf] }] });
};
const planOf = async (c) => {
  const o = askedOrder(c);
  const m = makersFor({ ...seams([]), live: false });
  return m['website-concept-pictures']({ order: o, file: put(o),
    jobNumber: 'j' });
};

test('the picker call: family and mood reach the maker input', async () => {
  const r = await planOf({ ...concept, elementFamily: 'buttons',
    elementMood: 'calm' });
  assert.match(r.plan.task, /elements the library offers/);
  assert.match(r.plan.task, /ui-elements\/\S+ \(buttons\)/);
  assert.doesNotMatch(r.plan.task, /\(navigation\)/);
});

test('the picker call: an unknown family is refused in words', async () => {
  const r = await planOf({ ...concept, elementFamily: 'sofas' });
  assert.equal(r.ok, false);
  assert.equal(r.code, 'failed');
  assert.match(r.message, /family "sofas".*no catalogue holds/);
  assert.equal(r.plan, undefined);
});

// a rework writes a new concept under the same id and order version: the
// picture made of the old one does not answer for it
test('an amended concept gets its own picture', async () => {
  const sent = [];
  const m = makersFor({ ...seams([]),
    ask: stepAsk(async (r) => ({ text: /a second idea/.test(r.task)
      ? 'draw the second' : 'draw the first', costUsd: 0.1,
      model: 'claude-sonnet-5-6' })),
    image: async (r) => { sent.push(r.prompt);
      return { png: Buffer.concat([png, Buffer.from(r.prompt)]),
        costUsd: 0.2 }; } });
  const f = put(base({ spend: { cap: 3 }, ...PAID }));
  const run = () => m['website-concept-pictures']({ order: JSON.parse(
    fs.readFileSync(f, 'utf8')), file: f, jobNumber: 'j-amend' });
  const made = async () => {
    const got = await run();
    assert.ok(got.records, JSON.stringify(got));
  };
  await made();
  await made();
  assert.equal(sent.length, 1, 'the same concept is not drawn twice');
  const amended = path.join(path.dirname(f), 'concept-2.json');
  fs.writeFileSync(amended, JSON.stringify({ body: { landingConcepts:
    [{ ...concept, centralIdea: 'a second idea' }] } }));
  const order = JSON.parse(fs.readFileSync(f, 'utf8'));
  order.records.push({ artifact: 'website-concept', files: [amended] });
  fs.writeFileSync(f, JSON.stringify(order));
  await made();
  assert.equal(sent.length, 2);
  assert.match(sent.at(-1), /draw the second/);
});
