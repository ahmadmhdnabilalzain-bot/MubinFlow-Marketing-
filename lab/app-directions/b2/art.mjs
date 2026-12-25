// NODE_USE_ENV_PROXY=1 node --import tsx lab/app-directions/b2/art.mjs
//   <name> [--ref file.jpg] [--cap usd]
// One picture of the prototype, made through the flow's picture path
// (tools/lib/preview-image.mjs: planned, priced and sent by the typed
// fal path, metered by the usage gateway). The prompt is read from
// art-prompts.mjs; PROMPT_EXTRA adds words to it. English, no text.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROMPTS } from './art-prompts.mjs';
const root = new URL('../../../', import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
process.env.MF_JOBS_ROOT ??= path.join(here, 'jobs');
const a = process.argv.slice(2);
const flag = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : undefined);
const name = a.find((x) => !x.startsWith('--') && x !== flag('--ref')
  && x !== flag('--cap'));
const job = 'INT-b2-art-' + name;
const pi = await import(new URL('tools/lib/preview-image.mjs', root).href);
const usage = await import(new URL('tools/lib/usage.mjs', root).href);
const dir = path.join(process.env.MF_JOBS_ROOT, 'internal', job);
usage.writeCap(dir, Number(flag('--cap') ?? 0.2));
const prompt = PROMPTS[name].prompt + (process.env.PROMPT_EXTRA ?? '');
const ref = flag('--ref');
const refs = ref ? [{ label: path.basename(ref),
  bytes: pi.asPng(fs.readFileSync(ref)) }] : [];
const got = await usage.withUsage({ job, step: 'imagery',
  role: 'generation-specialist' }, () => pi.makeImage({ prompt, refs }));
fs.writeFileSync(path.join(process.env.ART_OUT ?? path.join(here, 'art'),
  name + '.png'), got.png);
console.log(name, 'written, USD', got.costUsd);
