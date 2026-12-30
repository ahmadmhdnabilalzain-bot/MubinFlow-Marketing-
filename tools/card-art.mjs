process.env.MF_USAGE_SERVICE ??= 'logo-and-identity';
// The card pictures of the demo atlas (LEDGER 4ng, 4nv): twelve original
// editorial pictures from Nano Banana 3 through the metered gateway
// (job INT-card-art, a runaway guard only, no budget). Files go to
// packages/site-shaders/demo/art/NN.jpg. Needs ffmpeg.
//   node --import tsx tools/card-art.mjs [--only n] [--redo] --pay
import { jobHome } from './lib/job-home.mjs';
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { GEMINI_V1BETA, geminiFetch } from './lib/gemini-door.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const OUT = path.join(root, 'packages/site-shaders/demo/art');
const RELAY = `${GEMINI_V1BETA}/interactions`;
const TAIL = ' Editorial photograph or finished 3D render, portrait 2:3, '
  + 'no text, no letters, no logos, no people, no watermark.';
export const SUBJECTS = [
  'A sculptural cobalt-blue glossy organic form on a black studio '
  + 'ground, soft rim light, razor-sharp reflections.',
  'Aerial view of rippled desert dunes at golden hour, long warm '
  + 'shadows, a single thin track across the sand.',
  'A clear glass sphere on a dark reflective surface refracting a '
  + 'colourful studio light, crisp caustics, premium product render.',
  'A modern glass skyline at blue hour reflected in still water, '
  + 'violet and magenta sky, long exposure.',
  'A glowing electric plasma sphere with blue and cyan filaments on '
  + 'black, volumetric halo, macro lens.',
  'Flowing silk ribbons in deep indigo and lilac folding in soft '
  + 'studio light, shallow depth of field.',
  'A white arched colonnade in strong afternoon sun, deep shadows, '
  + 'minimal architecture photography, a hint of turquoise sky.',
  'Three polished ceramic spheres in terracotta, cream and graphite on '
  + 'a pale plaster surface, soft window light.',
  'A minimal interface mockup floating on a gradient of blue and '
  + 'periwinkle, glass panel with soft shadow, product render.',
  'A molten amber copper organic shape on a dark ground, warm glow, '
  + 'glossy highlights, studio render.',
  'A prism splitting white light into a rainbow across a dark violet '
  + 'backdrop, glass, dispersion, macro.',
  'A green oasis pool between pale sand dunes at noon, palm shadows, '
  + 'cool turquoise water, aerial photograph.',
];

async function make(i, withUsage, nb3Body, nb3Images) {
  const body = nb3Body({ prompt: SUBJECTS[i] + TAIL, refs: [],
    ratio: '2:3', tier: '1K', thinking: 'minimal' });
  const r = await withUsage({ job: 'INT-card-art', step: 'card-art',
    role: 'generation-specialist' }, () => geminiFetch(RELAY, { method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body) }));
  if (!r.ok) throw new Error(`card ${i + 1}: ${r.status} `
    + `${(await r.text()).slice(0, 200)}`);
  const img = nb3Images(await r.json())[0];
  if (!img) throw new Error(`card ${i + 1}: no picture came back`);
  const raw = path.join(OUT, `${i + 1}.raw`);
  fs.writeFileSync(raw, Buffer.from(img.bytes));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf',
    'scale=512:-2', '-q:v', '4', path.join(OUT,
      `${String(i + 1).padStart(2, '0')}.jpg`)], { stdio: 'inherit' });
  fs.rmSync(raw);
}

export async function main(argv) {
  await ensureReferences({ pack: ['media-generation'] });
  process.env.MF_JOBS_ROOT ??= path.join(root, 'lab/w-effects-beat/jobs');
  fs.mkdirSync(OUT, { recursive: true });
  const dir = jobHome(process.env.MF_JOBS_ROOT, 'INT-card-art');
  const { writeCap, withUsage } = await import(
    './lib/usage.mjs');
  writeCap(dir, 100);
  const { nb3Body } = await import(
    '../packages/media-gen/src/google-current-image.ts');
  const { nb3Images } = await import(
    '../packages/media-gen/src/google-current-out.ts');
  const only = argv.includes('--only')
    ? Number(argv[argv.indexOf('--only') + 1]) - 1 : null;
  for (let i = 0; i < SUBJECTS.length; i++) {
    if (only !== null && i !== only) continue;
    const f = path.join(OUT, `${String(i + 1).padStart(2, '0')}.jpg`);
    if (fs.existsSync(f) && !argv.includes('--redo')) continue;
    await make(i, withUsage, nb3Body, nb3Images);
    console.log(`card ${i + 1} written`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  // by hand, never by the program: nothing is bought without --pay
  const run = argv.includes('--pay')
    ? main(argv.filter((a) => a !== '--pay'))
    : Promise.reject(new Error('this buys pictures, run by hand: add --pay'));
  run.catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
