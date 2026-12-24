// The measure of the frame-rate rule: a video file's frame times (which
// reads variable rates) and, frame by frame, how many pixels differ
// from the frame before. Streamed, so a long reel stays in memory.
// `node tools/lib/frame-measure.mjs <class> <file>` prints the verdict.
import { execFile, spawn } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { judge, PIXELS } from './frame-rate.mjs';

const run = promisify(execFile);
const W = 320;

async function streamInfo(file) {
  const { stdout } = await run('ffprobe', ['-v', 'error',
    '-select_streams', 'v:0', '-show_entries',
    'stream=width,height:frame=best_effort_timestamp_time',
    '-of', 'json', path.resolve(file)], { maxBuffer: 1 << 28 });
  const j = JSON.parse(stdout);
  const s = j.streams?.[0];
  if (!s) throw new Error(`${file}: no video stream`);
  return { width: s.width, height: s.height, times: (j.frames ?? [])
    .map((f) => Number(f.best_effort_timestamp_time))
    .filter(Number.isFinite) };
}

/** Changed pixels of each frame against the one before. `input` is
 * ffmpeg's input arguments; `feed` is written to it when given. */
export function differences(input, w, h, feed) {
  const size = w * h;
  const p = spawn('ffmpeg', ['-v', 'error', ...input, '-an', '-vf',
    `scale=${w}:${h},format=gray`, '-fps_mode', 'passthrough', '-f',
    'rawvideo', '-'], { stdio: [feed ? 'pipe' : 'ignore', 'pipe',
    'pipe'] });
  if (feed) p.stdin.end(feed);
  const out = [];
  let prev = null, rest = Buffer.alloc(0), err = '';
  p.stderr.on('data', (d) => { err = (err + d).slice(-500); });
  p.stdout.on('data', (chunk) => {
    rest = rest.length ? Buffer.concat([rest, chunk]) : chunk;
    while (rest.length >= size) {
      const now = Buffer.from(rest.subarray(0, size));
      out.push(prev ? changedPixels(prev, now) : 0);
      prev = now;
      rest = rest.subarray(size);
    }
  });
  return new Promise((resolve, reject) => {
    p.on('error', reject);
    p.on('close', (code) => code === 0 ? resolve(out)
      : reject(new Error(`ffmpeg: ${err}`)));
  });
}

function changedPixels(a, b) {
  let n = 0;
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(a[i] - b[i]) > PIXELS.step) n++;
  }
  return n;
}

/** A file's frame times and changed pixels. */
export async function frames(file) {
  const i = await streamInfo(file);
  const w = Math.min(W, i.width);
  const h = Math.max(2, Math.round(i.height * w / i.width / 2) * 2);
  const changed = await differences(['-i', path.resolve(file)], w, h);
  const n = Math.min(changed.length, i.times.length);
  return { times: i.times.slice(0, n), changed: changed.slice(0, n) };
}

/** How many frames of a file differ from the one before, in its first
 * `until` seconds. */
export async function distinctFrames(file, until = Infinity) {
  const { times, changed } = await frames(file);
  return changed.filter((n, i) => times[i] - times[0] < until - 1e-3
    && (i === 0 || n >= PIXELS.new)).length;
}

/** The verdict of the rule on a file, for one of the three classes.
 * `holds` are the shot list's named holds, `{ from, to }` in seconds. */
export async function measureRate(cls, file, holds) {
  const f = await frames(file);
  return judge(cls, f.times, f.changed, holds);
}

/** Refuses a file outside its class, naming the span. */
export async function assertFileRate(cls, file, holds) {
  const v = await measureRate(cls, file, holds);
  if (!v.ok) {
    throw new Error(`${path.basename(file)} is outside the ${cls} frame `
      + `rate: ${v.faults.join('; ')}`);
  }
  return v;
}

if (process.argv[1] && import.meta.url.endsWith(
  path.basename(process.argv[1]))) {
  const [cls, file] = process.argv.slice(2);
  const v = await measureRate(cls, file);
  console.log(JSON.stringify(v));
  process.exitCode = v.ok ? 0 : 1;
}
