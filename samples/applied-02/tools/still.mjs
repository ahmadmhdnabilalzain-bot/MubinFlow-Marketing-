// Usage: node tools/still.mjs <lang> <frame,frame,...> <outDir> [hide]
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const [lang, frames, outDir, hide] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium';
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({
  entryPoint: path.join(root, 'src/index.tsx'),
  publicDir: path.join(root, 'public'),
});
const inputProps = { lang, hideText: hide === 'hide' ? ['*'] : [] };
const comp = await selectComposition({
  serveUrl,
  id: `reel-${lang}`,
  inputProps,
  browserExecutable,
  chromiumOptions: { gl: 'swangle' },
});
for (const fr of frames.split(',').map(Number)) {
  const output = path.join(
    outDir,
    `${lang}${hide ? '-t' : ''}-${String(fr).padStart(3, '0')}.png`,
  );
  await renderStill({
    composition: comp,
    serveUrl,
    output,
    frame: fr,
    inputProps,
    browserExecutable,
    chromiumOptions: { gl: 'swangle' },
  });
  console.log(output);
}
