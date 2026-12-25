// The bed laid under a finished film: at `gainDb` while someone speaks,
// raised by `riseDb` when no one does, 250 ms ramps, then a true-peak
// limit. The film's own sound is not turned up. ffmpeg only; free.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const RAMP = 0.25;
/** -1.5 dBTP asked; the sample limit sits 0.5 dB under it, for the
 * peaks between samples and the encoder's own. */
const LIMIT = (10 ** (-2 / 20)).toFixed(4);

const ffmpeg = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y',
    ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr.slice(-300)}`);
  return r.stderr;
};

/** The length of the sound, which may stop before the picture does. */
function soundSeconds(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0',
    '-show_entries', 'stream=duration', '-of', 'csv=p=0', file],
  { encoding: 'utf8' });
  const got = Number.parseFloat(r.stdout);
  if (!(got > 0)) throw new Error(`no sound length in ${file}`);
  return got;
}

/** [[from, to]] in seconds where the file is not silent. */
export function speechSpans(file) {
  const log = ffmpeg(['-i', file, '-vn', '-af',
    'silencedetect=noise=-35dB:d=0.35', '-f', 'null', '-']);
  const end = soundSeconds(file);
  const at = (re) => [...log.matchAll(re)].map((m) => Number(m[1]));
  const quiet = at(/silence_start: (-?[\d.]+)/g);
  const heard = at(/silence_end: ([\d.]+)/g);
  const spans = [];
  let from = 0;
  quiet.forEach((q, i) => {
    if (q - from > 0.05) spans.push([from, q]);
    from = heard[i] ?? end;
  });
  if (end - from > 0.05) spans.push([from, end]);
  return spans;
}

/** The bed's gain over time, in dB, as an ffmpeg expression. */
function level(gainDb, riseDb, spans) {
  if (!spans?.length) return `pow(10,${gainDb}/20)`;
  // 1 while speaking, sliding to 0 over RAMP seconds on each side
  const near = spans.map(([a, b]) => `min(clip((t-${a - RAMP})/${RAMP},0,1)`
    + `,clip((${b + RAMP}-t)/${RAMP},0,1))`)
    .reduce((x, y) => `max(${x},${y})`);
  return `pow(10,(${gainDb + riseDb}-${riseDb}*${near})/20)`;
}

/** Mixes `bed` into the film in place; the picture is copied. */
export function mixBed({ film, bed, seconds, gainDb, riseDb = 0, spans }) {
  const tmp = path.join(path.dirname(film), `${path.basename(film)}.`
    + 'bed.mp4');
  ffmpeg(['-i', film, '-i', bed, '-filter_complex',
    `[1:a]volume='${level(gainDb, riseDb, spans)}':eval=frame,`
    + `afade=t=out:st=${Math.max(0, seconds - 1)}:d=1[b];`
    + '[0:a][b]amix=inputs=2:duration=first:normalize=0,aresample=192000,'
    + `alimiter=limit=${LIMIT}:level=false:latency=true,`
    + 'aresample=48000[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
  '-c:a', 'aac', '-b:a', '192k', tmp]);
  fs.renameSync(tmp, film);
}
