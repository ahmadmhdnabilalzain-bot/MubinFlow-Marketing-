#!/usr/bin/env node
// Turns study.mjs rows into org/horizonx-catalogue/a.json (indent 1,
// lines under 80 characters) and the sha256 lists.
//   node lab/w-hx-a/build-catalogue.mjs sounds.json others.json measure.json
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '../..');
// A page counts as sampled when its full capture is on disk.
const CAP = path.join(ROOT, 'lab/w-hx-a/shots/capture');
const sampled = (slug) => fs.existsSync(path.join(CAP, slug,
  'manifest.json')) ? slug : null;

/** Why a page has no full capture: the last line of its capture log. */
export function whyNot(slug) {
  const f = path.join(CAP, `${slug}.log`);
  if (!fs.existsSync(f)) return 'capture not run';
  return fs.readFileSync(f, 'utf8').trim().split('\n').pop().slice(0, 60);
}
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

const BY_SUB = {
  'Code/Dashboard': 'dashboard', 'UI/UX/Dashboard': 'dashboard',
  'UI/UX/Sections': 'section', 'UI/UX/Hero': 'section',
  'UI/UX/Bento Grids': 'section', 'UI/UX/Cards': 'component',
  'UI/UX/Components': 'component', 'UI/UX/App Screens': 'ui-kit',
  'Design Systems/Templates': 'design-system',
  'Assets/Icons': 'icon', 'Branding/Logos': 'logo',
  'Game Assets/Materials': 'texture', 'Code/Landing Pages': 'template',
  'UI/UX/Landing Pages': 'template', 'Code/SaaS': 'template',
  'Code/E-commerce': 'template', 'Code/Website Kits': 'template',
  'Vibe coding/Templates': 'template', 'Vibe coding/Simulators': 'template',
};

/** Brief family from the page's own Category/Subcategory (and slug). */
export function familyOf(slug, sp = {}) {
  if (/-shader$/.test(slug)) return 'shader';
  if (!sp.Category) return 'other';
  const k = `${sp.Category}/${sp.Subcategory}`;
  if (BY_SUB[k]) return BY_SUB[k];
  if (sp.Category === 'Game Assets') return 'game-asset';
  if (sp.Category === 'Code' || sp.Category === 'Vibe coding') {
    return 'component';
  }
  return 'other';
}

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

const W = ['skills/web-library/SKILL.md', 'skills/web-developer/SKILL.md'];
const HOLD = {
  shader: ['packages/site-shaders/src/effects.ts',
    'packages/site-shaders/src/export.ts'],
  component: [...W, 'packages/site-shaders/src/export.ts'],
  section: W, template: [...W, 'packages/site-workspace/src/service.ts'],
  dashboard: W, 'ui-kit': [...W, 'skills/graphic-designer/SKILL.md'],
  'design-system': ['packages/brand-kit/src/design-md.ts',
    'skills/web-library/design-md.md'],
  icon: ['skills/graphic-designer/SKILL.md'],
  logo: ['skills/logo-designer/SKILL.md'],
  texture: ['skills/media-generation/SKILL.md'],
  'game-asset': ['skills/blender/SKILL.md', 'engines/blender-image'],
  other: ['skills/web-library/SKILL.md'],
};
const OTHER = { '3D': ['skills/blender/SKILL.md', 'engines/blender-image'],
  Videos: ['skills/video-production/SKILL.md',
    'packages/media-gen/src/fal-film.ts'],
  Imagery: ['skills/media-generation/SKILL.md'],
  Illustrations: ['skills/media-generation/SKILL.md'] };
const LACK_ITEM = 'ready item with preview loop, cover and download pack';

/** CC0 when the page's own link says so; else the licence's name. */
export function licenceOf(r) {
  if (typeof r.licenceUrl === 'string' && /zero\/1\.0/.test(r.licenceUrl)) {
    return 'CC0 1.0 public domain';
  }
  const m = /^(.{0,50}?licen[cs]e(?: with a membership)?)/i
    .exec(r.licenceText ?? '');
  return m ? m[1] : null;
}

