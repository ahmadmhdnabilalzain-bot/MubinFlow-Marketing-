// The doors of the build path that a real order meets after the pick
// (W-BUILD-PRECHECK), on a fixture order in a temp folder: no model,
// no picture and no paid call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { wordmarkFile } from './lib/preview-image.mjs';
import { main } from './visual-flow.mjs';
import { buildInputs } from './lib/build-assets.mjs';
import { optimisePictures } from './lib/site-images.mjs';

register();
const { MarketingWrittenConcept } = await import(
  '../packages/contract/src/marketing-landing-concepts.ts');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'precheck-'));
const put = (name, o) => {
  const f = path.join(dir, name);
  fs.writeFileSync(f, JSON.stringify(o));
  return f;
};

test('the wordmark is found in the order\'s own brand folder', () => {
  const brand = path.join(dir, 'brand');
  fs.mkdirSync(brand, { recursive: true });
  fs.writeFileSync(path.join(brand, 'mark-paper.svg'), '<svg/>');
  const order = { brand: { kind: 'existing', logo: {
    file: 'mark-ink.svg, mark-paper.svg' } } };
  assert.equal(wordmarkFile(order, {}), undefined);
  assert.equal(wordmarkFile({ ...order, brandDir: brand }, {}),
    path.join(brand, 'mark-paper.svg'));
});

test('an order with its own brand folder takes no mark from the '
  + 'agency\'s', () => {
  const own = path.join(dir, 'own');
  const agency = path.join(dir, 'agency');
  for (const d of [own, agency]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(agency, 'logo.svg'), '<svg/>');
  const order = { job: 'client', brandDir: own, brand: {
    kind: 'existing', logo: { file: 'logo.svg' } } };
  const opts = { 'brand-dir': agency };
  assert.equal(wordmarkFile(order, opts), undefined);
  fs.writeFileSync(path.join(own, 'logo.svg'), '<svg/>');
  assert.equal(wordmarkFile(order, opts), path.join(own, 'logo.svg'));
});

test('pick and motion judge nothing: the judging hold does not stop '
  + 'them (4oj)', async () => {
  const five = ['c1', 'c2', 'c3', 'c4', 'c5'];
  const order = put('order.json', { job: 'agency-only', ownSite: true,
    pictures: 5, records: [], signed: [] });
  const by = { name: 'Owner', role: 'owner' };
  await main(['pick', order, put('pick.json', { pick: 'c1', order: five,
    by, at: '2026-12-21T10:00:00Z' })]);
  await main(['motion', order, put('motion.json', { motion: 'live-3d',
    by, at: '2026-12-21T10:01:00Z' })]);
  assert.equal(process.exitCode ?? 0, 0);
  const o = JSON.parse(fs.readFileSync(order, 'utf8'));
  assert.equal(o.picks[0].pick, 'c1');
  assert.equal(o.motion.motion, 'live-3d');
});

test('the picture that paints first gets the priority, whatever its '
  + 'format: the order\'s screens are WebP', async () => {
  const html = '<img src="assets/mark.svg" alt="m" loading="lazy">'
    + '<img src="assets/home.webp" alt="h">';
  const seen = {
    'assets/mark.svg': { top: 10, fold: 900, area: 5000 },
    'assets/home.webp': { top: 300, fold: 900, area: 400000 } };
  const out = await optimisePictures(dir, html, seen);
  assert.match(out, /home\.webp" alt="h" fetchpriority="high">/);
  assert.doesNotMatch(out, /mark\.svg"[^>]*fetchpriority/);
});

test('the build refuses a missing tool, screen or wordmark before any '
  + 'seat is paid', () => {
  const concept = { screenIds: ['home'], logo: 'mark.svg' };
  const shots = path.join(dir, 'shots');
  fs.mkdirSync(shots, { recursive: true });
  const order = { brand: { kind: 'existing',
    logo: { file: 'mark.svg' } } };
  const none = { missing: () => [] };
  assert.match(buildInputs(order, concept, { missing: () => [{ tool: 'LH',
    need: 'n', fix: 'f' }] }).refusal, /missing LH/);
  assert.match(buildInputs(order, concept, none).refusal, /screens.*home/);
  fs.writeFileSync(path.join(shots, 'home.webp'), 'x');
  const held = { ...order, screensDir: shots };
  assert.match(buildInputs(held, concept, none).refusal, /wordmark/);
  fs.writeFileSync(path.join(shots, 'mark.svg'), '<svg/>');
  const ok = buildInputs(held, concept, none);
  assert.deepEqual(ok.files.map((x) => path.basename(x)),
    ['mark.svg', 'home.webp']);
});

test('a concept filed with its angle and sector pattern (4xt) still '
  + 'reads: the order\'s record store opens', () => {
  const shape = MarketingWrittenConcept.shape;
  assert.ok(shape.angle && shape.sectorPattern);
});
