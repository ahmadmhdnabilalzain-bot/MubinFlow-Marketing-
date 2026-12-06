// Render stills or the picture. Usage:
//   node tools/render.mjs stills <outDir> <frame>...
//   node tools/render.mjs video <outFile.mov>
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition}
  from '@remotion/renderer';

const BROWSER = process.env.CHROMIUM
  ?? '/opt/pw-browsers/chromium_headless_shell-1243/'
  + 'chrome-headless-shell-linux64/chrome-headless-shell';
const common = {browserExecutable: BROWSER, chromeMode: 'headless-shell',
  logLevel: 'error'};

async function main() {
  const [mode, out, ...rest] = process.argv.slice(2);
  const serveUrl = await bundle({
    entryPoint: path.resolve('src/index.tsx'), publicDir: null});
  const comp = await selectComposition({
    serveUrl, id: 'Rimal', ...common});
  if (mode === 'stills') {
    fs.mkdirSync(out, {recursive: true});
    for (const fr of rest.map(Number)) {
      await renderStill({composition: comp, serveUrl, ...common,
        frame: fr, output: path.join(out,
          `f${String(fr).padStart(3, '0')}.png`)});
    }
  } else {
    await renderMedia({composition: comp, serveUrl, ...common,
      codec: 'prores', proResProfile: 'standard', outputLocation: out,
      pixelFormat: 'yuv422p10le', colorSpace: 'bt709',
      concurrency: Number(process.env.CONC ?? 2)});
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
