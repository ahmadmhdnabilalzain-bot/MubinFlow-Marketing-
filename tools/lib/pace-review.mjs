// Pace review of a rendered film: where nothing changes for long.
// Method idea from the MIT-licensed Cinetic project (see tools/NOTICE);
// the code is our own. A cue to look, never a score: the numbers say
// where to watch, not whether a shot is good.
//
// The film is read at RATE pictures a second, shrunk to PREVIEW pixels
// on the long side. Each picture is compared with the one LAG_S earlier;
// a pixel counts as changed when any colour channel moved by more than
// STEP code values (grain stays under it). For each comparison we keep
// the changed share of the whole frame, of its centre half, and of the
// rest. Every threshold below is [judgment].
import { spawn, execFileSync } from 'node:child_process';

export const RATE = 10;
export const LAG = 2;
export const PREVIEW = 192;
export const STEP = 16;
/** A comparison is quiet when little changes anywhere... */
export const QUIET_AREA = 0.035;
/** ...and little changes where the eye rests. */
export const QUIET_CENTRE = 0.085;
/** A single busier sample inside a quiet run does not break it. */
export const BRIDGE_AREA = 0.065;
/** A quiet run needs this many comparisons (0.9 s at RATE 10). */
export const QUIET_MIN = 9;
/** Default seconds at the end left out (a held logo is deliberate). */
export const TAIL_S = 1.2;
export const WINDOW_S = 1.4;
export const WIDE_AREA = 0.08;
export const LOCAL_AREA = 0.01;

const round = (n, d = 5) => Math.round(n * 10 ** d) / 10 ** d;

/** The preview size: the long side PREVIEW, both sides even. */
export function previewSize(w, h) {
  const k = PREVIEW / Math.max(w, h);
  const even = (v) => Math.max(2, 2 * Math.round(v * k / 2));
  return { w: even(w), h: even(h) };
}

/** Changed share of the frame, its centre half, and the rest. */
export function measurePair(a, b, w, h) {
  const x0 = Math.floor(w / 4), x1 = w - x0;
  const y0 = Math.floor(h / 4), y1 = h - y0;
  let all = 0, inner = 0;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 3;
      const d = Math.max(Math.abs(a[i] - b[i]),
        Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
      if (d <= STEP) continue;
      all += 1;
      if (x >= x0 && x < x1 && y >= y0 && y < y1) inner += 1;
    }
  }
  const innerN = (x1 - x0) * (y1 - y0);
  return { area: round(all / (w * h)), centre: round(inner / innerN),
    outside: round((all - inner) / Math.max(1, w * h - innerN)) };
}

/** Collects rows from pictures fed in order, one per 1/RATE s from
 * t = 0; the row for picture i compares it with picture i - LAG. */
export function rowMaker(w, h) {
  const rows = [], keep = [];
  let n = 0;
  return { rows, get pictures() { return n; },
    push(pic) {
      keep.push(pic);
      if (keep.length > LAG + 1) keep.shift();
      if (n >= LAG) rows.push({ t: round(n / RATE, 1),
        ...measurePair(keep[0], pic, w, h) });
      n += 1;
    } };
}

/** Runs of true values at least `min` long, as [first, last] indexes. */
export function runsOf(flags, min) {
  const out = [];
  let start = -1;
  [...flags, false].forEach((f, i) => {
    if (f && start < 0) start = i;
    if (!f && start >= 0) {
      if (i - start >= min) out.push([start, i - 1]);
      start = -1;
    }
  });
  return out;
}

function quietFlags(body) {
  const q = body.map((r) => r.area < QUIET_AREA && r.centre < QUIET_CENTRE);
  return q.map((v, i) => v || (i > 0 && i < q.length - 1 && q[i - 1]
    && q[i + 1] && body[i].area < BRIDGE_AREA));
}

const passage = (body, a, z) => ({
  start: round(body[a].t - LAG / RATE, 1), end: body[z].t,
  meanArea: round(body.slice(a, z + 1).reduce((s, r) => s + r.area, 0)
    / (z - a + 1)),
  peakArea: Math.max(...body.slice(a, z + 1).map((r) => r.area)) });

/** Windows of `width` comparisons ranked by a blend of whole-frame and
 * centre change; lowest first, no two overlapping. */
