#!/usr/bin/env node
process.env.MF_USAGE_SERVICE ??= 'social-content';
// Two photoreal pictures of a client's world for its profile (LEDGER
// 4sg, 4sq): the graphic designer's agent writes the art direction from
// the order, Nano Banana 3 on fal makes each picture (text to image,
// 16:9, 2K), never stock. Making only: nothing is judged (4sm), and the
// run says so. Every call is metered into the job folder's usage.jsonl
// under a cap. PAUSED by LEDGER 4tr: it refuses to run while the hold
// stands. Run under `node --import tsx`.
//   node --import tsx tools/profile-pictures.mjs --order <order-folder>
//     --out <dir> [--cap 1]
import 'tsx';
import { keptThenLetGo, paidJobsDir }
  from './lib/paid-jobs.mjs';
import './lib/logo-tsx.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { claudeAsk as raw } from './lib/claude-ask.mjs';
import { ensureReferences } from './lib/ensure-references.mjs';
import { orderAsk } from './lib/order-context.mjs';
import { buildSystem } from './media-review.mjs';
import { withUsage, writeCap, writeOrderId, gatedHttp } from
  './lib/usage.mjs';
import { generateWith } from './lib/gen-loop-ports.mjs';
import { pathToFileURL } from 'node:url';
import { loopConfig, loopModels } from './lib/gen-loop-config.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['picture-person', 'picture-product'];

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`);
  return i < 0 ? d : process.argv[i + 1]; };
const ENDPOINT = 'google/nano-banana-3';
const JOB = 'C-9001-J002';
const here = new URL('../', import.meta.url);

const BRIEF_RULES = 'Write the art direction for two photographs for the '
  + 'client\'s company profile, to be made by an image model. Photoreal, '
  + 'art-directed, shot as a real photographer would: lens, light, time '
  + 'of day, framing, one clear subject. Pictures of THIS client\'s own '
  + 'world (its place, product, craft, the light of the Emirates), never '
  + 'stock-looking, no text, no logos, no signs with words, no readable '
  + 'faces. The palette of the brand colours should show in the objects '
  + 'and light. "hero" is a wide scene that opens the page; "detail" is '
  + 'a close, textured moment that works cropped to a wide strip. Reply '
  + 'JSON only: {"hero":"...","detail":"..."} each 60 to 120 words.';

/** The loop's render port (LEDGER 4ty): one Nano Banana 3 picture. */
async function imageOf(prompt, step, d, planId) {
  const m = await import(new URL('packages/media-gen/src/index.ts',
    here).href);
  const { motionNoteCheck } = await import(new URL(
    'packages/host-prod/src/note-source.ts', here).href);
  const check = await motionNoteCheck()('agency');
  if (!check) throw new Error('the reference notes are not on disk (4pk)');
  const op = m.planFalEndpoint(ENDPOINT, { prompt, aspect_ratio: '16:9',
    resolution: '2K', num_images: 1, output_format: 'png' },
  { check, uploads: [], facts: { inputPictures: 0 } });
  if (op.ok === false) throw new Error(`image plan refused: ${op.message}`);
  console.log(`${step}: planned at USD ${(op.cost / 1e6).toFixed(4)}`);
  const ctx = { client: 'agency', key: 'x', http: d.http ?? gatedHttp,
    timeoutMs: 600_000, filmDelivery: 'inline', ceilings: {},
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)), references: [],
    ...(d.http ? {} : { jobs: paidJobsDir() }) };
  const got = await withUsage({ actions: ACTIONS,
    job: JOB, step, role: 'graphic-designer',
    planId }, () => m.runFalOp({ ...ctx, planId }, op));
  if (got.ok === false) throw new Error(`image call failed: ${got.message}`);
  if (!got.files?.[0]) throw new Error('no picture came back');
  // kept in the job's folder before the record is let go
  keptThenLetGo(d.http ? undefined : paidJobsDir(), got);
  const bytes = Buffer.from(got.files[0]);
  return { bytes, content: bytes, files: [{ name: 'picture.png', bytes }],
    note: step, costUsd: got.cost / 1e6, model: 'nano_banana_3',
    route: 'fal' };
}

/** One picture through the five-step loop: Sonnet writes the full
 * prompt from the art direction, the picture is rendered, Opus reviews
 * it, Sonnet adjusts the prompt, the final is rendered. */
function pictureLoop(k, direction, ask, d) {
  const step = (c) => `profile-picture-${k}-${c}`;
  return generateWith({ actions: ACTIONS,
    id: `${JOB}:profile-${k}`, kind: 'picture',
    service: 'social-content', madeBy: 'gateway', premakeConfig: d.premake,
    task: `Write the full prompt of the ${k} picture. Answer with the `
      + `prompt only.\n\n${direction}` },
  (c) => withUsage({ actions: ACTIONS,
    job: JOB, step: step(c.step), role:
    'graphic-designer' }, () => ask(c)),
  { config: d.config, folder: { job: JOB, root: process.env.MF_JOBS_ROOT },
    render: ({ plan, stage, planId }) => imageOf(plan,
      step(`render-${stage}`), d, planId) });
}

export async function main() {
  const orderDir = path.resolve(arg('order'));
  const out = path.resolve(arg('out'));
  fs.mkdirSync(out, { recursive: true });
  const root = path.resolve(arg('jobs-root', path.join(out, 'jobs')));
  const jobDir = path.join(root, 'clients', 'C-9001', 'jobs',
    `${JOB}-pictures`);
  fs.mkdirSync(jobDir, { recursive: true });
  writeCap(jobDir, Number(arg('cap', '1')));
  writeOrderId(jobDir, 'logo-cafe-1');
  process.env.MF_JOBS_ROOT = root;
  // Visual making is paused (LEDGER 4tr) and judging is held (4oj): this
  // refuses to run while either stands.
  await ensureReferences({ pack: ['graphic-designer'] });
  const orderFile = path.join(orderDir, '..', 'order-file', 'order.json');
  const ask = orderAsk(raw, fs.existsSync(orderFile) ? orderFile : undefined);
  const route = JSON.parse(fs.readFileSync(path.join(orderDir,
    'overrides.json'), 'utf8'));
  const { text: system } = buildSystem('graphic-designer');
  const asked = await withUsage({ actions: ACTIONS,
    job: JOB, step: 'profile-picture-brief',
    role: 'graphic-designer' }, () => ask({ work: 'design-deliverable',
      model: loopModels(loopConfig()).draft,
    system, task: `${BRIEF_RULES}\nBrand route: ${JSON.stringify(
      Object.values(route)[0] ?? {})}` }));
  fs.writeFileSync(path.join(out, 'art-direction.txt'), asked.text);
  const dir = JSON.parse(/\{[\s\S]*\}/.exec(asked.text)[0]);
  const made = {};
  for (const k of ['hero', 'detail']) {
    const r = await pictureLoop(k, dir[k], ask, {});
    fs.writeFileSync(path.join(out, `${k}.loop.json`),
      JSON.stringify(r.record, null, 1));
    if (r.held) {
      console.log(`${k}: review held (4ts); not final`);
      continue;
    }
    fs.writeFileSync(path.join(out, `${k}.png`), r.content);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(out,
      `${k}.png`), '-q:v', '3', path.join(out, `${k}.jpg`)]);
    made[k] = r.costUsd;
  }
  console.log(`pictures made: ${JSON.stringify(made)}; nothing judged `
    + '(ready to judge, LEDGER 4sm)');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((e) => { console.error(e.stack); process.exit(1); });
}
