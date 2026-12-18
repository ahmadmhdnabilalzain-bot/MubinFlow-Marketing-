// LEDGER 4or: the technical figures of a video are measured by code,
// never by the model that describes it: ffprobe gives the frame rate
// (stated and average), duration, resolution and frame count; the
// presentation times give the frames dropped; ffmpeg's mpdecimate gives
// the frames that repeat the one before.
import { execFileSync, spawnSync } from 'node:child_process';

const BIG = 256 * 1024 * 1024;
const probeOut = (args) => execFileSync('ffprobe', ['-v', 'error',
  ...args], { encoding: 'utf8', maxBuffer: BIG });

/** A rational such as "30000/1001" as a number (0 when it is empty). */
export function rational(text) {
  const [a, b = '1'] = String(text).split('/');
  const n = Number(a) / Number(b);
  return Number.isFinite(n) ? n : 0;
}

const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

/** Frames missing from a run of presentation times: a step of more
 * than one and a half of the usual step counts as the frames that
 * would have fitted in it (the usual step is the median one). */
export function missingFrames(times) {
  const steps = times.slice(1).map((t, i) => t - times[i])
    .filter((d) => d > 0);
  if (steps.length === 0) return 0;
  const sorted = [...steps].sort((a, b) => a - b);
  const usual = sorted[Math.floor(sorted.length / 2)];
  return steps.reduce((n, d) => d > usual * 1.5
    ? n + Math.round(d / usual) - 1 : n, 0);
}

function probe(file) {
  const j = JSON.parse(probeOut(['-select_streams', 'v:0',
    '-show_entries', 'stream=width,height,r_frame_rate,avg_frame_rate,'
    + 'duration:format=duration', '-of', 'json', file]));
  const s = j.streams?.[0];
  if (!s) throw new Error(`${file}: no video stream`);
  return { s, formatDuration: Number(j.format?.duration) };
}

function frameTimes(file) {
  return probeOut(['-select_streams', 'v:0', '-show_entries',
    'frame=best_effort_timestamp_time', '-of', 'csv=p=0', file])
    .split('\n').map((l) => Number(l.trim()))
    .filter((n) => Number.isFinite(n) && n >= 0);
}

/** Frames left after mpdecimate takes out the repeats of the one before
 * (the count ffmpeg reports at the end of its run). */
function framesKept(file) {
  const r = spawnSync('ffmpeg', ['-v', 'info', '-i', file, '-an', '-vf',
    'mpdecimate', '-f', 'null', '-'], { encoding: 'utf8',
    maxBuffer: BIG });
  if (r.status !== 0) throw new Error(`${file}: ffmpeg mpdecimate failed`);
  const n = [...r.stderr.matchAll(/frame=\s*(\d+)/g)].map((m) => +m[1]);
  if (n.length === 0) throw new Error(`${file}: mpdecimate gave no count`);
  return n[n.length - 1];
}

/** The figures of a video file, all read by code. */
export function measureVideo(file) {
  const { s, formatDuration } = probe(file);
  const times = frameTimes(file);
  const frames = times.length;
  const duration = Number(s.duration) || formatDuration
    || (times.at(-1) ?? 0);
  const avg = rational(s.avg_frame_rate)
    || (duration > 0 ? frames / duration : 0);
  const kept = frames > 0 ? framesKept(file) : 0;
  return { durationS: round(duration), fpsStated: round(
    rational(s.r_frame_rate), 2), fpsAverage: round(avg, 2),
  width: s.width, height: s.height, frames,
  duplicateFrames: Math.max(0, frames - kept),
  droppedFrames: missingFrames(times) };
}
