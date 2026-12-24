// The optimising steps a built site must have taken (LEDGER 5bb), as far as
// they can be read from the build folder: pictures in a modern format with
// sizes, films compressed with a still first and loaded late, 3D files
// compressed, nothing blocking before the first screen. No file is refused
// for its size alone: only for a step left out. Returns the faults, and what
// was done for the speed report. What this cannot read: scripts a module
// imports statically, pictures a script loads, and whether a picture's size
// fits its box exactly.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const KB = 1024;
// Over these, the step is asked for; a file that took it passes at any size.
export const LIMITS = { picture: 100 * KB, oneSize: 200 * KB,
  model: 100 * KB };
// An aim the film encoder works towards, never a refusal.
export const AIMS = { film: 5 * 1024 * KB };
// Above this many bits a pixel a frame, a film was not compressed.
const RAW_FILM = 0.4;
const OLD_PICTURE = /\.(png|jpe?g|gif)$/i;
const NEW_PICTURE = /\.(webp|avif)$/i;
const FILM = /\.(mp4|webm|mov)$/i;
const MODEL = /\.(glb|gltf|obj|fbx|stl)$/i;

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name))
    : [path.join(dir, e.name)]));

const attr = (tag, name) => new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)`,
  'i').exec(tag)?.[1];
const has = (tag, name) => new RegExp(`\\s${name}(?=[\\s=/>])`, 'i')
  .test(tag);

/** The file of the build an address names, or null (another host). */
function fileOf(root, page, ref) {
  if (!ref || /^([a-z]+:|\/\/)/i.test(ref)) return null;
  const clean = ref.split(/[?#]/)[0];
  const at = path.resolve(clean.startsWith('/') ? root : path.dirname(page),
    clean.replace(/^\//, ''));
  return fs.existsSync(at) && fs.statSync(at).isFile() ? at : null;
}
const size = (f) => fs.statSync(f).size;
const kb = (n) => `${Math.ceil(n / KB)} KB`;

/** Whether a <picture> offers every screen a WebP or AVIF in sizes: then
 * the <img> behind it is only the fallback and never loads. */
const offers = (body) => (body.match(/<source\b[^>]*>/gi) ?? [])
  .some((t) => /image\/(avif|webp)/i.test(attr(t, 'type') ?? '')
    && attr(t, 'srcset') && !has(t, 'media'));
const unloaded = (html) => html.replace(/<picture\b[\s\S]*?<\/picture>/gi,
  (p) => (offers(p) ? p.replace(/<img\b[^>]*>/gi, '') : p));

function pictures(root, page, html, out) {
  for (const tag of unloaded(html).match(/<(img|source)\b[^>]*>/gi) ?? []) {
    const set = attr(tag, 'srcset');
    const refs = [attr(tag, 'src'), ...(set ?? '').split(',')
      .map((s) => s.trim().split(/\s+/)[0])];
    for (const ref of refs) {
      const f = fileOf(root, page, ref);
      if (!f) continue;
      if (NEW_PICTURE.test(f)) out.modern.add(f);
      if (OLD_PICTURE.test(f) && size(f) > LIMITS.picture) {
        out.bad.push(`${ref} is ${kb(size(f))} as PNG, JPEG or GIF: `
          + 'WebP or AVIF');
      }
      if (/^<img/i.test(tag) && !set && /\.(png|jpe?g|webp|avif)$/i.test(f)
        && size(f) > LIMITS.oneSize) {
        out.bad.push(`${ref} is ${kb(size(f))} at one size for every `
          + 'screen: add srcset at the sizes shown');
      }
    }
  }
}

function films(html, out) {
  for (const [tag, body] of (html.match(/<video\b[\s\S]*?<\/video>/gi) ?? [])
    .map((v) => [/<video\b[^>]*>/i.exec(v)[0], v])) {
    const faults = [];
    if (!attr(tag, 'poster')) faults.push('no still first (poster)');
    if (attr(tag, 'preload') !== 'none') faults.push('not preload="none"');
    if (has(tag, 'autoplay') && /<(video|source)\b[^>]*\ssrc\s*=/i
      .test(body)) faults.push('autoplays a src at once: use data-src and '
      + 'load it when near');
    if (has(tag, 'autoplay') && !(has(tag, 'muted')
      && has(tag, 'playsinline'))) {
      faults.push('autoplay without muted playsinline: a phone will not '
        + 'play it in the page');
    }
    if (faults.length) out.bad.push(`a film: ${faults.join(', ')}`);
    else out.films++;
  }
}

/** Why a film file was not compressed for the web, or null. */
function filmFault(f) {
  if (/\.mov$/i.test(f)) return 'a MOV master: encode MP4 or WebM';
  let probe;
  try {
    probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error',
      '-select_streams', 'v:0', '-show_entries',
      'stream=width,height,avg_frame_rate:format=bit_rate', '-of', 'json',
      f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  } catch (error) {
    if (error.code === 'ENOENT') throw error;
    return 'cannot be read as a film';
  }
  const [s] = probe.streams;
  if (!s) return 'cannot be read as a film';
  const [n, d] = s.avg_frame_rate.split('/').map(Number);
  const bits = probe.format.bit_rate / (s.width * s.height * (n / d));
  return bits > RAW_FILM ? 'not compressed: encode it for the web' : null;
}

function compressed(f) {
  if (!/\.glb$/i.test(f)) return false;
  // the extension names stand in the GLB's JSON chunk
  return /KHR_draco_mesh_compression|EXT_meshopt_compression/
    .test(fs.readFileSync(f, 'latin1'));
}

function files(root, all, out) {
  for (const f of all) {
    const name = path.relative(root, f);
    const fault = FILM.test(f) && filmFault(f);
    if (fault) out.bad.push(`${name}: ${fault}`);
    if (!MODEL.test(f)) continue;
    if (compressed(f)) out.models++;
    else if (size(f) > LIMITS.model) {
      out.bad.push(`${name} is ${kb(size(f))} uncompressed 3D: GLB with `
        + 'Draco or Meshopt');
    }
  }
}

function typefaces(text, name, out) {
  for (const face of text.match(/@font-face\s*\{[^}]*\}/gi) ?? []) {
    if (!/font-display\s*:/i.test(face)) {
      out.bad.push(`${name}: a typeface without font-display: words stay `
        + 'unseen while it loads');
    }
  }
}

function scripts(root, page, html, out) {
  const head = /<head[\s\S]*?<\/head>/i.exec(html)?.[0] ?? '';
  for (const tag of head.match(/<script\b[^>]*\ssrc\s*=[^>]*>/gi) ?? []) {
    if (!has(tag, 'defer') && !has(tag, 'async')
      && attr(tag, 'type') !== 'module') {
      out.bad.push(`${attr(tag, 'src')} blocks the first screen: defer it`);
    }
  }
  const first = new Set((html.match(/<(script|link)\b[^>]*>/gi) ?? [])
    .map((t) => (/^<script/i.test(t) ? attr(t, 'src')
      : attr(t, 'rel') === 'modulepreload' ? attr(t, 'href') : null))
    .map((ref) => fileOf(root, page, ref)).filter(Boolean));
  const total = [...first].reduce((n, f) => n + size(f), 0);
  if (first.size) out.scripts = Math.max(out.scripts, total);
}

/** { problems, done } of a built site folder. */
export function optimiseSite(root) {
  const base = path.resolve(root);
  const all = walk(base);
  const out = { bad: [], modern: new Set(), films: 0, models: 0,
    scripts: 0 };
  for (const page of all.filter((f) => /\.html?$/i.test(f))) {
    const html = fs.readFileSync(page, 'utf8');
    pictures(base, page, html, out);
    films(html, out);
    scripts(base, page, html, out);
    typefaces(html, path.relative(base, page), out);
  }
  for (const f of all.filter((x) => /\.css$/i.test(x))) {
    typefaces(fs.readFileSync(f, 'utf8'), path.relative(base, f), out);
  }
  files(base, all, out);
  const problems = [...new Set(out.bad)];
  const done = [
    out.modern.size && `${out.modern.size} picture file(s) in WebP or AVIF`,
    out.films && `${out.films} film(s) with a still first, loaded late`,
    out.models && `${out.models} 3D file(s) compressed`,
    out.scripts && !problems.some((p) => /blocks/.test(p))
      && `${kb(out.scripts)} of script with the page, none blocking`,
  ].filter(Boolean);
  return { problems, done };
}
