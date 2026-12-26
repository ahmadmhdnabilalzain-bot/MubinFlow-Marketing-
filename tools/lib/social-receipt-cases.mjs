// The case of tools/social-receipt.test.mjs, run under tsx: the real
// social seams make a piece with stub seats; the senior read passes it,
// and holds it once its making call is on record with no guide.
import { jobHome } from './job-home.mjs';
import { SEAT_YES } from './seat-yes.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { standInArabic } from './social-arabic.mjs';
import { socialSeams } from './social-order-seams.mjs';
import { standInPng } from './social-pictures.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'receipt-seam-'));
process.env.MARKETING_ZIPS_DIR = path.join(base, 'zips');
const post = { kind: 'post', platform: 'instagram', day: '2026-12-25',
  picture: 'Loaves on marble', caption: { en: 'Bread, ready by 3 pm.',
    ar: 'نخبز لكم كل صباح.' } };
const jobsRoot = path.join(base, 'jobs');
const seams = socialSeams({ arabicGate: standInArabic, base, jobsRoot,
  platform: 'instagram', job: 'INT-social-receipt', catalogue: 'CAT',
  agents: { write: async () => [post], repair: async (_b, p) => p,
    seat: async () => SEAT_YES, revise: async (_b, p) => p },
  pictures: async () => ({ bytes: standInPng(), standIn: true }),
  describe: async () => ({ text: 'WRITTEN DESCRIPTION' }),
  briefOf: async () => ({ languages: ['en'],
      business: 'K', offer: 'from 7 am to 3 pm',
    sector: 'bakery', goals: 'orders', tone: 'warm' }) });
const AT = '2026-12-21T08:00:00Z';
const set = await seams.makeSet('c1', 'o-receipt', 1, AT);
const [p] = set.pieces;
const dir = jobHome(jobsRoot, 'INT-social-receipt');
fs.mkdirSync(dir, { recursive: true });
const guided = await seams.senior('c1', 'o-receipt', p);
fs.appendFileSync(path.join(dir, 'usage.jsonl'), `${JSON.stringify({
  outcome: 'ok', step: 'social-repair', pool: { guides: { piece: p.id,
    actions: ['caption'], opened: [] } } })}\n`);
const bare = await seams.senior('c1', 'o-receipt', p);
const found = fs.readdirSync(base, { recursive: true })
  .find((f) => String(f).endsWith(`${p.id}-receipt.json`));
console.log(JSON.stringify({ guided, bare, kept: found
  && JSON.parse(fs.readFileSync(path.join(base, String(found)))).piece }));