function mediaRow(r, meas, slug) {
  const sp = r.specs ?? {};
  const fam = familyOf(slug, sp);
  const m = meas[slug] ?? {};
  const secs = (m.clips ?? []).map((c) => c.seconds).filter(Boolean);
  const kind = /category/.test(r.url) ? 'category page'
    : sp.Subcategory?.toLowerCase() ?? 'index';
  return { url: pathOf(r.url), family: fam, kind, what: cut(r.name),
    category: sp.Category ?? null, stacks: cut(sp.Format, 60),
    compat: cut(sp.Compatibility, 60), fileSize: sp.fileSize ?? sp['File size']
      ?? null, built: cut(r.built, 60), delivery: cut(sp.Delivery, 60),
    onLoad: secs.length ? `muted looping preview video, ${secs[0]} s`
      : 'recorded gallery images, no autoplay',
    onScroll: secs.length ? 'preview video pauses out of view'
      : 'page scrolls, nothing moves',
    onHover: 'live behaviour not public: source is behind membership',
    onClick: 'live behaviour not public: source is behind membership',
    onDrag: 'live behaviour not public: source is behind membership',
    controls: 'none on the page (no editor)', exports: cut(sp.Format, 60),
    licence: licenceOf(r),
    price: /Premium/.test(r.access ?? '') ? 'paid: membership, premium'
      : 'paid: membership',
    heard: { clips: m.clips ?? [], images: m.images ?? 0, glb: m.glb ?? 0 },
    capture: { images: m.images ?? 0, clips: (m.clips ?? []).length,
      pageSample: sampled(slug),
      page: Boolean(sampled(slug)),
      ...(sampled(slug) ? {} : { notSeen: whyNot(slug) }) },
    ours: fam === 'other' ? OTHER[sp.Subcategory] ?? HOLD.other
      : HOLD[fam], lacks: [LACK_ITEM] };
}

export function rowFor(r, meas = {}) {
  if (r.type !== 'AudioObject' && !r.notSeen) {
    return mediaRow(r, meas, r.url.split('/').pop());
  }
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
    capture: { audio: true, cover: true, pageSample: sampled(slug) },
    ours: OURS[kind === 'ambience' || kind === 'ui' ? 'effect'
      : kind === 'music' ? 'music' : kind === 'voice' ? 'voice' : 'effect'],
    lacks: LACKS };
}

const rel = (f) => f.replace('lab/w-hx-a/', '');
const line = (f) => `${crypto.createHash('sha256')
  .update(fs.readFileSync(path.join(ROOT, f))).digest('hex')}  ${rel(f)}`;

/** sha256 lines for the media of every row (not the page captures). */
export function listFor(rows) {
  return rows.flatMap((r) => r.files ?? []).map((f) => line(f.path));
}

/** sha256 lines for every full page capture, in repository paths. */
export function captureList() {
  const cap = path.join(ROOT, 'lab/w-hx-a/shots/capture');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(
    (e) => e.isDirectory() ? walk(path.join(d, e.name))
      : /\.(png|webm|webp|jpg)$/.test(e.name) ? [path.join(d, e.name)] : []);
  return walk(cap).map((f) => line(path.relative(ROOT, f))).sort();
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [sounds, others, measured] = process.argv.slice(2);
  const rows = [...JSON.parse(fs.readFileSync(sounds)),
    ...JSON.parse(fs.readFileSync(others)).filter(
      (r) => r.type !== 'AudioObject')];
  const meas = JSON.parse(fs.readFileSync(measured));
  const out = path.join(ROOT, 'org/horizonx-catalogue');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'a.json'),
    `${JSON.stringify(rows.map((r) => rowFor(r, meas)), null, 1)}\n`);
  const lab = path.join(ROOT, 'lab/w-hx-a');
  const w = (n, ls) => fs.writeFileSync(path.join(lab, n),
    `${ls.join('\n')}\n`);
  w('shots.sha256', listFor(rows));
  const caps = captureList();
  for (let i = 0; i * 2500 < caps.length; i++) {
    w(`captures-${i + 1}.sha256`, caps.slice(i * 2500, (i + 1) * 2500));
  }
}
