// Free dry run of client memory (no model, no paid call, no real
// order): a FIXTURE client, invented, takes two orders in a row. Prints
// the run; filed as docs/verification/client-memory.txt.
//   node tools/client-memory-dry-run.mjs > docs/verification/client-memory.txt
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { dhashOfImage } from './lib/phash.mjs';
import { addPiece, attachResults, readRecord, writeRecord }
  from './lib/client-record.mjs';
import { clientNoveltyFaults } from './lib/client-novelty-gate.mjs';
import { orderContext } from './lib/order-context.mjs';
import { reviewTask } from './lib/make-concept.mjs';
import { reportAgainstBar } from './lib/client-bar.mjs';
import { FIXTURE } from './lib/client-fixture.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'client-memory-run-'));
const say = (s = '') => console.log(s);
const png = (f) => sharp(Buffer.from(Array.from({ length: 4096 },
  (_, i) => f(i % 64, Math.floor(i / 64)))), { raw: { width: 64,
  height: 64, channels: 1 } }).png().toBuffer();
const pic = { ramp: (x, y) => (x * 3 + y) % 256,
  rampLit: (x, y) => Math.min(255, (x * 3 + y) % 256 + 6),
  rings: (x, y) => ((x - 32) ** 2 + (y - 32) ** 2) % 256,
  weave: (x, y) => (x * y * 7) % 256 };
const hashOf = async (n) => ({ name: n, hash: await dhashOfImage(
  await png(pic[n])) });

const concept = (id, idea, headline, world, hero, p) => ({ id,
  headline, status: 'approved', distinct: { name: idea, idea, story: idea,
    visualWorld: world, heroDevice: hero }, pictures: p });

const ORDER1 = async () => [
  concept('a1', 'a countdown to the first date harvest',
    'Forty days until the first date drops', 'film', 'video',
    [await hashOf('ramp')]),
  concept('a2', 'a gift box built one date at a time',
    'Build a gift box in five dates', 'product-macro', 'photograph',
    [await hashOf('rings')])];
const toPiece = (c, date, format, ch = 'instagram') => ({ id: c.id, date,
  channel: ch, format, idea: c.distinct.idea, hook: c.headline,
  visualWorld: c.distinct.visualWorld, heroDevice: c.distinct.heroDevice,
  paletteFamily: 'warm', pictures: c.pictures });

say(`CLIENT MEMORY DRY RUN: ${FIXTURE}`);
say('No model, no paid call, no real order. Client: "Fixture Dates Co" '
  + '(invented).');
say();
say('== ORDER 1 (a new client, 2026-09-10) ==');
const o1 = { clientRecord: { dir, asOf: '2026-09-10' }, intake: {},
  records: [] };
const set1 = await ORDER1();
say(`context history: ${orderContext(o1).split('Client history')[1]
  .split('[END DATA]')[0].replace(/^[^:]*: /, '')}`);
say(`novelty gate on the first set: ${JSON.stringify(
  clientNoveltyFaults(o1, set1))} (nothing to repeat)`);
let rec = readRecord(dir);
rec = addPiece(rec, toPiece(set1[0], '2026-09-10', 'reel-15s'));
rec = addPiece(rec, toPiece(set1[1], '2026-09-12', 'carousel-5'));
writeRecord(dir, rec);
say('delivered and filed: a1 (reel-15s), a2 (carousel-5)');
rec = attachResults(rec, 'a1', { period: '2026-09', impressions: 40000,
  metrics: { ctr: 0.021, cpc: 1.4 } });
rec = attachResults(rec, 'a2', { period: '2026-09', impressions: 30000,
  metrics: { ctr: 0.012, cpc: 2.1 } });
writeRecord(dir, rec);
say('results read for the month (labelled fixture figures): a1 ctr 2.1%, '
  + 'a2 ctr 1.2%');
say();
say('== ORDER 2 (the same client, 2026-10-05) ==');
const o2 = { clientRecord: { dir, asOf: '2026-10-05' }, intake: {},
  records: [] };
const ctx = orderContext(o2);
const hist = ctx.split('Client history')[1].split('[END DATA]')[0];
say(`maker context carries the history: ${/Forty days/.test(ctx)}`);
const rev = reviewTask({}, undefined, undefined, '', ctx);
say(`reviewer task carries the same history: ${rev.includes(hist)}`);
say(`history block:\n${hist.replace(/^[^:]*: /, '')}`);
say();
const bad = [
  concept('b1', 'a countdown to the first date harvest, retold',
    'Something new', 'collage', 'cutout-portrait', []),
  concept('b2', 'an evening market of dates', 'Forty days until the '
    + 'first date drops', 'architectural', 'map-or-diagram', []),
  concept('b3', 'a quiet stall at dusk', 'Meet us after sunset',
    'illustration', 'illustration', [await hashOf('rampLit')])];
say('attempt 1: a repeated idea, a repeated hook and a re-lit copy of an '
  + 'earlier picture:');
for (const f of clientNoveltyFaults(o2, bad)) say(`  REFUSED ${f}`);
const good = [concept('c1', 'a night market of dates', 'Meet us after '
  + 'sunset', 'collage', 'cutout-portrait', [await hashOf('weave')])];
const faults = clientNoveltyFaults(o2, good);
say('attempt 2: a new idea, hook, visuals and picture; the winning format '
  + `reel-15s is not compared, so it may be used again: ${faults.length
    === 0 ? 'ALLOWED' : faults}`);
say();
const m = reportAgainstBar(readRecord(dir), { instagram: { ctr: 0.025,
  cpc: 1.9 } });
say('monthly report against the bar (fixture figures for 2026-10):');
for (const l of m) say(`  ${l}`);
