#!/usr/bin/env node
// Turns study.mjs rows into org/horizonx-catalogue/a.json (indent 1,
// lines under 80 characters) and writes shots.sha256.
//   node lab/w-hx-a/build-catalogue.mjs rows.json [measure.json]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '../..');
const SAMPLES = ['8-bit-alien-death-01-sound-effect', '8-bit-jingle-01',
  'low-dwarf-laugh-01-voice', 'birds-ambience-loop'];
const M = 'packages/media-gen/src/';
const OURS = {
  voice: [`${M}eleven-speak.ts`, `${M}eleven-voice.ts`],
  music: [`${M}eleven-music.ts`],
  effect: [`${M}eleven-sound.ts`, 'packages/audio-check/src/loudness.ts'],
};
const LACKS = ['ready-made library item (we generate on demand)',
  'WAV+MP3+licence+README pack', 'waveform preview page'];
// Site path, not the full address: keeps JSON lines under 80.
export const pathOf = (u) => new URL(u).pathname;
const cut = (s, n = 52) => (s && s.length > n ? `${s.slice(0, n - 3)}...`
  : s ?? null);

export function kindOf(slug) {
  if (/-voice$/.test(slug)) return 'voice';
  if (/jingle/.test(slug)) return 'music';
  if (/ambience-loop$/.test(slug)) return 'ambience';
  if (/click|ui-sound|switch/.test(slug)) return 'ui';
  return 'effect';
}

// A preview ffmpeg cannot decode is recorded as such, with the page's
// own length, never skipped.
export function heardOf(m, r) {
  if (m?.seconds != null) return m;
  const s = parseFloat((r.duration ?? '').replace(/[^\d.]/g, ''));
  return { unreadable: true, seconds: s || null };
}

export function rowFor(r, meas = {}) {
  const slug = r.url.split('/').pop();
  const kind = kindOf(slug);
  if (r.notSeen) return { url: pathOf(r.url), family: 'sound', kind,
    capture: { notSeen: r.notSeen }, gap: { reason: 'page not read',
      unit: 'w-hx-a retry' } };
  const free = /CC0/.test(r.licenceText ?? '');
  return { url: pathOf(r.url), family: 'sound', kind,
    what: cut(r.name), seconds: parseFloat(
      (r.duration ?? '').replace(/[^\d.]/g, '')) || null,
    heard: heardOf(meas[slug], r),
    onLoad: 'static page, waveform stage, no autoplay',
    onScroll: 'nothing moves', onHover: 'no change seen',
    onClick: 'click or Space plays the preview, again stops it',
    onDrag: 'no scrub seen', controls: 'play and stop only',
    exports: r.format, stacks: 'any app or engine that plays WAV or MP3',
    included: (r.included ?? []).map((f) => cut(f, 56)),
    licence: free ? 'CC0 1.0 public domain'
      : 'commercial licence with membership',
    price: r.access?.includes('Premium') ? 'paid: membership, premium'
      : 'paid: membership',
    capture: { audio: true, cover: true, pageSample: SAMPLES.includes(slug)
      ? slug : null },
    ours: OURS[kind === 'ambience' || kind === 'ui' ? 'effect'
      : kind === 'music' ? 'music' : kind === 'voice' ? 'voice' : 'effect'],
    lacks: LACKS };
}

export function listFor(rows) {
  const out = [];
  const add = (f) => out.push(`${crypto.createHash('sha256')
    .update(fs.readFileSync(path.join(ROOT, f))).digest('hex')}  ${
    f.replace('lab/w-hx-a/', '')}`);
  for (const r of rows) for (const f of r.files ?? []) add(f.path);
  const cap = path.join(ROOT, 'lab/w-hx-a/shots/capture');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(
    (e) => e.isDirectory() ? walk(path.join(d, e.name))
      : /\.(png|webm|webp|jpg)$/.test(e.name) ? [path.join(d, e.name)] : []);
  for (const f of walk(cap)) add(path.relative(ROOT, f));
  return out;
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const rows = JSON.parse(fs.readFileSync(process.argv[2]));
  const meas = process.argv[3]
    ? JSON.parse(fs.readFileSync(process.argv[3])) : {};
  const out = path.join(ROOT, 'org/horizonx-catalogue');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'a.json'),
    `${JSON.stringify(rows.map((r) => rowFor(r, meas)), null, 1)}\n`);
  fs.writeFileSync(path.join(ROOT, 'lab/w-hx-a/shots.sha256'),
    `${listFor(rows).join('\n')}\n`);
}
