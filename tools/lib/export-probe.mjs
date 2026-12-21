// What a delivered file says about itself, and what the audio measures
// say: stream tags against the web master, the colour tags in the
// container against those in the first coded picture, loudness and
// true peak, the audio's start against the picture's. Method idea from
// the MIT-licensed Cinetic project (see tools/NOTICE); the code is ours.
import { execFileSync, spawnSync } from 'node:child_process';

/** The web master asked for by --web: H.264 in 4:2:0, progressive,
 * limited range, Rec.709 tags, square pixels; stereo AAC at 48 kHz. */
export const WEB_VIDEO = { codec_name: 'h264', pix_fmt: 'yuv420p',
  field_order: 'progressive', color_range: 'tv', color_primaries: 'bt709',
  color_space: 'bt709', color_transfer: 'bt709', sample_aspect_ratio: '1:1' };
export const WEB_AUDIO = { codec_name: 'aac', channels: 2,
  sample_rate: '48000' };
/** Audio may start this many frames from the first picture. [judgment] */
export const OFFSET_FRAMES = 0.55;
/** Below this integrated level the sound counts as silent (LUFS). */
export const SILENT_LUFS = -57;
/** Default ceiling for the decoded true peak (dBTP). [judgment] */
export const PEAK_MAX = -1;
/** The integrated range worth no remark for web (LUFS). [judgment] */
export const LUFS_BAND = [-16, -13];

const ff = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8',
  maxBuffer: 1 << 28 });

export function probe(file) {
  const j = JSON.parse(ff('ffprobe', ['-v', 'error', '-show_streams',
    '-show_format', '-of', 'json', file]));
  const video = j.streams.filter((s) => s.codec_type === 'video');
  const audio = j.streams.filter((s) => s.codec_type === 'audio');
  if (!video.length) throw new Error(`${file}: no video stream`);
  const [n, d] = String(video[0].avg_frame_rate || video[0].r_frame_rate)
    .split('/').map(Number);
  const fps = n / (d || 1);
  if (!(fps > 0)) throw new Error(`${file}: invalid frame rate`);
  return { video: video[0], audio: audio[0] ?? null, videoCount:
    video.length, fps, formatSeconds: Number(j.format.duration) };
}

const unequal = (stream, want) => Object.entries(want).filter(
  ([k, v]) => String(stream?.[k]) !== String(v)).map(([k, v]) =>
  `${stream.codec_type === 'audio' ? 'Audio' : 'Video'} ${k} is `
  + `${stream?.[k] ?? 'unspecified'}, expected ${v}.`);

/** Faults against the web master: every difference, one line each. */
export function webFaults(p, offsetS) {
  const out = unequal(p.video, WEB_VIDEO);
  if (p.audio) out.push(...unequal(p.audio, WEB_AUDIO));
  if (p.audio && Math.abs(offsetS) > OFFSET_FRAMES / p.fps) out.push(
    `Audio starts ${(offsetS * 1000).toFixed(1)} ms from the first picture.`);
  return out;
}

const TAGS = ['colour_primaries', 'transfer_characteristics',
  'matrix_coefficients', 'video_full_range_flag'];
/** What limited Rec.709 reads as in those four fields. */
const WANT = [1, 1, 1, 0];

const CODED = new RegExp('^\\[trace_headers @ [^\\]]+\\]\\s+\\d+\\s+'
  + '(\\w+)\\s+[01]+\\s+=\\s+(\\d+)\\s*$');
const BOX = new RegExp('\\] (?:nclx|nclc): pri (\\d+) trc (\\d+) '
  + 'matrix (\\d+)(?: full (\\d+))?');

/** The ffmpeg log (stderr) of a run; the log is where trace and the
 * loudness summary are written, even when the run succeeds. */
const logOf = (args) => spawnSync('ffmpeg', ['-nostdin', '-hide_banner',
  ...args], { encoding: 'utf8', maxBuffer: 1 << 28 }).stderr ?? '';

/** Colour tags in the container and in the first coded H.264 picture,
 * read with the trace_headers filter. `coverage` says when the read
 * was partial (a build without the filter, an unusual stream). */
export function colourHeaders(file, video) {
  if (video.codec_name !== 'h264') return { checks: { coverage:
    'H.264 only' }, faults: [] };
  const coded = {}, container = {};
  const log = logOf(['-loglevel', 'trace', '-i', file, '-map', '0:v:0',
    '-frames:v', '1', '-an', '-c:v', 'copy', '-bsf:v', 'trace_headers',
    '-f', 'null', '-']);
  for (const line of log.split('\n')) {
    const t = line.match(CODED);
    if (t && TAGS.includes(t[1]) && !(t[1] in coded)) coded[t[1]] = +t[2];
    const m = line.match(BOX);
    if (m && !Object.keys(container).length) TAGS.forEach((k, i) => {
      if (m[i + 1] !== undefined) container[k] = +m[i + 1];
    });
  }
  const faults = [['container', container], ['first picture', coded]]
    .map(([side, tags]) => [side, TAGS.map((k, i) => [k, tags[k], WANT[i]])
      .filter(([, v, w]) => v !== undefined && v !== w)])
    .filter(([, bad]) => bad.length).map(([side, bad]) => `Check the `
    + `${side} tags for limited Rec.709. Found ${bad.map(([k, v]) =>
      `${k}=${v}`).join(', ')}.`);
  const checks = { container, firstPicture: coded };
  if (Object.keys(coded).length < 4 || Object.keys(container).length < 3) {
    checks.coverage = 'Partial. Inspect any missing tags independently.';
  }
  return { checks, faults };
}

/** Integrated loudness and true peak, from the ebur128 summary. */
export function loudness(file) {
  const log = logOf(['-nostats', '-i', file, '-map', '0:a:0', '-af',
    'ebur128=peak=true', '-f', 'null', '-']);
  const tail = log.split('Summary:').at(-1);
  const i = tail.match(/I:\s+(-?[\d.]+)\s+LUFS/);
  const pk = tail.match(/Peak:\s+(-?[\d.]+)\s+dBFS/);
  return { integratedLufs: i ? Number(i[1]) : null,
    truePeakDbtp: pk ? Number(pk[1]) : null };
}
