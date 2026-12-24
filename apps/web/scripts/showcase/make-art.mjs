// The example pictures of the showcase worlds: Nano Banana 3 on fal,
// each prompt written and read a second time by the prompt seat through
// the prompt door, each call metered. A picture already on disk is not
// bought again. Spend stops at LIMIT_USD. From the repository root:
//   NODE_USE_ENV_PROXY=1 node --import tsx \
//     apps/web/scripts/showcase/make-art.mjs <jobs-folder> [name ...]
import fs from 'node:fs';
import path from 'node:path';
import { PICTURES } from './art-list.mjs';
import { fileRecord } from '../../../../tools/lib/prompt-record.mjs';
import { seatAsk, writeForMaker } from
  '../../../../tools/lib/prompt-write.mjs';
import { gatedHttp, jobDir, readUsage, spentUsd, withUsage, writeCap }
  from '../../../../tools/lib/usage.mjs';
import { paidJobsDir } from '../../../../tools/lib/paid-jobs.mjs';
import { guidelinesOf } from '../../../../tools/lib/plan-guidelines.mjs';
import * as media from '../../../../packages/media-gen/src/index.ts';
import { motionNoteCheck } from
  '../../../../packages/host-prod/src/note-source.ts';

const LIMIT_USD = 3;
const MAKER = 'nano_banana_3';
const ART = path.join(import.meta.dirname, 'art');
const [root, ...only] = process.argv.slice(2);
if (!root) throw new Error('usage: make-art.mjs <jobs-folder> [name ...]');
process.env.MF_JOBS_ROOT = path.resolve(root);
const JOB = 'INT-showcase-art';
const dir = jobDir(process.env.MF_JOBS_ROOT, JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, LIMIT_USD);
const check = await motionNoteCheck()('agency');
if (!check) throw new Error('the reference notes are not on disk');
const files = guidelinesOf().files;
const ctx = (step, role) => ({ actions: ['picture-product'], job: JOB,
  step, role, checklist: files, planId: step,
  service: 'social-content' });

async function one(p) {
  const out = path.join(ART, `${p.name}.jpg`);
  if (fs.existsSync(out)) return console.log(`kept ${p.name}`);
  const made = await withUsage(ctx(p.name, 'media-generation'),
    async () => {
      const w = await writeForMaker({ ask: (q) => seatAsk(q),
        maker: MAKER, brief: p.brief });
      if (!w.prompt) throw new Error(`${p.name}: ${w.faults.join('; ')}`);
      fileRecord(w.record);
      const op = media.planFalEndpoint('google/nano-banana-3', {
        prompt: w.prompt, aspect_ratio: p.ratio, resolution: '1K',
        output_format: 'jpeg' }, { check, uploads: [] });
      if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
      const c = { client: 'agency', key: 'x', http: gatedHttp,
        timeoutMs: 600_000, filmDelivery: 'inline', ceilings: {},
        checklist: files, jobs: paidJobsDir(), planId: p.name,
        sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
        references: [] };
      const got = await media.runFalOp(c, op);
      if (got.ok === false) throw new Error(`${p.name}: ${got.message}`);
      return { bytes: Buffer.from(got.files[0]), prompt: w.prompt };
    });
  fs.writeFileSync(out, made.bytes);
  fs.writeFileSync(path.join(ART, `${p.name}.prompt.txt`),
    `${made.prompt}\n`);
  console.log(`made ${p.name}; spent ${
    spentUsd(readUsage(dir)).toFixed(3)} USD`);
}

for (const p of PICTURES) {
  if (only.length && !only.includes(p.name)) continue;
  if (spentUsd(readUsage(dir)) > LIMIT_USD - 0.15) {
    throw new Error('the picture budget is reached');
  }
  await one(p);
}
