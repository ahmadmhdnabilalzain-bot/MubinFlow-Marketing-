// Client memory through the real social order seams, on fakes (no
// model, no paid call, FIXTURE client): delivery files the pieces,
// results read attach to them, the next order's agents read the history,
// a repeated idea or picture is refused. Run under tsx by
// tools/client-memory-wiring.test.mjs; prints one line of JSON.
import { SEAT_YES } from './seat-yes.mjs';
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { socialSeams } from './social-approved-seams.mjs';
import { clientDirIn } from './client-memory-hooks.mjs';
import { readRecord } from './client-record.mjs';

const sharp = createRequire(new URL('../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'cm-seams-'));
// the delivery zip stays with the case's files, never in the tree
process.env.MARKETING_ZIPS_DIR = path.join(base, 'zips');
const AT = '2026-12-21T08:00:00Z';
const png = (f) => sharp(Buffer.from(Array.from({ length: 4096 },
  (_, i) => f(i % 64, Math.floor(i / 64)))), { raw: { width: 64,
  height: 64, channels: 1 } }).png().toBuffer();
const A = await png((x, y) => (x * 3 + y) % 256);
const B = await png((x, y) => ((x - 32) ** 2 + (y - 32) ** 2) % 256);
const post = (picture, en) => ({ kind: 'post', platform: 'instagram',
  day: '2026-12-28', picture, caption: { en, ar: 'نخبز لكم كل صباح.' } });
const FIRST = post('Loaves on marble in morning light',
  'Fresh loaves at dawn. Order before ten.');

// a job holds one order, so each order's seams have a job of their own
let jobs = 0;
function seams(writes, perf, bytes, seen) {
  const queue = [...writes];
  const agents = {
    write: async (b) => { seen.write.push(b); return [queue.shift()]; },
    repair: async (b, p, why) => { seen.repair.push(why);
      return queue.shift() ?? p; },
    seat: async (b) => { seen.seat.push(b); return SEAT_YES; },
    revise: async (_b, p) => p };
  return socialSeams({ arabicGate: standInArabic,
  agents, base, platform: 'instagram', memory: true,
    jobsRoot: path.join(base, 'jobs'), job: `INT-social-fx${++jobs}`,
    pictures: async () => ({ bytes, standIn: false }),
    performanceOf: async () => perf,
    briefOf: async () => ({ languages: ['en'],
        business: 'Fixture Bakery', sector: 'bakery',
      goals: 'orders', tone: 'warm' }) });
}
const seen = () => ({ write: [], repair: [], seat: [] });
const out = {};

// order 1: a new client; delivery files the piece
const s1 = seen();
const o1 = seams([FIRST], [], A, s1);
const set1 = await o1.makeSet('fx', 'o1', 1, AT);
const a1 = await o1.senior('fx', 'o1', set1.pieces[0]);
const d1 = await o1.deliver('fx', 'o1', [a1.piece]);
const rec1 = readRecord(clientDirIn(base, 'fx'));
out.order1 = { ok: set1.ok && d1.ok, filed: rec1.pieces.map((p) => p.id),
  hashed: rec1.pieces[0]?.pictures?.[0]?.hash?.length === 16,
  newClient: /new client/.test(s1.write[0].clientHistory) };

// order 2: results read attach; the agents read the history; a repeat is
// sent back to the writer and the repair names the earlier piece
const s2 = seen();
const perf = [{ adId: 'ad-1', variantId: 'o1/p1', impressions: 2000,
  clicks: 50, spend: 60 }];
const repeat = post(FIRST.picture, 'Another line entirely, here today.');
const fresh = post('A night market of dates under lanterns',
  'Dates by lantern light. Open after sunset.');
const o2 = seams([repeat, fresh], perf, B, s2);
const set2 = await o2.makeSet('fx', 'o2', 1, AT);
await o2.senior('fx', 'o2', set2.pieces[0]);
const rec2 = readRecord(clientDirIn(base, 'fx'));
out.order2 = { ok: set2.ok, repairs: s2.repair.length,
  why: s2.repair[0]?.[0], resultsAttached: rec2.pieces[0].results?.period
    === '2026-12' && rec2.pieces[0].results.metrics.ctr === 0.025,
  writerReadHistory: /Fresh loaves at dawn/.test(s2.write[0].clientHistory)
    && /Bar to beat/.test(s2.write[0].clientHistory)
    && /ctr: 2\.50%/.test(s2.write[0].clientHistory),
  seatReadHistory: /Fresh loaves at dawn/.test(s2.seat[0].clientHistory) };

// order 3: a writer that keeps repeating is refused with the piece named
const o3 = seams([repeat, repeat, repeat, repeat], [], B, seen());
const set3 = await o3.makeSet('fx', 'o3', 1, AT);
out.order3 = { ok: set3.ok, message: set3.message };

// order 4: a new idea on a near-identical picture is refused
const o4 = seams([fresh], [], A, seen());
const set4 = await o4.makeSet('fx', 'o4', 1, AT);
out.order4 = { ok: set4.ok, message: set4.message };
console.log(JSON.stringify(out));
