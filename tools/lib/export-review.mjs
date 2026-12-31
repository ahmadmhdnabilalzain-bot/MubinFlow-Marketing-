// Review of a delivered file, from the file alone: the stream tags
// against the web master, the colour tags in the container against the
// first coded picture, presentation times, loudness and true peak,
// audio against picture, and where to look (flat frames, one-frame
// flashes, long stills). `errors` are differences from what was asked
// or from the web master; `inspect` and `advice` are cues, not scores.
// Method idea from the MIT-licensed Cinetic project (see tools/NOTICE).
import { probe, webFaults, colourHeaders, loudness, PEAK_MAX, SILENT_LUFS,
  LUFS_BAND } from './export-probe.mjs';
import { scanPictures, irregularStamps, runsOf, STILL } from
  './export-scan.mjs';

/** Faults against what the caller asked for (fps, size, length). */
export function askedFaults(p, frames, o) {
  const out = [];
  const { width, height } = p.video;
  if (o.size && o.size.toLowerCase() !== `${width}x${height}`) out.push(
    `Picture is ${width}x${height}, expected ${o.size}.`);
  if (o.fps && Math.abs(p.fps - o.fps) > 0.001) out.push(
    `Frame rate is ${p.fps}, expected ${o.fps}.`);
  const rate = o.fps || p.fps;
  if (o.seconds !== undefined && frames !== Math.round(o.seconds * rate)) {
    out.push(`Has ${frames} frames, expected ${Math.round(o.seconds
      * rate)} for ${o.seconds} s.`);
  }
  if (o.minimum !== undefined && frames / rate + 1e-6 < o.minimum) out.push(
    `The film is shorter than the ${o.minimum} s asked.`);
  return out;
}

function audioFaults(p, frames, o, errors, advice) {
  const a = p.audio;
  if (!a) {
    if (!o.silent) errors.push('No audio stream. Use --silent for '
      + 'intentional silence.');
    return null;
  }
  const m = loudness(o.file);
  const silent = m.integratedLufs === null || m.truePeakDbtp === null
    || m.integratedLufs < SILENT_LUFS;
  if (silent && !o.silent) errors.push('Silent or unmeasurable audio.');
  const cap = o.maxPeak ?? PEAK_MAX;
  if (m.truePeakDbtp !== null && m.truePeakDbtp > cap) errors.push(
    `Decoded audio peaks at ${m.truePeakDbtp} dBTP, over ${cap}.`);
  if (m.integratedLufs !== null && (m.integratedLufs < LUFS_BAND[0]
    || m.integratedLufs > LUFS_BAND[1]) && !silent) advice.push(
    `Integrated ${m.integratedLufs} LUFS is outside ${LUFS_BAND[0]} to `
    + `${LUFS_BAND[1]}; check the platform's own level.`);
  const d = Number(a.duration);
  if (d && Math.abs(d - frames / p.fps) > Math.max(0.08, 1 / p.fps)) {
    errors.push('Audio and picture differ in duration.');
  }
  return { codec: a.codec_name, channels: a.channels, rate: a.sample_rate,
    ...m };
}

const startOf = (s) => Number(s?.start_time ?? 0);
const SIGNAL = ['pix_fmt', 'color_primaries', 'color_transfer',
  'color_space', 'color_range', 'field_order', 'sample_aspect_ratio'];

const cues = (scan, p, irregular) => ({ irregularTimes: irregular
  .slice(0, 24), localFlashes: scan.flashes.slice(0, 24),
flatRuns: runsOf(scan.flat), stillRuns: runsOf(scan.change.map(
  (c) => c < STILL), Math.max(3, Math.round(p.fps * 0.26))).slice(0, 16) });

/** The whole review of one file. */
export async function exportReview(file, o = {}) {
  const p = probe(file);
  const scan = await scanPictures(file);
  const frames = scan.change.length;
  const offset = p.audio ? startOf(p.audio) - startOf(p.video) : 0;
  const errors = [], advice = [];
  if (o.web) errors.push(...webFaults(p, offset));
  errors.push(...askedFaults(p, frames, o));
  const irregular = irregularStamps(file, p.fps);
  if (irregular.length && (o.web || o.fps)) errors.push(
    'Irregular presentation times for a constant frame rate export.');
  const audio = audioFaults(p, frames, { ...o, file }, errors, advice);
  const h = o.web && p.videoCount === 1 ? colourHeaders(file, p.video)
    : null;
  if (h) errors.push(...h.faults);
  return { file, fps: p.fps, frames, seconds: frames / p.fps,
    dimensions: [p.video.width, p.video.height],
    signal: Object.fromEntries(SIGNAL.map((k) => [k, p.video[k]])),
    ...(h && { headers: h.checks }), ...(audio && { audio }),
    inspect: cues(scan, p, irregular), errors, advice };
}

/** Only the colour tags of a short H.264 proof, before a long render. */
export function colourOnly(file) {
  const p = probe(file);
  if (p.videoCount !== 1 || p.video.codec_name !== 'h264') throw new Error(
    'Check a single H.264 video track.');
  const h = colourHeaders(file, p.video);
  const want = { color_primaries: 'bt709', color_transfer: 'bt709',
    color_space: 'bt709', color_range: 'tv' };
  const stream = Object.fromEntries(Object.keys(want).map((k) =>
    [k, p.video[k]]));
  const faults = [...h.faults];
  if (Object.entries(want).some(([k, v]) => stream[k] !== v)) faults.push(
    'The reported stream colour tags do not specify limited Rec.709.');
  return { ...h.checks, stream, errors: faults };
}
