// Runs the cases of tools/social-order-next.test.mjs under tsx: the real
// wiring and seams, stand-in writer, seats and pictures (no paid call).
import { SEAT_YES } from './seat-yes.mjs';
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialOrderWiring } from './social-order-wiring.mjs';
import { REAL } from './social-film.mjs';
import { standInPng } from './social-pictures.mjs';
import { dryAgents } from './social-calendar-dry-agents.mjs';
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
      picture: `Loaf ${'ABCDEFGHIJKLMNOP'[n]} on marble, morning light`,
      caption: { en: `Loaf ${'ABCDEFGHIJKLMNOP'[n]}, ready by 3 pm.`,
        ar: `رغيف ${'أبتثجحخدذرزسشصضط'[n]} جاهز.` } }]; },
  seat: async () => SEAT_YES, repair: async (_b, p) => p,
  revise: async (_b, p) => p };
const { ports } = await socialOrderWiring({ arabicGate: standInArabic,
  records: memoryRecords(),
  model: 'stand-in', base, jobsRoot: path.join(base, 'jobs'), agents,
  catalogue: '', memory: false, pictures: dryAgents().picture,
  briefOf: async () => ({ languages: ['en', 'ar'],
    business: 'K',
    sector: 'bakery', offer: 'bread ready by 3 pm', goals: 'orders',
    tone: 'warm' }) });
// planted: the picture maker could not make a real picture
const grey = await socialOrderWiring({ arabicGate: standInArabic,
  records: memoryRecords(),
  model: 'stand-in', base: path.join(base, 'grey'),
  jobsRoot: path.join(base, 'grey', 'jobs'), agents, catalogue: '',
  memory: false, pictures: async () => ({ bytes: standInPng(64), standIn: true,
    why: 'review held (4ts)' }), standIns: false,
  briefOf: async () => ({ languages: ['en', 'ar'],
    business: 'K', sector: 'bakery', offer: 'bread ready by 3 pm',
    goals: 'orders', tone: 'warm' }) });

// a month of posts: these cases are about one picture piece at a time
const month = { count: 16, firstDay: '2026-12-28',
  mix: { static: 16, carousel: 0, motion: 0, cinematic: 0 } };
const at = '2026-12-22T08:00:00Z';
const a = await ports.makeNext('c', 'o', 0, at, [], month);
const b = await ports.makeNext('c', 'o', 1, at, ['warmer light'], month);
const past = await ports.makeNext('c', 'o', 16, at, [], month);
const kept = (id) => fs.existsSync(path.join(base, 'pieces', 'c', 'o',
  `${id}.json`));
const seen = await ports.senior('c', 'o', b.piece);
// the four-piece order: a video comes as its script, nothing is made
const dry = dryAgents(), rendered = [];
const films = await socialOrderWiring({ arabicGate: standInArabic,
  records: memoryRecords(),
  model: 'stand-in', base: path.join(base, 'films'),
  jobsRoot: path.join(base, 'jobs'), agents: dry.agents,
  pictures: dry.picture, motion: { refusal: REAL.refusal,
    render: async (x) => { rendered.push(x.id); return { ok: false }; } },
  catalogue: '', memory: false, briefOf: async () => ({ languages: ['en', 'ar'],
    business: 'K',
    sector: 'bakery', offer: 'bread ready by 3 pm', goals: 'orders',
    tone: 'warm' }) });
const four = { count: 4, firstDay: '2026-12-28',
  mix: { static: 1, carousel: 1, motion: 1, cinematic: 1 } };
const videos = [];
for (const n of [2, 3]) {
  videos.push(await films.ports.makeNext('c', 'o', n, at, [], four));
}
const grey1 = await grey.ports.makeNext('c', 'o', 0, at, [], month);
asked.pop();
console.log(JSON.stringify({ grey: grey1, videos, rendered, a, b, past, asked,
  kept: [kept('p1'), kept('p2')],
  files: b.piece?.files.length, senior: seen.ok }));
