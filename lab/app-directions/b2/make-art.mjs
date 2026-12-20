// NODE_USE_ENV_PROXY=1 node --import tsx lab/app-directions/b2/make-art.mjs
//   [--dry] [--redo] [name ...]
// Nano Banana 3 (text to image), through the repo's typed path only:
// planFalEndpoint plans and prices the body, runFalOp sends it, and the
// usage gateway (gatedHttp) is the seam, so every call is metered and held
// to the USD 8 cap (job INT-b2-art). Prompts are English; no text in any
// picture. ART_OUT names another folder to write to.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROMPTS } from './art-prompts.mjs';
const root = new URL('../../../', import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.env.ART_OUT ?? path.join(here, 'art');
process.env.MF_JOBS_ROOT ??= path.join(here, 'jobs');
const m = await import(new URL('packages/media-gen/src/index.ts', root).href);
const usage = await import(new URL('tools/lib/usage.mjs', root).href);
const { motionNoteCheck } = await import(new URL(
  'packages/host-prod/src/note-source.ts', root).href);
const args = process.argv.slice(2);
const names = args.filter((a) => !a.startsWith('--'));
const check = await motionNoteCheck()('agency');
const jobDir = path.join(process.env.MF_JOBS_ROOT, 'internal', 'INT-b2-art');
usage.writeCap(jobDir, 8);
const ctx = { client: 'agency', key: 'x', http: usage.gatedHttp,
  timeoutMs: 600_000, filmDelivery: 'inline', ceilings: {}, references: [],
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)) };
fs.mkdirSync(out, { recursive: true });
for (const [name, p] of Object.entries(PROMPTS)) {
  if (names.length && !names.includes(name)) continue;
  const file = path.join(out, name + '.png');
  if (fs.existsSync(file) && !args.includes('--redo')) continue;
  const op = m.planFalEndpoint('google/nano-banana-3', { prompt: p.prompt,
    aspect_ratio: p.ratio, resolution: '1K', num_images: 1,
    output_format: 'png' }, { check, uploads: [],
    facts: { inputPictures: 0 } });
  if (op.ok === false) { console.log(name, 'refused:', op.message); continue; }
  console.log(name, 'planned');
  if (args.includes('--dry')) continue;
  const got = await usage.withUsage({ job: 'INT-b2-art', step: 'imagery',
    role: 'media-generation' }, () => m.runFalOp(ctx, op));
  if (got.ok === false || !got.files?.[0]) {
    console.log(name, 'failed:', got.message ?? 'no picture'); continue;
  }
  fs.writeFileSync(file, Buffer.from(got.files[0]));
  console.log(name, 'written');
}
console.log('spent USD', usage.spentUsd(usage.readUsage(jobDir)));
