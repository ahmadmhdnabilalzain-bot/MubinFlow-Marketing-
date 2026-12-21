// The website build maker with block mounts (R2, LEDGER 4vy): a page
// with mounts is assembled before the technical layer, a refused mount
// gets one repair round that is told in words, and the filed page is
// the assembled one. Stand-in model and clip seams; no money.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makersFor } from './lib/website-makers.mjs';
import { poolBlocks } from './lib/web-pool-summary.mjs';
import { assembledFaults, summaryOf, RUNTIME }
  from './lib/web-assemble.mjs';
import { config as loopOf, stepAsk } from './lib/gen-loop-testkit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wam-'));
const docFile = path.join(dir, 'concept.json');
fs.writeFileSync(docFile, JSON.stringify({ body: { landingConcepts: [
  { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
    layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' }] } }));
const order = { client: 'c', brand: { kind: 'existing' }, orderVersion: 1,
  signed: ['website-concept'], picks: [], spend: { cap: 3 },
  orderId: 'o1', payments: [{ order: 'o1', paid: true }],
  records: [{ artifact: 'council-record' }, { artifact: 'concept-preview' },
    { artifact: 'website-concept', files: [docFile] }] };
const put = () => {
  const f = path.join(fs.mkdtempSync(path.join(dir, 'o-')), 'order.json');
  fs.writeFileSync(f, JSON.stringify(order));
  return f;
};
const ANSWER = 'Mubin is a marketing studio in Dubai that serves businesses '
  + 'across the UAE. The team plans the work, makes each piece, and shows '
  + 'it to the client for approval before anything is published, with the '
  + 'scope and price model written down first.';
const mount = (id, props = '{}') => `<div data-mf-block="${id}" `
  + `data-mf-props='${props}' style="min-height:200px"><p>${ANSWER}</p></div>`;
const page = (...m) => `<!doctype html>\n<html lang="en" dir="ltr"><head>`
  + `<title>Mubin</title></head><body><header>Mubin</header><main>`
  + `<h1>Clear</h1><p>${ANSWER}</p>${m.join('')}`
  + `${'<p>x</p>'.repeat(400)}</main></body></html>`;

const build = async (pages, extra = {}) => {
  const f = put();
  const asks = [];
  const ask = async (r) => { asks.push(r.task);
    return { text: pages[Math.min(asks.length, pages.length) - 1],
      costUsd: 0.1, model: 'claude-sonnet-5-5' }; };
  const m = makersFor({ live: true, ask: stepAsk(ask), loop: loopOf(false),
    clip: async () => [], blocks: summaryOf(), ...extra })['website-build'];
  const r = await m({ order: JSON.parse(fs.readFileSync(f, 'utf8')),
    file: f, jobNumber: 'j' });
  return { r, asks, build: path.join(path.dirname(f), 'build') };
};

test('the task carries the block list and the system text allows mounts',
  async () => {
    const { asks } = await build([page(mount('fluid-ink'))]);
    assert.match(asks[0], /\[DATA the blocks you may place/);
    assert.match(asks[0], /- shader-sky: /);
    assert.ok(!/shader-aurora/.test(asks[0]), 'banned: aurora (4se-C09)');
    assert.match(asks[0], /holds no files/);
    const none = await build([page()], { blocks: '' });
    assert.ok(!/blocks you may place/.test(none.asks[0]));
  });

test('with no list given, the list is the website pool\'s own segment '
  + '(R4, 4vc)', async () => {
  const { asks } = await build([page()], { blocks: undefined });
  assert.ok(asks[0].includes(poolBlocks()), 'the pool\'s block list');
  assert.match(asks[0], /- shader-sky: .*Budget: [\d.]+ KB gzip\./s);
  assert.ok(!/shader-aurora/.test(asks[0]), 'banned: aurora (4se-C09)');
});

test('a page with mounts is filed assembled, before the layer',
  async () => {
    const { r, build: out } = await build([page(mount('shader-sky'),
      mount('fluid-ink'))], { origin: 'https://example.test',
    now: '2026-12-20' });
    assert.ok(r.records, JSON.stringify(r));
    const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
    assert.ok(fs.existsSync(path.join(out, RUNTIME)));
    assert.deepEqual(assembledFaults(html, out), []);
    assert.match(html, /Content-Security-Policy/);
    // the technical layer ran after: its head tags are in the page
    assert.match(html, /application\/ld\+json|<link rel="canonical"/);
    const a = r.records[0].assembled;
    assert.deepEqual(a.blocks, ['shader-sky', 'fluid-ink']);
    assert.match(a.hash, /^sha256-/);
  });

test('a refused mount is told in words, once; then the page is dropped',
  async () => {
    const bad = page(mount('shader-sky', '{"shader":"nope"}'));
    const { r, asks, build: out } = await build([bad]);
    assert.equal(asks.length, 2);
    assert.match(asks[1], /Your page was refused: .*not one of the listed/);
    assert.equal(r.ok, false);
    assert.ok(!fs.existsSync(path.join(out, 'index.html')));
    assert.ok(!fs.existsSync(path.join(out, RUNTIME)));
    const heal = await build([bad, page(mount('fluid-ink'))]);
    assert.ok(heal.r.records, JSON.stringify(heal.r));
    assert.equal(heal.asks.length, 2);
  });

test('an aurora mount is refused by the UI bans, not placed', async () => {
  const r = await build([page(mount('shader-aurora'))]);
  assert.equal(r.r.ok, false);
  assert.match(r.r.message, /blob-bg: blob, mesh or aurora/);
});

test('the model\'s own script is refused; no mount, no runtime', async () => {
  const s = page(mount('fluid-ink')).replace('</main>',
    '<script>x()</script></main>');
  const r = await build([s]);
  assert.equal(r.r.ok, false);
  assert.match(r.r.message, /a script/);
  const plain = await build([page()]);
  assert.ok(plain.r.records);
  assert.ok(!fs.existsSync(path.join(plain.build, RUNTIME)));
  assert.equal(plain.r.records[0].assembled, undefined);
});

test('an order file is copied beside the page and may be named', async () => {
  const f = path.join(dir, 'shoe.glb');
  fs.writeFileSync(f, 'glb');
  const r = await build([page(mount('fluid-ink'))], { assets: [f] });
  assert.ok(r.r.records);
  assert.ok(fs.existsSync(path.join(r.build, 'assets', 'shoe.glb')));
  assert.match(r.asks[0], /assets\/shoe\.glb/);
});
