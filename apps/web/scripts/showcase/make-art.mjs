// The pictures of a written prompt set (tools/prompt-set.mjs): Nano
// Banana 3 on fal at 2K, each call metered against the job's cap. A
// picture already on disk is not bought again. From the repository root:
//   node tools/prompt-set.mjs apps/web/scripts/showcase/<set>.json
//   NODE_USE_ENV_PROXY=1 node --import tsx \
//     apps/web/scripts/showcase/make-art.mjs <jobs-folder> <records.json>
import fs from 'node:fs';
import path from 'node:path';
import { fileSet } from '../../../../tools/lib/prompt-set.mjs';
import { gatedHttp, jobDir, readUsage, spentUsd, withUsage, writeCap }
  from '../../../../tools/lib/usage.mjs';
import { paidJobsDir } from '../../../../tools/lib/paid-jobs.mjs';
import { guidelinesOf } from '../../../../tools/lib/plan-guidelines.mjs';
import * as media from '../../../../packages/media-gen/src/index.ts';
import { motionNoteCheck } from
  '../../../../packages/host-prod/src/note-source.ts';

const CAP_USD = 6;
const RATIO = { room: '16:9', joint: '4:5', maker: '9:16', chair: '4:5',
  ground: '4:5' };
const ART = path.join(import.meta.dirname, 'art');
const [root, records] = process.argv.slice(2);
if (!records) throw new Error('usage: make-art.mjs <jobs> <records.json>');
process.env.MF_JOBS_ROOT = path.resolve(root);
const set = JSON.parse(fs.readFileSync(records, 'utf8'));
const dir = jobDir(process.env.MF_JOBS_ROOT, set.job);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, CAP_USD);
const check = await motionNoteCheck()('agency');
if (!check) throw new Error('the reference notes are not on disk');
const files = guidelinesOf().files;

// a render names the answered call that wrote its prompt (4tz)
async function one(id, { prompt, record }) {
  const planId = record.writerCallId;
  const out = path.join(ART, `${id}.jpg`);
  if (fs.existsSync(out)) return console.log(`kept ${id}`);
  if (!RATIO[id]) throw new Error(`no ratio for ${id}`);
  const op = media.planFalEndpoint('google/nano-banana-3', { prompt,
    aspect_ratio: RATIO[id], resolution: '2K', output_format: 'jpeg' },
  { check, uploads: [] });
  if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
  const c = { client: 'agency', key: 'x', http: gatedHttp,
    timeoutMs: 600_000, filmDelivery: 'inline', ceilings: {},
    checklist: files, jobs: paidJobsDir(), planId,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)), references: [] };
  const got = await withUsage({ actions: ['picture-product'], job: set.job,
    step: id, role: 'media-generation', checklist: files, planId,
    service: 'social-content' }, () => media.runFalOp(c, op));
  if (got.ok === false) throw new Error(`${id}: ${got.message}`);
  fs.mkdirSync(ART, { recursive: true });
  fs.writeFileSync(out, Buffer.from(got.files[0]));
  console.log(`made ${id}`);
}

fileSet(set.prompts);
for (const [id, made] of Object.entries(set.prompts)) await one(id, made);
console.log(`spent in this jobs folder: ${
  spentUsd(readUsage(dir)).toFixed(3)} USD`);
