// The source pictures the effects are judged on (brief w-gap): our own,
// from Higgsfield (Soul) through the metered gateway, job INT-image-fx.
// Written to lab/w-gap-image-fx/src/*.jpg. Needs ffmpeg. No money cap
// stops a run (LEDGER 4ys): each call is logged and the total printed.
//   node --import tsx packages/image-effects/live/sources.mjs [--redo]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { seatAsk, writeForMaker }
  from '../../../tools/lib/prompt-write.mjs';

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
  ['redwall', '3:4', 'Fashion portrait of a woman in profile in a black '
    + 'knit top against a saturated vermilion wall, hard side light, '
    + 'warm rim light on her cheek, eyes closed.'],
  ['skater', '3:4', 'A skateboarder in mid-air above a concrete ramp at '
    + 'dusk, deep teal sky with orange clouds, dramatic low angle, '
    + 'motion frozen, sharp.'],
  ['bust', '3:4', 'A classical marble bust of a bearded philosopher on '
    + 'a pure black background, strong dramatic side light, fine '
    + 'carved curls and beard, museum photograph.'],
  ['heron', '3:4', 'A grey heron standing in still misty water at dawn, '
    + 'pale grey sky, reeds, minimal calm composition, high detail.'],
  ['tiger', '3:4', 'Extreme close-up of a tiger face with amber eyes, '
    + 'wet fur detail, whiskers, wildlife photograph, sharp.'],
  ['forest', '3:4', 'A sunlit tropical forest path with lush green '
    + 'foliage, ferns and palms, a bright blue sky through the canopy, '
    + 'wide landscape photograph.'],
  ['tower', '3:4', 'Twin art-deco skyscrapers seen from street level '
    + 'against a clear blue sky, strong symmetry, crisp architectural '
    + 'photograph.'],
  ['tulips', '3:4', 'A bunch of red and pink tulips in a glass vase on '
    + 'a dark table, soft window light, shallow depth of field, still '
    + 'life photograph.'],
  ['eye', '3:4', 'Extreme macro of a human eye with a vivid blue iris '
    + 'and long lashes, studio lighting, razor-sharp detail.'],
  ['softportrait', '3:4', 'A young woman in a black turtleneck looking '
    + 'over her shoulder in soft overcast daylight, pale grey-blue '
    + 'background, calm editorial portrait photograph.'],
  ['water', '3:4', 'Top-down view of a turquoise swimming pool with '
    + 'sunlit rippling water and a woman floating on a pale lilo, '
    + 'summer light.'],
];

// no money limit before launch, in the owner's words (LEDGER 4ys)
export const NO_CAP = { cap: 'none', until: 'order-finished', by: 'owner',
  said: 'dont put limits on cost' };

const API = 'https://api.higgsfield.ai';
const MODEL = 'higgsfield-ai/soul/v2/standard';

const JOB = { job: 'INT-image-fx', service: 'website', spend: NO_CAP };

/** The prompt an agent writes for Soul from this brief (LEDGER 5bq). */
async function written(brief, ask, withUsage) {
  const got = await withUsage({ ...JOB, step: 'source-prompt',
    role: 'generation-specialist' }, () => writeForMaker({ ask,
    maker: MODEL, brief }));
  if (got.faults) throw new Error(`prompt: ${got.faults.join('; ')}`);
  return got.prompt;
}

async function make(prompt, ratio, gatedFetch, withUsage) {
  // The proxy swaps the dummy key for the real one.
  const key = { authorization: 'Key dummy:dummy' };
  const call = (url, init) => withUsage({ ...JOB, step: 'source',
    role: 'media-generation' },
  () => gatedFetch(url,
    { ...init, headers: { ...key, ...init.headers } }));
  const r = await call(`${API}/${MODEL}`, { method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prompt, aspect_ratio: ratio,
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

/** One source picture's URL: the prompt written and second-read, then the
 * make. `gate` is the usage gateway's { gatedFetch, withUsage }. */
export async function source([, ratio, subject], gate, ask = seatAsk) {
  const prompt = await written(`${subject}${TAIL} Aspect ratio ${ratio}.`,
    ask, gate.withUsage);
  return make(prompt, ratio, gate.gatedFetch, gate.withUsage);
}

export async function main(argv, out = OUT) {
  const { ensureReferences } = await import(
    '../../../tools/lib/ensure-references.mjs');
  await ensureReferences({ pack: ['media-generation'] });
  process.env.MF_JOBS_ROOT ??= path.join(root, 'lab/w-gap-image-fx/jobs');
  fs.mkdirSync(out, { recursive: true });
  const dir = path.join(process.env.MF_JOBS_ROOT, 'internal',
    'INT-image-fx');
  const { setCap, withUsage, gatedFetch, readUsage, spentUsd } =
    await import('../../../tools/lib/usage.mjs');
  setCap(dir, null); // a cap file left behind would still refuse
  const only = argv.filter((a) => !a.startsWith('--'));
  try {
    for (const shot of SOURCES) {
      const [name] = shot;
      if (only.length && !only.includes(name)) continue;
      const file = path.join(out, `${name}.jpg`);
      if (fs.existsSync(file) && !argv.includes('--redo')) continue;
      const url = await source(shot, { gatedFetch, withUsage });
      if (!url) throw new Error(`${name}: no picture came back`);
      const raw = path.join(out, `${name}.raw`);
      fs.writeFileSync(raw, Buffer.from(await (await gatedFetch(url, {}))
        .arrayBuffer()));
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf',
        'scale=582:-2', '-q:v', '3', file], { stdio: 'inherit' });
      fs.rmSync(raw);
      console.log(`${name} written`);
    }
  } finally {
    console.log(`spent USD ${spentUsd(readUsage(dir)).toFixed(4)} `
      + 'on this job so far');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