export function weakWindows(body, width, count = 3) {
  if (body.length < width) return { weakest: [], strongest: null };
  const cost = [];
  for (let i = 0; i + width <= body.length; i += 1) {
    const s = body.slice(i, i + width);
    cost.push(s.reduce((n, r) => n + 0.72 * r.area + 0.28 * r.centre, 0)
      / width);
  }
  const order = cost.map((c, i) => i).sort((a, b) => cost[a] - cost[b]
    || a - b);
  const picked = [];
  for (const i of order) {
    if (picked.every((j) => Math.abs(i - j) > width)) picked.push(i);
    if (picked.length === count) break;
  }
  const best = cost.indexOf(Math.max(...cost));
  return { weakest: picked.map((i) => passage(body, i, i + width - 1)),
    strongest: passage(body, best, best + width - 1) };
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)] ?? 0;
};

/** The findings for a run of rows. `tail` seconds at the end are left
 * out. Throws when the film is too short to judge. */
export function summarise(rows, seconds, { tail = TAIL_S, windowS = WINDOW_S,
  } = {}) {
  if (!(tail >= 0 && tail < seconds)) throw new Error(
    'tail must be at least 0 and shorter than the film');
  if (!(windowS >= 0.4 && windowS <= 30)) throw new Error(
    'window must be from 0.4 to 30 seconds');
  const body = rows.filter((r) => r.t < seconds - tail - 1e-8);
  if (body.length < 2) throw new Error(
    'too little picture left once the tail is taken out');
  const quiet = runsOf(quietFlags(body), QUIET_MIN)
    .sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))
    .map(([a, z]) => passage(body, a, z));
  const width = Math.min(body.length, Math.max(1,
    Math.round(RATE * windowS) - 1));
  const w = weakWindows(body, width);
  const share = (f) => round(body.filter(f).length / body.length);
  return { bodySeconds: round(seconds - tail, 4), tailLeftOut: tail,
    medianArea: round(median(body.map((r) => r.area))),
    medianCentre: round(median(body.map((r) => r.centre))),
    localShare: share((r) => r.area < LOCAL_AREA),
    wideShare: share((r) => r.area >= WIDE_AREA),
    quietRuns: quiet, inspect: w.weakest ?? [], strongest: w.strongest
      ?? null };
}

export function probeSize(file) {
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error',
    '-select_streams', 'v:0', '-show_entries',
    'stream=width,height:format=duration', '-of', 'json', file],
  { encoding: 'utf8' }));
  const s = j.streams?.[0];
  if (!s) throw new Error(`${file}: no video stream`);
  return { width: s.width, height: s.height,
    seconds: Number(j.format.duration) };
}

/** Reads the whole film as rows. Streams: one picture at a time. */
export function readRows(file, { width, height }) {
  const { w, h } = previewSize(width, height);
  const size = w * h * 3;
  const ff = spawn('ffmpeg', ['-nostdin', '-v', 'error', '-i', file, '-an',
    '-vf', `fps=${RATE},scale=${w}:${h}:flags=area,format=rgb24`,
    '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'pipe'] });
  const made = rowMaker(w, h);
  return new Promise((resolve, reject) => {
    let pending = Buffer.alloc(0), err = '';
    ff.stderr.on('data', (d) => { err += d; });
    ff.stdout.on('data', (chunk) => {
      pending = Buffer.concat([pending, chunk]);
      while (pending.length >= size) {
        made.push(Buffer.from(pending.subarray(0, size)));
        pending = pending.subarray(size);
      }
    });
    ff.on('error', reject);
    ff.on('close', (code) => code === 0 ? resolve({ rows: made.rows,
      preview: { w, h }, pictures: made.pictures })
      : reject(new Error(`ffmpeg failed: ${err.trim()}`)));
  });
}

/** The pace report of one file. */
export async function paceReview(file, opts = {}) {
  const info = probeSize(file);
  const read = await readRows(file, info);
  const body = summarise(read.rows, info.seconds, opts);
  return { file, seconds: round(info.seconds, 3), preview: read.preview,
    samplesPerSecond: RATE, ...body, samples: read.rows,
    note: 'Cues to look, not a quality score. Watch the flagged '
      + 'passages muted and beside the strongest one.' };
}
