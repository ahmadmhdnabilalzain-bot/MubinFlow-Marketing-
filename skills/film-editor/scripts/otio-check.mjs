// Checks an OpenTimelineIO JSON file the way a conform seat would, and a
// shot list from PySceneDetect against a minimum shot length.
// Usage: node otio-check.mjs check cut.otio
//        node otio-check.mjs shots cut-Scenes.csv --min 15
// check: per clip, error for no source range, zero length, or a source
// range beyond the media's available range; warning for a clip rate that
// differs from the timeline's first clip, for a missing available range,
// and for a gap; video tracks of unequal length are a warning.
// shots: CSV columns "Start Frame" and "End Frame" (list-scenes); prints
// each shot shorter than --min frames.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const val = (t) => (t ? t.value / t.rate : 0);

function clipsOf(track) {
  return (track.children ?? []).filter((c) => c.OTIO_SCHEMA);
}

function refOf(c) {
  const key = c.active_media_reference_key;
  return c.media_references?.[key] ?? c.media_reference;
}

function checkClip(c, rate0) {
  const out = [];
  const r = c.source_range;
  const name = c.name || '(unnamed)';
  if (!r) return [`error ${name}: no source range`];
  if (r.duration.value <= 0) out.push(`error ${name}: zero length`);
  if (rate0 && r.duration.rate !== rate0) {
    out.push(`warning ${name}: rate ${r.duration.rate}, timeline ${rate0}`);
  }
  const a = refOf(c)?.available_range;
  if (!a) {
    out.push(`warning ${name}: no available range on the media`);
  } else if (val(r.start_time) + val(r.duration)
    > val(a.start_time) + val(a.duration) + 1e-9) {
    out.push(`error ${name}: source range runs past the media`);
  }
  return out;
}

export function checkTimeline(doc) {
  const out = [];
  const lens = [];
  let rate0 = 0;
  for (const tr of doc.tracks?.children ?? []) {
    let len = 0;
    for (const c of clipsOf(tr)) {
      if (c.OTIO_SCHEMA.startsWith('Gap')) {
        out.push(`warning gap in ${tr.name}`);
      }
      if (c.OTIO_SCHEMA.startsWith('Clip')) {
        rate0 ||= c.source_range?.duration.rate ?? 0;
        out.push(...checkClip(c, rate0));
      }
      if (!c.OTIO_SCHEMA.startsWith('Transition')) {
        len += val(c.source_range?.duration);
      }
    }
    if (tr.kind === 'Video') lens.push(len);
  }
  if (lens.length > 1 && Math.max(...lens) - Math.min(...lens) > 1e-6) {
    out.push('warning video tracks have different lengths');
  }
  return out;
}

export function checkShots(csvText, min) {
  const rows = csvText.split(/\r?\n/).filter(Boolean);
  const head = rows.findIndex((l) => l.includes('Start Frame'));
  const cols = rows[head].split(',');
  const s = cols.indexOf('Start Frame');
  const e = cols.indexOf('End Frame');
  const out = [];
  for (const line of rows.slice(head + 1)) {
    const f = line.split(',');
    const n = Number(f[e]) - Number(f[s]) + 1;
    if (n < min) out.push(`short shot at frame ${f[s]}: ${n} frames`);
  }
  return out;
}

export function format(lines) {
  const bad = lines.some((l) => /^(error|short)/.test(l));
  return [...lines, bad ? 'FAIL' : 'PASS'].join('\n');
}

export function run(argv) {
  const [cmd, file, ...rest] = argv;
  if (cmd === 'check') {
    return checkTimeline(JSON.parse(fs.readFileSync(file, 'utf8')));
  }
  if (cmd === 'shots') {
    const min = Number(rest[rest.indexOf('--min') + 1] || 15);
    return checkShots(fs.readFileSync(file, 'utf8'), min);
  }
  throw new Error('usage: otio-check.mjs check|shots <file> [--min n]');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const out = run(process.argv.slice(2));
    console.log(format(out));
    process.exit(out.some((l) => /^(error|short)/.test(l)) ? 1 : 0);
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }
}
