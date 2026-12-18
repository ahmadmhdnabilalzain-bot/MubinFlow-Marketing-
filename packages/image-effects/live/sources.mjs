// The three source pictures the effects are judged on (brief w-gap,
// USD 1 at most for the unit): our own, from Higgsfield (Soul) through the
// metered gateway, job INT-image-fx. Written to
// lab/w-gap-image-fx/src/*.jpg. Needs ffmpeg.
//   node --import tsx packages/image-effects/live/sources.mjs [--redo]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../../..');
const OUT = path.join(root, 'lab/w-gap-image-fx/src');
const RELAY = 'https://mf-gemini-relay.mubinflow.workers.dev/'
  + 'generativelanguage.googleapis.com/v1beta/interactions';
const TAIL = ' Real photograph look, sharp, no text, no letters, no logos,'
  + ' no watermark.';
export const SOURCES = [
  ['portrait', '3:4', 'Studio portrait of a man in his thirties with a '
    + 'trimmed beard and a dark roll-neck, side-lit by a warm window, '
    + 'plain deep teal wall behind him, shallow depth of field.'],
  ['dunes', '3:4', 'Desert dunes at golden hour with a lone '
    + 'four-wheel-drive vehicle and long shadows, hazy sky, crisp sand '
    + 'ripples in the foreground.'],
  ['bottle', '3:4', 'A glass perfume bottle with an amber liquid on a '
    + 'rippled silk cloth, rim light, soft reflections, dark studio '
    + 'background, premium product photograph.'],
];

const API = 'https://api.higgsfield.ai';
const MODEL = 'higgsfield-ai/soul/v2/standard';

async function make(subject, ratio, gatedFetch, withUsage) {
  // The proxy swaps the dummy key for the real one.
  const key = { authorization: 'Key dummy:dummy' };
  const call = (url, init) => withUsage({ job: 'INT-image-fx',
    step: 'source', role: 'media-generation' }, () => gatedFetch(url,
    { ...init, headers: { ...key, ...init.headers } }));
  const r = await call(`${API}/${MODEL}`, { method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prompt: subject + TAIL, aspect_ratio: ratio,
      resolution: '1080p' }) });
  if (!r.ok) throw new Error(`submit ${r.status} `
    + `${(await r.text()).slice(0, 200)}`);
  const job = await r.json();
  for (let i = 0; i < 80; i++) {
    const s = await (await call(job.status_url, { method: 'GET' })).json();
    if (s.status === 'completed') return s.images?.[0]?.url;
    if (['failed', 'nsfw', 'canceled'].includes(s.status)) {
      throw new Error(`job ${s.status}`);
    }
    await new Promise((ok) => setTimeout(ok, 3000));
  }
  throw new Error('job timed out');
}

export async function main(argv) {
  const { ensureReferences } = await import(
    '../../../tools/lib/ensure-references.mjs');
  await ensureReferences({ pack: ['media-generation'] });
  process.env.MF_JOBS_ROOT ??= path.join(root, 'lab/w-gap-image-fx/jobs');
  fs.mkdirSync(OUT, { recursive: true });
  const dir = path.join(process.env.MF_JOBS_ROOT, 'internal',
    'INT-image-fx');
  const { writeCap, withUsage, gatedFetch } = await import(
    '../../../tools/lib/usage.mjs');
  writeCap(dir, 1);
  for (const [name, ratio, subject] of SOURCES) {
    const file = path.join(OUT, `${name}.jpg`);
    if (fs.existsSync(file) && !argv.includes('--redo')) continue;
    const url = await make(subject, ratio, gatedFetch, withUsage);
    if (!url) throw new Error(`${name}: no picture came back`);
    const raw = path.join(OUT, `${name}.raw`);
    fs.writeFileSync(raw, Buffer.from(await (await fetch(url))
      .arrayBuffer()));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf',
      'scale=582:-2', '-q:v', '3', file], { stdio: 'inherit' });
    fs.rmSync(raw);
    console.log(`${name} written`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
