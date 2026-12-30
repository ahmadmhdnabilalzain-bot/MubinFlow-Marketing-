process.env.MF_USAGE_SERVICE ??= 'website';
// The imagery of the effects that lost the beat check (LEDGER 4ns,
// 4nt, 4na): two curated sets of twelve original pictures, each held to
// one palette, from Nano Banana 3 through the metered gateway (job
// INT-effects-imagery, capped at USD 5). Files go to
// packages/site-shaders/demo/art-<set>/NN.jpg. Needs ffmpeg.
//   node --import tsx tools/effects-imagery.mjs [--set cobalt|iris]
//     [--only n] [--redo] --pay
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
export const ART = path.join(root, 'packages/site-shaders/demo');
export const CAP_USD = 5;
const RELAY = `${GEMINI_V1BETA}/interactions`;
const TAIL = ' Editorial still life or finished 3D render, portrait 2:3, '
  + 'razor-sharp, soft studio light, no text, no letters, no logos, no '
  + 'people, no watermark, no screenshots or interfaces.';

/** One art direction per set; every picture obeys it. */
export const SETS = {
  cobalt: { palette: ' Strict palette: cobalt blue, vermilion red and '
    + 'warm cream only, nothing else, matte against gloss.',
  subjects: [
    'A twisting ribbed cobalt-blue glossy sculpture on a cream ground.',
    'A single vermilion-red sphere resting on a cobalt-blue plinth.',
    'A cream plaster arch casting a deep cobalt shadow on a cream wall.',
    'A tall cobalt glass bottle beside a vermilion cube, cream backdrop.',
    'A folded cream paper ribbon with a vermilion edge on cobalt blue.',
    'Three stacked cream cylinders, the top one vermilion, on cobalt.',
    'A cobalt-blue torus floating above a cream floor, vermilion shadow.',
    'A vermilion-red ceramic vase with a cobalt-blue band, cream wall.',
    'A cream cloth draped over a cobalt block, a vermilion thread.',
    'Concentric cobalt and cream rings with one vermilion ring, macro.',
    'A glossy vermilion droplet form on a matte cobalt surface.',
    'A cream staircase of curved steps against a flat cobalt wall.'] },
  iris: { palette: ' Strict palette: iridescent pink, electric blue and '
    + 'violet light on near-black, a thin rim of warm white.',
  subjects: [
    'A chrome orchid-like sculpture reflecting pink and blue light.',
    'A glass prism with an iridescent pink and blue edge on black.',
    'A liquid-metal sphere mirroring violet neon on a black floor.',
    'An iridescent soap-film sphere with pink and blue swirls on black.',
    'A folded iridescent foil ribbon in pink, blue and violet, black.',
    'A glossy black monolith with a pink and blue light strip, studio.',
    'A cluster of chrome beads catching pink and electric-blue light.',
    'A glass torus with violet and pink refraction on a black ground.',
    'An opal-like pearl on black with a pink-blue iridescent sheen.',
    'A fan of thin iridescent glass sheets lit pink and blue, black.',
    'A chrome spiral shell reflecting electric blue and magenta light.',
    'A smooth black stone split by a glowing pink and blue seam.'] },
};

/** Studio-light pictures the blob and the glass reflect (wide, no
 * object in them): the light of the render, not a thing in it. */
export const ENVS = {
  indigo: 'A seamless wide photographic studio interior with no objects '
    + 'in it: tall softboxes and thin strip lights in cobalt blue, white '
    + 'and a little vermilion on deep indigo walls, a glossy floor '
    + 'reflecting them. Wide 16:9, razor-sharp light shapes, no text.',
  copper: 'A seamless wide photographic studio interior with no objects '
    + 'in it: soft long light sweeps in warm copper, rose and lavender '
    + 'on near-black walls, crisp softbox edges and one thin white strip '
    + 'light. Wide 16:9, razor-sharp light shapes, no text.' };

export const promptOf = (set, i) => SETS[set].subjects[i] + TAIL
  + SETS[set].palette;

export function parseArgs(argv) {
  const a = { set: null, only: null, redo: false, env: null };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--set') a.set = argv[++i];
    else if (k === '--only') a.only = Number(argv[++i]) - 1;
    else if (k === '--redo') a.redo = true;
    else if (k === '--env') a.env = argv[++i];
    else throw new Error(`unknown argument ${k}`);
  }
  if (a.env && !ENVS[a.env]) throw new Error(`no env ${a.env}`);
  if (a.set && !SETS[a.set]) throw new Error(`no set ${a.set}`);
  return a;
}

/** The picture, as bytes, for `prompt` at `ratio`. */
async function picture(label, prompt, ratio, d) {
  const body = d.nb3Body({ prompt, refs: [], ratio, tier: '1K',
    thinking: 'minimal' });
  const r = await d.withUsage({ job: 'INT-effects-imagery',
    step: 'imagery', role: 'generation-specialist' }, () => geminiFetch(RELAY,
    { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body) }));
  if (!r.ok) throw new Error(`${label}: ${r.status} `
    + `${(await r.text()).slice(0, 200)}`);
  const img = d.nb3Images(await r.json())[0];
  if (!img) throw new Error(`${label}: no picture came back`);
  return img.bytes;
}

async function make(set, i, d) {
  const bytes = await picture(`${set} ${i + 1}`, promptOf(set, i),
    '2:3', d);
  const dir = path.join(ART, `art-${set}`);
  fs.mkdirSync(dir, { recursive: true });
  const raw = path.join(dir, `${i + 1}.raw`);
  fs.writeFileSync(raw, Buffer.from(bytes));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf',
    'scale=512:-2', '-q:v', '4', path.join(dir,
      `${String(i + 1).padStart(2, '0')}.jpg`)], { stdio: 'inherit' });
  fs.rmSync(raw);
}

async function makeEnv(name, d) {
  const bytes = await picture(`env ${name}`, ENVS[name], '16:9', d);
  const raw = path.join(ART, `env-${name}.raw`);
  fs.writeFileSync(raw, Buffer.from(bytes));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf',
    'scale=1024:-2', '-q:v', '3', path.join(ART, `env-${name}.jpg`)],
  { stdio: 'inherit' });
  fs.rmSync(raw);
}

export async function main(argv) {
  const a = parseArgs(argv);
  await ensureReferences({ pack: ['media-generation'] });
  process.env.MF_JOBS_ROOT ??= path.join(root, 'lab/w-effects-imagery/jobs');
  const usage = await import('./lib/usage.mjs');
  const dir = jobHome(process.env.MF_JOBS_ROOT, 'INT-effects-imagery');
  usage.writeCap(dir, CAP_USD);
  const { nb3Body } = await import(
    '../packages/media-gen/src/google-current-image.ts');
  const { nb3Images } = await import(
    '../packages/media-gen/src/google-current-out.ts');
  const d = { nb3Body, nb3Images, withUsage: usage.withUsage };
  if (a.env) {
    await makeEnv(a.env, d);
    console.log(`env ${a.env} written`);
    return;
  }
  for (const set of a.set ? [a.set] : Object.keys(SETS)) {
    for (let i = 0; i < SETS[set].subjects.length; i++) {
      if (a.only !== null && i !== a.only) continue;
      const f = path.join(ART, `art-${set}`,
        `${String(i + 1).padStart(2, '0')}.jpg`);
      if (fs.existsSync(f) && !a.redo) continue;
      await make(set, i, d);
      console.log(`${set} ${i + 1} written`);
    }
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
