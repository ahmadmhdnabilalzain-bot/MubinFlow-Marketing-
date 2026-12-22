// Runs the cases of tools/social-order-next.test.mjs under tsx: the real
// wiring and seams, stand-in writer, seats and pictures (no paid call).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialOrderWiring } from './social-order-wiring.mjs';
import { memoryRecords }
  from '../../packages/worker-service/src/records.ts';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'next-'));
const asked = [];
const agents = {
  write: async (_b, days, _p, _c, notes, forms) => {
    asked.push({ days, notes, forms });
    const n = asked.length;
    return [{ kind: 'post', platform: 'instagram', day: days[0],
      hashtags: ['#bakery', '#UAE', '#KestrelBakery'],
      picture: `Loaf number ${n} on marble, morning light`,
      caption: { en: `Loaf ${n}, ready by 3 pm.`,
        ar: `رغيف ${n} جاهز.` } }]; },
  seat: async () => ({ ok: true }), repair: async (_b, p) => p,
  revise: async (_b, p) => p };
const { ports } = await socialOrderWiring({ records: memoryRecords(),
  model: 'stand-in', base, jobsRoot: path.join(base, 'jobs'), agents,
  catalogue: '', memory: false, briefOf: async () => ({ business: 'K',
    sector: 'bakery', goals: 'orders', tone: 'warm' }) });

const month = { count: 16, firstDay: '2026-12-28' };
const at = '2026-12-22T08:00:00Z';
const a = await ports.makeNext('c', 'o', 0, at, [], month);
const b = await ports.makeNext('c', 'o', 1, at, ['warmer light'], month);
const past = await ports.makeNext('c', 'o', 16, at, [], month);
const kept = (id) => fs.existsSync(path.join(base, 'pieces', 'c', 'o',
  `${id}.json`));
const seen = await ports.senior('c', 'o', b.piece);
console.log(JSON.stringify({ a, b, past, asked, kept: [kept('p1'), kept('p2')],
  files: b.piece?.files.length, senior: seen.ok }));
