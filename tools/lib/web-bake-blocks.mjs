// The bake blocks on a client page (R2B). A bake block runs at build
// time in Node and writes files into the build folder; the page then
// holds only the result: a picture, or a clip played by the one runtime
// (a still poster under reduced motion). The source is always a file of
// the order, never a sample. What cannot be baked for a page says why.
import { withEnumRef } from './web-enums.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { register } from 'tsx/esm/api';
import { parseMounts, plainOf, schemaTools } from './web-mounts.mjs';
import { bakeMockup, digest } from './web-bake-clip.mjs';
import { decodeEntities } from './html-entities.mjs';
import { bakeEmbed, bakeSequence, bakeShaderLoop } from './web-bake-gen.mjs';
import { bakeMockupStill, MOCKUP_STILLS_MAX } from './web-bake-still.mjs';
import { bakeMark, markCountFaults } from './web-bake-mark.mjs';
import { bakeDepth } from './web-bake-depth.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const pk = async (n) => {
  register();
  return import(path.join(ROOT, `packages/${n}/src/index.ts`));
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  .replace(/</g, '&lt;');
const sha = (...p) => crypto.createHash('sha256').update(p.join('|'))
  .digest('hex').slice(0, 10);
const run = (cmd, args, opt) => {
  const r = spawnSync(cmd, args, { maxBuffer: 1 << 28, ...opt });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${String(r.stderr)
    .slice(-200)}`);
  return r.stdout;
};

/** The bake blocks this module makes: id -> what the page gets. */
export const BAKES = { 'stylise-picture': 'a picture and an SVG',
  'video-fx-clip': 'a clip', 'mockup-screen-clip': 'a clip',
  'scene-sequence': 'a clip', 'shader-author-loop': 'a clip',
  'embed-target': 'the files of one target, linked',
  'mockup-still': 'a picture', 'image-look': 'a picture',
  'mark-3d': 'a model on a turning stage' };
export const BAKED_VIDEO = 'baked-video';
/** Each mockup bake starts its own Chromium (software WebGL) and plays
 * the recording on a device: measured here at about 6.2 s a bake, one
 * after another (1 bake 6.8 s, 3 bakes 18.4 s). Three keep a page's
 * bake step near 20 s; more would hold the build for a minute or
 * more with a browser launched each time. */
export const MOCKUP_BAKES_MAX = 3;

const own = (file, files, id, key) => {
  const f = String(file ?? '').replace(/^\//, '');
  return files.includes(f) ? null : `${id}: "${key}" must be a file of `
    + `this order; "${file}" is not one`;
};

/** A picture file as the effects' float raster (via ffmpeg). */
function raster(file, make) {
  const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-select_streams',
    'v:0', '-show_entries', 'stream=width,height', '-of', 'json', file]));
  const s = probe.streams[0];
  const k = Math.min(1, 720 / s.width);
  const at = (n) => Math.max(2, Math.round(n * k));
  const w = at(s.width), h = at(s.height);
  const px = run('ffmpeg', ['-v', 'error', '-i', file, '-vf',
    `scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-']);
  return make(w, h, px);
}

