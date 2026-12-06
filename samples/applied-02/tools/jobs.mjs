// Usage: node tools/jobs.mjs jobs.json
// jobs: [{lang, frame, hide:[ids], out}] -> lossless stills.
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const browserExecutable = '/opt/pw-browsers/chromium';
const chromiumOptions = { gl: 'swangle' };
const serveUrl = await bundle({
  entryPoint: path.join(root, 'src/index.tsx'),
  publicDir: path.join(root, 'public'),
});
for (const j of jobs) {
  const inputProps = { lang: j.lang, hideText: j.hide ?? [] };
  const composition = await selectComposition({
    serveUrl,
    id: `reel-${j.lang}`,
    inputProps,
    browserExecutable,
    chromiumOptions,
  });
  fs.mkdirSync(path.dirname(j.out), { recursive: true });
  await renderStill({
    composition,
    serveUrl,
    output: j.out,
    frame: j.frame,
    inputProps,
    browserExecutable,
    chromiumOptions,
  });
}
console.log('stills', jobs.length);
