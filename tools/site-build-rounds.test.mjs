// The money rules of the whole-site build (W-SITE-BUILD): a held review
// is never paid for twice, and only what failed is asked again.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildSite } from './lib/site-build/maker.mjs';
import { workCache } from './lib/site-build/work-cache.mjs';
import { SCREENS, standInAsk } from './lib/site-build-fixture.mjs';
import { standInOrder } from './lib/site-build-standin.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'site-'));

/** A build with no browser: `qa(file, n)` answers for the page gates. */
function setup(dir, { qa = () => [], held = false, log = [] } = {}) {
  const { order, deps } = standInOrder(dir);
  const out = path.join(dir, 'build');
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  const shots = SCREENS.map((id) => path.join(order.screensDir, `${id}.webp`));
  const files = [path.join(deps.brandDir, 'mubinflow-wordmark-paper.svg'),
    ...shots].map((f) => {
    const to = `assets/${path.basename(f)}`;
    fs.copyFileSync(f, path.join(out, to));
    return { file: f, to };
  });
  const concept = JSON.parse(fs.readFileSync(path.join(dir, 'docs',
    'website-concept.json'), 'utf8')).body.landingConcepts[0];
  const answer = standInAsk();
  const ask = async ({ unit, task, draft }) => {
    log.push({ unit, task, draft });
    const { text } = await answer({ unit });
    return held ? { draft: draft ?? text, held: true, costUsd: draft ? 0 : 1 }
      : { content: text, costUsd: 1 };
  };
  const seen = {};
  const seenAt = (file) => path.relative(out, file);
  return { order, concept, files, out, ask, brand: 'MubinFlow', hero: null,
    cache: workCache(path.join(dir, 'site-work')), board: [], harden: false,
    check: () => [], textCheck: () => [], layout: async () =>
      ({ faults: new Map(), lab: new Map() }),
    qa: async (file) => {
      const name = path.basename(file);
      seen[seenAt(file)] = (seen[seenAt(file)] ?? 0) + 1;
      return qa(name, seen[seenAt(file)]);
    } };
}

test('a clean build asks the system once and each page once', async () => {
  const log = [];
  const r = await buildSite(setup(tmp(), { log }));
  assert.deepEqual(r.faults, undefined);
  assert.equal(r.ok, true);
  assert.deepEqual(r.fallbacks, []);
  assert.deepEqual(log.map((x) => x.unit).sort(), ['page-about',
    'page-contact', 'page-home', 'page-insurance-brokers', 'page-marketing',
    'system']);
});

test('only the failing page is asked again, with its faults', async () => {
  const log = [];
  const r = await buildSite(setup(tmp(), { log,
    qa: (f, n) => (f === 'about.html' && n === 1 ? ['overlap: x'] : []) }));
  assert.equal(r.ok, true);
  assert.deepEqual(log.slice(6).map((x) => x.unit), ['page-about']);
  assert.match(log[6].task, /overlap: x/);
});

test('a fault on every page goes to the system, once', async () => {
  const log = [];
  const r = await buildSite(setup(tmp(), { log,
    qa: (f, n) => (n === 1 ? ['contrast: y'] : []) }));
  assert.equal(r.ok, true);
  assert.deepEqual(log.slice(6).map((x) => x.unit), ['system']);
});

test('what still fails after repair is refused and named', async () => {
  const r = await buildSite(setup(tmp(), {
    qa: (f) => (f === 'contact.html' ? ['overlap: z'] : []) }));
  assert.equal(r.ok, false);
  assert.deepEqual(r.faults.slice(0, 2), ['en/contact.html: overlap: z',
    'ar/contact.html: overlap: z']);
  // and the plain design tried instead is named, never passed quietly
  assert.match(r.faults[2], /^design: plain design used for contact: /);
});

test('a design refused twice fails the step and is asked afresh', async () => {
  const dir = tmp();
  const log = [];
  const d = setup(dir, { log });
  const bad = async (call) => (call.unit === 'page-about'
    ? { content: '{}', costUsd: 1 } : d.ask(call));
  const r = await buildSite({ ...d, ask: bad });
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /design refused: about: /);
  const again = await buildSite(setup(dir, { log }));
  assert.equal(again.ok, true, again.faults?.join(' '));
});

test('a site system refused twice ends the build before any page',
  async () => {
    const log = [];
    const d = setup(tmp(), { log });
    const ask = async (call) => (call.unit === 'system'
      ? { content: '{"css":"a{position:fixed}"}', costUsd: 1 } : d.ask(call));
    const r = await buildSite({ ...d, ask });
    assert.equal(r.ok, false);
    assert.equal(r.cost, 2);
    assert.equal(log.length, 0);
    assert.match(r.faults.join(' '), /design refused: system: css/);
  });

test('a held review keeps the drafts and never pays twice', async () => {
  const dir = tmp();
  const log = [];
  const first = await buildSite(setup(dir, { held: true, log }));
  assert.equal(first.held, true);
  assert.equal(first.cost, 6);
  const again = await buildSite(setup(dir, { held: true, log }));
  assert.equal(again.cost, 0);
  assert.ok(log.slice(6).every((x) => x.draft));
});

test('a copy fault stops the build before any seat is paid', async () => {
  const log = [];
  const d = setup(tmp(), { log });
  const r = await buildSite({ ...d, textCheck: () => ['claim: no'] });
  assert.equal(r.ok, false);
  assert.equal(log.length, 0);
});

/** Every page but the legal ones is laid out in code in this copy. */
test('a coded page that fails by our own code is never paid for',
  async () => {
    const log = [];
    const qa = (f) => (f === 'insurance-brokers.html' ? ['wide: w'] : []);
    const d = setup(tmp(), { log, qa });
    const plan = { pages: [{ key: 'x', files: { en:
      'insurance-brokers.html' } }], languages: ['en'] };
    const state = { cost: 0, design: {}, fallbacks: [], ctx: { out: d.out,
      systemCss: '', plans: {}, pages: plan.pages } };
    const { gateRounds } = await import('./lib/site-build/gate-rounds.mjs');
    const r = await gateRounds(state, plan, { composed: () => true,
      screenIds: [] }, { ...d, compose: async () => new Map() },
    { ask: d.ask, cache: d.cache });
    assert.equal(r.ok, false);
    assert.equal(log.length, 0);
    assert.match(r.faults.join(' '), /wide: w.*no seat was asked/);
  });

test('no seat is paid for a screen fault: code places screens', async () => {
  const log = [];
  const d = setup(tmp(), { log });
  d.layout = async () => ({ lab: new Map(), faults: new Map([['en/index.html',
    ['390 px: screen a-home is too small to read: 90 px wide']]]) });
  const r = await buildSite(d);
  assert.equal(r.ok, false);
  assert.equal(log.length, 6, log.slice(6).map((x) => x.unit).join());
  assert.match(r.faults.join(), /our own page code is at fault/);
});

test('audit-finish-rounds: a new timing reading buys no repair again',
  async () => {
    const dir = tmp();
    const log = [];
    const slow = (ms) => (f, n) => (f === 'about.html' && n === 1
      ? [`largest paint ${ms} ms is over 2500`, `layout shift 0.${ms} is `
        + 'over 0.1'] : []);
    await buildSite(setup(dir, { qa: slow(2601), log }));
    const again = await buildSite(setup(dir, { qa: slow(2714), log }));
    assert.equal(again.cost, 0, log.at(-1).task.slice(-200));
  });