async function bakeStylise({ props, m, dir, files }) {
  const img = /<img\b[^>]*\bsrc="([^"]+)"[^>]*>/i.exec(m.inner);
  if (!img) return { faults: ['stylise-picture: the fallback must hold the '
    + 'order\'s picture as <img src="..." alt="...">'] };
  const bad = own(img[1], files, 'stylise-picture', 'img src');
  if (bad) return { faults: [bad] };
  const alt = decodeEntities(/\balt="([^"]+)"/i.exec(img[0])?.[1] ?? '');
  if (!alt) return { faults: ['stylise-picture: the <img> needs the '
    + 'client\'s own alt text'] };
  const ef = await pk('effects-stylise');
  const fx = await pk('image-effects');
  const src = path.join(dir, img[1].replace(/^\//, ''));
  const r = raster(src, fx.marketingFromRgba8);
  const out = ef.stylise(props.effect, r, props.options ?? {});
  const name = `baked/stylise-${sha(props.effect, JSON.stringify(
    props.options), digest(src), r.width)}`;
  fs.mkdirSync(path.join(dir, 'baked'), { recursive: true });
  fs.writeFileSync(path.join(dir, `${name}.png`), fx.marketingPng(
    out.raster));
  return { html: `<img src="${name}.png" alt="${esc(alt)}" width="${
    out.raster.width}" height="${out.raster.height}" style="max-width:100%;`
    + 'height:auto">', files: [`${name}.png`] };
}

/** image-look (T06): one of the 84 looks on a picture of the order,
 * mixed with the original by `strength`. The page gets a baked PNG; the
 * order's own picture stays under it for a reader without <picture>. */
async function bakeLook({ props, m, dir, files }) {
  const img = /<img\b[^>]*\bsrc="([^"]+)"[^>]*>/i.exec(m.inner);
  if (!img) return { faults: ['image-look: the fallback must hold the '
    + 'order\'s picture as <img src="..." alt="...">'] };
  const bad = own(img[1], files, 'image-look', 'img src');
  if (bad) return { faults: [bad] };
  const alt = decodeEntities(/\balt="([^"]+)"/i.exec(img[0])?.[1] ?? '');
  if (!alt) return { faults: ['image-look: the <img> needs the client\'s '
    + 'own alt text'] };
  const fx = await pk('image-effects');
  const src = path.join(dir, img[1].replace(/^\//, ''));
  const r = raster(src, fx.marketingFromRgba8);
  const out = fx.marketingRender(props.look, r).raster;
  const k = props.strength;
  if (out.width === r.width && out.height === r.height && k < 1) {
    for (let i = 0; i < out.data.length; i++) {
      out.data[i] = r.data[i] + (out.data[i] - r.data[i]) * k;
    }
  }
  const name = `baked/look-${sha(props.look, k, digest(src), r.width)}`;
  fs.mkdirSync(path.join(dir, 'baked'), { recursive: true });
  fs.writeFileSync(path.join(dir, `${name}.png`), fx.marketingPng(out));
  return { html: `<picture><source srcset="${name}.png"><img src="${
    esc(img[1])}" alt="${esc(alt)}" width="${out.width}" height="${
    out.height}" style="max-width:100%;height:auto"></picture>`,
  files: [`${name}.png`] };
}

/** The first frame of a clip as a still, so a page that never plays it
 * (reduced motion, no script) still shows the picture. */
const poster = (mp4, jpg) => run('ffmpeg', ['-v', 'error', '-y', '-i', mp4,
  '-frames:v', '1', jpg]);

function clipHtml(name, caption, w, h) {
  return `<video poster="${name}.jpg" muted loop playsinline preload="none"`
    + ` aria-label="${esc(caption)}" width="${w}" height="${h}" style="`
    + `max-width:100%;height:auto"><source src="${name}.mp4" type="video/`
    + `mp4"><p>${esc(caption)}</p></video>`;
}

async function bakeVideoFx({ props, m, dir, files }) {
  const bad = own(props.input, files, 'video-fx-clip', 'input');
  const words = plainOf(m.inner);
  if (bad || !words) return { faults: [bad ?? 'video-fx-clip: the fallback '
    + 'needs the client\'s own caption'] };
  const fx = await pk('video-fx');
  const input = path.join(dir, props.input.replace(/^\//, ''));
  const name = `baked/videofx-${sha(props.preset, props.maxWidth,
    digest(input))}`;
  fs.mkdirSync(path.join(dir, 'baked'), { recursive: true });
  const r = await fx.runVideoFx({ input, output: path.join(dir,
    `${name}.mp4`), preset: props.preset, maxWidth: props.maxWidth,
  limit: 96 });
  poster(path.join(dir, `${name}.mp4`), path.join(dir, `${name}.jpg`));
  return { html: clipHtml(name, words, r.width, r.height), video: true,
    files: [`${name}.mp4`, `${name}.jpg`] };
}

const MAKERS = { 'stylise-picture': bakeStylise,
  'video-fx-clip': bakeVideoFx,
  'mockup-screen-clip': (a) => bakeMockup({ ...a,
    words: plainOf(a.m.inner) }),
  'scene-sequence': bakeSequence, 'shader-author-loop': bakeShaderLoop,
  'embed-target': bakeEmbed, 'mockup-still': bakeMockupStill,
  'image-look': bakeLook,
  'mark-3d': (a) => bakeMark({ ...a, decode: decodeEntities }) };
const GONE = /\sdata-mf-(block|props)\s*=\s*("[^"]*"|'[^']*')/gi;
const attrsOf = (open) => open.replace(GONE, '');

/** Bakes every bake mount of the page. Returns { html, faults, baked }.
 * A mount becomes the result (a picture) or a `baked-video` mount that
 * the runtime plays; nothing the model wrote stays as a script. */
export async function bakeAll(html, ctx, cat) {
  const depth = await bakeDepth(html, ctx);
  html = depth.html;
  if (depth.faults.length) return { html, baked: depth.baked,
    faults: depth.faults };
  const mounts = parseMounts(html).filter((x) => cat.get(x.id)?.kind
    === 'bake' && !x.broken);
  const faults = [], baked = [...depth.baked];
  const clips = mounts.filter((x) => x.id === 'mockup-screen-clip').length;
  if (clips > MOCKUP_BAKES_MAX) return { html, baked, faults: [`the page `
    + `places ${clips} mockup-screen-clip blocks; ${MOCKUP_BAKES_MAX} is `
    + 'the most (each one is baked in its own browser, about 6 seconds)'] };
  const stills = mounts.filter((x) => x.id === 'mockup-still').length;
  if (stills > MOCKUP_STILLS_MAX) return { html, baked, faults: [`the page `
    + `places ${stills} mockup-still blocks; ${MOCKUP_STILLS_MAX} is the `
    + 'most (each one is baked in its own browser, about 6 seconds)'] };
  const marks = markCountFaults(mounts.filter((x) => x.id === 'mark-3d')
    .length);
  if (marks.length) return { html, baked, faults: marks };
  let out = html;
  const t = await schemaTools();
  for (const m of mounts.reverse()) {
    const d = cat.get(m.id);
    const why = MAKERS[m.id] ? null
      : 'it has no bake step for a page yet';
    if (why) { faults.push(`${m.id}: ${why}`); continue; }
    let given = {};
    try { given = m.propsText ? JSON.parse(m.propsText) : {}; } catch {
      faults.push(`${m.id}: data-mf-props is not valid JSON`); continue;
    }
    const bad = withEnumRef(d, t.validateValue(d.props, given,
      `${m.id}.props`));
    if (bad.length) { faults.push(...bad); continue; }
    const props = { ...t.defaultsOf(d.props), ...given };
    const r = await MAKERS[m.id]({ props, m, dir: ctx.dir,
      files: ctx.files ?? [], model: ctx.model,
      exports: ctx.exports }).catch((e) => ({
      faults: [`${m.id}: it could not be baked: ${String(e.message)
        .slice(0, 160)}`] }));
    if (r.faults) { faults.push(...r.faults); continue; }
    // a bake may hand its file to a mount of another block (mark-3d)
    if (r.modelFile) (ctx.files ??= []).push(r.modelFile);
    const open = attrsOf(m.open).replace(/>$/, r.video
      ? ` data-mf-block="${BAKED_VIDEO}" data-mf-baked="${m.id}">`
      : r.block ? ` data-mf-block="${r.block}" data-mf-baked="${m.id}"`
        + `${r.modelFile ? ` data-mf-model="${r.modelFile}"` : ''}>`
        : ` data-mf-baked="${m.id}">`);
    out = out.slice(0, m.start) + open + r.html + '</div>'
      + out.slice(m.end);
    baked.push({ id: m.id, files: r.files,
      ...(r.exports ? { exports: r.exports } : {}) });
  }
  return { html: out, faults, baked };
}
