// Check an ffprobe JSON against a platform spec and print each failing
// field. Usage: node check-probe-spec.mjs probe.json spec.json
// spec: a .mjs file exporting a default object, or a .json file.
// probe.json comes from: ffprobe -v error -show_format -show_streams
//   -of json file.mp4 > probe.json
// A spec value is a scalar (must equal), an array (one of), or
// {min, max} (inclusive range; either end optional).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function rate(text) {
  if (typeof text === 'number') return text;
  const [n, d] = String(text ?? '').split('/').map(Number);
  if (!Number.isFinite(n) || !d) return Number.NaN;
  return n / d;
}

function matches(got, want) {
  if (Array.isArray(want)) return want.includes(got);
  if (want !== null && typeof want === 'object') {
    if (typeof got !== 'number' || Number.isNaN(got)) return false;
    return !(want.min !== undefined && got < want.min)
      && !(want.max !== undefined && got > want.max);
  }
  return got === want;
}

function pick(probe) {
  const streams = probe.streams ?? [];
  const video = streams.find((s) => s.codec_type === 'video'
    && s.disposition?.attached_pic !== 1);
  const audio = streams.find((s) => s.codec_type === 'audio');
  const f = probe.format ?? {};
  return {
    video: video && {
      codec: video.codec_name, profile: video.profile,
      pix_fmt: video.pix_fmt, width: video.width, height: video.height,
      fps: rate(video.avg_frame_rate), color_space: video.color_space,
      color_primaries: video.color_primaries,
      color_transfer: video.color_transfer,
      color_range: video.color_range,
      bit_rate: Number(video.bit_rate ?? f.bit_rate),
    },
    audio: audio && {
      codec: audio.codec_name, sample_rate: Number(audio.sample_rate),
      channels: audio.channels, bit_rate: Number(audio.bit_rate),
    },
    container: {
      format: f.format_name ?? '', duration: Number(f.duration),
      size: Number(f.size),
    },
  };
}

function limits(section, got, spec) {
  const out = [];
  for (const [key, want] of Object.entries(spec)) {
    if (key.startsWith('max_') || key.startsWith('min_')) {
      const name = key.slice(4);
      const v = got[name];
      const bad = key.startsWith('max_') ? v > want : v < want;
      if (Number.isNaN(v) || bad) {
        out.push({ field: `${section}.${name}`, got: v,
          want: `${key} ${want}` });
      }
    } else if (key === 'format_contains') {
      if (!got.format.split(',').includes(want)) {
        out.push({ field: `${section}.format`, got: got.format, want });
      }
    } else if (!matches(got[key], want)) {
      out.push({ field: `${section}.${key}`, got: got[key], want });
    }
  }
  return out;
}

export function checkProbe(probe, spec) {
  const have = pick(probe);
  const fails = [];
  for (const section of ['video', 'audio']) {
    if (!spec[section]) continue;
    if (!have[section]) {
      fails.push({ field: section, got: 'missing', want: 'a stream' });
      continue;
    }
    fails.push(...limits(section, have[section], spec[section]));
  }
  if (spec.container) {
    fails.push(...limits('container', have.container, spec.container));
  }
  return fails;
}

export function format(fails) {
  if (fails.length === 0) return 'PASS';
  const show = (v) => (v === undefined ? 'missing' : JSON.stringify(v));
  return fails.map((f) => `FAIL ${f.field}: got ${show(f.got)}, `
    + `want ${show(f.want)}`).join('\n');
}

if (process.argv[1] && process.argv[1].endsWith('check-probe-spec.mjs')) {
  const [probePath, specPath] = process.argv.slice(2);
  if (!probePath || !specPath) {
    console.error('usage: node check-probe-spec.mjs probe.json spec.json');
    process.exit(2);
  }
  const probe = JSON.parse(fs.readFileSync(probePath, 'utf8'));
  const spec = specPath.endsWith('.json')
    ? JSON.parse(fs.readFileSync(specPath, 'utf8'))
    : (await import(pathToFileURL(path.resolve(specPath)).href)).default;
  const fails = checkProbe(probe, spec);
  console.log(format(fails));
  process.exit(fails.length ? 1 : 0);
}
