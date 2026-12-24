// The pictures a person studies a website by (LEDGER 5al): ten a second
// wherever anything moves, one a second where nothing does, thirty a
// second for a hover, a click or a page change. No model watches for us.
//   node tools/visit-shots.mjs <recording.mp4> [--out dir] [--from s]
//     [--to s] [--rate 10] [--crop w:h:x:y] [--wide 480]
// Writes sheet-001.jpg ... (20 pictures each, 8 of an upright recording,
// the time on every one) and
// sound.png with sound.txt: what the ear hears, drawn and timed.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const PER_SHEET = 20;
export const RATE = 10;
const CROP = /^\d+:\d+:\d+:\d+$/;

/** The filter that keeps `rate` pictures a second while things move and
 * at least one a second when they do not, each with its own time. */
export function shotFilter({ rate = RATE, from = 0, crop = '',
  wide = 480, tall = false } = {}) {
  if (!(rate >= RATE && rate <= 60)) {
    throw new Error(`--rate is ${RATE} to 60 pictures a second`);
  }
  if (crop && !CROP.test(crop)) throw new Error('--crop is w:h:x:y');
  return [`fps=${rate}`, crop && `crop=${crop}`,
    // no sheet side passes 2000 px: a model call of many pictures
    // refuses or shrinks a larger one
    `mpdecimate=max=${rate - 1}`,
    `scale='min(${wide},trunc(iw*${tall ? 1000 : 400}/ih/2)*2)':-2`,
    `setpts=PTS+${from}/TB`,
    "drawtext=text='%{pts\\:hms}':fontcolor=yellow:box=1:boxcolor=black"
      + ':fontsize=20:x=4:y=4', tall ? 'tile=4x2' : 'tile=4x5']
    .filter(Boolean).join(',');
}

const probe = (file) => JSON.parse(execFileSync('ffprobe', ['-v', 'error',
  '-show_entries', 'format=duration:stream=codec_type,width,height',
  '-of', 'json',
  file], { encoding: 'utf8' }));

/** When sound starts and stops, in the recording's own time. */
export function soundTimes(log, from = 0) {
  const at = (s) => (Number(s) + from).toFixed(2);
  return [...log.matchAll(/silence_(start|end): (-?[\d.]+)/g)]
    .map(([, w, s]) => `${at(Math.max(0, Number(s)))} s: `
      + (w === 'end' ? 'sound starts' : 'silence starts'));
}

function sound(file, cut, dir, from) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...cut, '-i', file,
    '-lavfi', 'showspectrumpic=s=1600x500:legend=1:scale=log',
    '-frames:v', '1', path.join(dir, 'sound.png')]);
  const r = spawnSync('ffmpeg', ['-hide_banner', ...cut, '-i', file, '-vn',
    '-af', 'silencedetect=n=-55dB:d=0.15', '-f', 'null', '-'],
  { encoding: 'utf8', maxBuffer: 1e8 });
  const lines = soundTimes(r.stderr ?? '', from);
  fs.writeFileSync(path.join(dir, 'sound.txt'),
    `${lines.join('\n') || 'no change between sound and silence'}\n`);
}

export function shots(file, o = {}) {
  const info = probe(file), end = Number(info.format.duration);
  const from = Number(o.from ?? 0), to = Math.min(end, Number(o.to ?? end));
  if (!(from >= 0 && to > from)) throw new Error('--from is before --to');
  // an upright recording gets two rows of large tiles, not five
  const picture = info.streams.find((s) => s.codec_type === 'video');
  const [w, h] = o.crop ? o.crop.split(':').map(Number)
    : [picture.width, picture.height];
  const vf = shotFilter({ ...o, from, tall: h > w });
  const dir = o.out ?? `${file.replace(/\.mp4$/, '')}-shots`;
  fs.mkdirSync(dir, { recursive: true });
  const cut = ['-ss', String(from), '-t', String(to - from)];
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...cut, '-i', file, '-an',
    '-vf', vf, '-fps_mode', 'vfr', '-q:v', '3',
    path.join(dir, 'sheet-%03d.jpg')]);
  const hears = info.streams.some((s) => s.codec_type === 'audio');
  if (hears) sound(file, cut, dir, from);
  return { dir, seconds: to - from, sound: hears,
    sheets: fs.readdirSync(dir).filter((f) => /^sheet-/.test(f)).length };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [file, ...rest] = process.argv.slice(2);
  const o = {};
  for (let i = 0; i < rest.length; i += 2) {
    const k = rest[i].replace(/^--/, '');
    o[k] = ['rate', 'wide'].includes(k) ? Number(rest[i + 1]) : rest[i + 1];
  }
  console.log(JSON.stringify(shots(file, o)));
}
