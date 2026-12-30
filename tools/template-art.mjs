process.env.MF_USAGE_SERVICE ??= 'website';
// Our own pictures for packages/page-templates (LEDGER 4oa, 4nt): Nano
// Banana 3 through the metered gateway (job INT-template-art, a
// runaway guard). Subjects are in org/template-art.json, each tagged
// with the sample business its template shows. Files go to
// packages/page-templates/art/<id>.jpg (960 wide). Needs ffmpeg.
//   node --import tsx tools/template-art.mjs [--id x] [--redo] --pay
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
export const OUT = path.join(root, 'packages/page-templates/art');
export const LIST = path.join(root, 'org/template-art.json');
const RELAY = `${GEMINI_V1BETA}/interactions`;

async function make(p, tail, io) {
  const prompt = `${p.subject.join(' ')} ${tail.join(' ')}`;
  const body = io.nb3Body({ prompt, refs: [],
    ratio: '4:3', tier: '1K', thinking: 'minimal' });
  const r = await io.withUsage({ job: 'INT-template-art',
    step: 'template-art', role: 'generation-specialist' }, () => geminiFetch(
    RELAY, { method: 'POST', headers: { 'content-type':
      'application/json' }, body: JSON.stringify(body) }));
  if (!r.ok) throw new Error(`art ${p.id}: ${r.status} `
    + `${(await r.text()).slice(0, 200)}`);
  const img = io.nb3Images(await r.json())[0];
  if (!img) throw new Error(`art ${p.id}: no picture came back`);
  const raw = path.join(OUT, `${p.id}.raw`);
  fs.writeFileSync(raw, Buffer.from(img.bytes));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf',
    'scale=960:-2', '-q:v', '5', path.join(OUT, `${p.id}.jpg`)],
  { stdio: 'inherit' });
  fs.rmSync(raw);
}

export async function main(argv) {
  await ensureReferences({ pack: ['media-generation'] });
  process.env.MF_JOBS_ROOT ??= path.join(root, 'lab/w-gap-templates/jobs');
  fs.mkdirSync(OUT, { recursive: true });
  const dir = jobHome(process.env.MF_JOBS_ROOT, 'INT-template-art');
  const u = await import('./lib/usage.mjs');
  u.writeCap(dir, 100);
  const { nb3Body } = await import(
    '../packages/media-gen/src/google-current-image.ts');
  const { nb3Images } = await import(
    '../packages/media-gen/src/google-current-out.ts');
  const io = { nb3Body, nb3Images, withUsage: u.withUsage };
  const list = JSON.parse(fs.readFileSync(LIST, 'utf8'));
  const only = argv.includes('--id') ? argv[argv.indexOf('--id') + 1]
    : null;
  for (const p of list.pictures) {
    if (only && p.id !== only) continue;
    if (fs.existsSync(path.join(OUT, `${p.id}.jpg`))
      && !argv.includes('--redo')) continue;
    await make(p, list.tail, io);
    console.log(`art ${p.id} written`);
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
