// node --import tsx replay.mjs <out dir> <job dir> [unit=saved.json]...
// Replays a whole-site build for free: each named unit answers from its saved
// file in <job dir>/site-work, every other design gets a plain stand-in and
// every review passes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { keepMade } from './made.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const lib = (name) => import(path.join(ROOT, 'tools/lib', name));
const [out, job, ...pairs] = process.argv.slice(2);
const saved = Object.fromEntries(pairs.map((p) => p.split('=')));
const outDir = path.resolve(out);
const jobDir = path.resolve(job);
const orderFile = path.join(outDir, 'replay', 'order.json');
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const PLAIN = { ground: 'dark', accent: '#F7C948', scene: 'none', css: '' };

function passAll(system, task) {
  const ids = [...`${system}\n${task}`.matchAll(/^## segment (\S+)/gm)];
  const checked = ids.map((x) => ({ segment: x[1], reason: 'free replay' }));
  return JSON.stringify({ adjustments: [], checked });
}

async function ask({ unit, model, step, system, task }) {
  if (step === 'review') {
    return { text: passAll(system, task), model, costUsd: 0 };
  }
  const file = saved[String(unit)];
  const text = file
    ? readJson(path.join(jobDir, 'site-work', file)).content
    : JSON.stringify(PLAIN);
  return { text, model, costUsd: 0 };
}

async function maker() {
  const { buildMaker } = await lib('website-build-maker.mjs');
  const { standInOrder } = await lib('site-build-standin.mjs');
  fs.mkdirSync(path.join(outDir, 'si'), { recursive: true });
  const loop = readJson(path.join(ROOT, 'org/gen-loop.json'));
  loop.reviewHold = { held: false, lifts: [] };
  return buildMaker({ loop, ...standInOrder(path.join(outDir, 'si')).deps,
    live: true, ask, keep: true, look: null,
    jobsRoot: path.dirname(orderFile), origin: undefined, name: undefined,
    assets: undefined, read: undefined });
}

process.chdir(ROOT);
const { guidelinesOf } = await lib('plan-guidelines.mjs');
const { config } = await lib('pre-make.mjs');
fs.mkdirSync(path.dirname(orderFile), { recursive: true });
fs.copyFileSync(path.join(jobDir, 'order.json'), orderFile);
const build = await maker();
const result = await build({ order: readJson(orderFile), file: orderFile,
  step: 'website-build', jobNumber: 'INT-replay',
  guidelines: guidelinesOf(config()) });
console.log(JSON.stringify(result, null, 1).slice(0, 3000));
for (const f of keepMade(result, { replayDir: path.dirname(orderFile),
  jobDir })) console.log(`kept ${f}`);
