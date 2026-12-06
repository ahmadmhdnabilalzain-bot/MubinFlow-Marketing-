// Usage: node tools/render.mjs <en|ar|both>
// -> out/rimal-reel-<l>-master.mp4
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const which = process.argv[2] ?? 'both';
const browserExecutable = '/opt/pw-browsers/chromium';
const chromiumOptions = { gl: 'swangle' };
fs.mkdirSync(path.join(root, 'work'), { recursive: true });
fs.mkdirSync(path.join(root, 'out'), { recursive: true });
const serveUrl = await bundle({
  entryPoint: path.join(root, 'src/index.tsx'),
  publicDir: path.join(root, 'public'),
});

const langs = which === 'both' ? ['en', 'ar'] : [which];
for (const lang of langs) {
  const inputProps = { lang, hideText: [] };
  const composition = await selectComposition({
    serveUrl,
    id: `reel-${lang}`,
    inputProps,
    browserExecutable,
    chromiumOptions,
  });
  const silent = path.join(root, 'work', `silent-${lang}.mp4`);
  if (!process.env.REUSE)
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      crf: 8,
      outputLocation: silent,
      inputProps,
      browserExecutable,
      chromiumOptions,
      concurrency: 4,
      pixelFormat: 'yuv420p',
      muted: true,
      colorSpace: 'bt709',
    });
  encode(lang, silent);
}

function encode(lang, silent) {
  const out = path.join(root, 'out', `rimal-reel-${lang}-master.mp4`);
  execFileSync('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel',
    'error',
    '-i',
    silent,
    '-i',
    path.join(root, 'work/audio/mix.wav'),
    '-map',
    '0:v',
    '-map',
    '1:a',
    '-c:v',
    'libx264',
    '-profile:v',
    'high',
    '-preset',
    'slow',
    '-b:v',
    '3850k',
    '-maxrate',
    '4800k',
    '-bufsize',
    '9600k',
    '-pix_fmt',
    'yuv420p',
    '-r',
    '30',
    '-g',
    '60',
    '-keyint_min',
    '60',
    '-sc_threshold',
    '0',
    '-x264-params',
    'open-gop=0',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-colorspace',
    'bt709',
    '-color_range',
    'tv',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-movflags',
    '+faststart',
    '-t',
    '15',
    out,
  ]);
  console.log('wrote', out, fs.statSync(out).size);
}
