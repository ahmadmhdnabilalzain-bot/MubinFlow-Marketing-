process.env.MF_USAGE_SERVICE ??= 'website';
// Sample pictures for the client app's demo screens (LEDGER 4nt):
// our own pictures from Nano Banana 3 through the metered gateway
// (job INT-app-art, a runaway guard only). Files go to
// lab/w-app-visual-2/art/NN.jpg. Needs ffmpeg.
//   node --import tsx tools/app-art.mjs [--redo] --pay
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
export const OUT = path.join(root, 'lab/w-app-visual-2/art');
const RELAY = `${GEMINI_V1BETA}/interactions`;
const TAIL = ' Square 1:1 food photograph, natural window light, no text, '
  + 'no letters, no logos, no people, no watermark.';
export const SUBJECTS = [
  'A fresh sourdough loaf, scored crust, on a wooden counter at dawn, '
  + 'flour dust, a blue ceramic cup of coffee beside it.',
  'A blue ceramic cup of coffee on a bakery counter next to a croissant, '
  + 'morning light.',
  'A tray of warm date and cardamom pastries on baking paper, steam, '
  + 'soft golden light.',
  'A small celebration cake with pistachio and rose petals on a pale '
  + 'plate, marble counter.',
];

async function make(i, withUsage, nb3Body, nb3Images) {
  const body = nb3Body({ prompt: SUBJECTS[i] + TAIL, refs: [],
    ratio: '1:1', tier: '1K', thinking: 'minimal' });
  const r = await withUsage({ job: 'INT-app-art', step: 'app-art',
    role: 'generation-specialist' }, () => geminiFetch(RELAY, { method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body) }));
  if (!r.ok) throw new Error(`art ${i + 1}: ${r.status} `
    + `${(await r.text()).slice(0, 200)}`);
  const img = nb3Images(await r.json())[0];
  if (!img) throw new Error(`art ${i + 1}: no picture came back`);
  const raw = path.join(OUT, `${i + 1}.raw`);
  fs.writeFileSync(raw, Buffer.from(img.bytes));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf',
    'scale=640:-2', '-q:v', '4', path.join(OUT,
      `${String(i + 1).padStart(2, '0')}.jpg`)], { stdio: 'inherit' });
  fs.rmSync(raw);
}

export async function main(argv) {
  await ensureReferences({ pack: ['media-generation'] });
  process.env.MF_JOBS_ROOT ??= path.join(root, 'lab/w-app-visual-2/jobs');
  fs.mkdirSync(OUT, { recursive: true });
  const dir = jobHome(process.env.MF_JOBS_ROOT, 'INT-app-art');
  const { writeCap, withUsage } = await import(
    './lib/usage.mjs');
  writeCap(dir, 100);
  const { nb3Body } = await import(
    '../packages/media-gen/src/google-current-image.ts');
  const { nb3Images } = await import(
    '../packages/media-gen/src/google-current-out.ts');
  for (let i = 0; i < SUBJECTS.length; i++) {
    const f = path.join(OUT, `${String(i + 1).padStart(2, '0')}.jpg`);
    if (fs.existsSync(f) && !argv.includes('--redo')) continue;
    await make(i, withUsage, nb3Body, nb3Images);
    console.log(`art ${i + 1} written`);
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
