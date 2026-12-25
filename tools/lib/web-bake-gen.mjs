// The generative bake blocks of a client page (R2B): scene-sequence
// (looks joined into a clip), shader-author-loop (a shader written
// from the client's brief, compile-checked, drawn as a loop) and
// embed-target (the files for the client's developer, kept in the
// build's handoff folder). Each writes files into the build folder; the
// page holds the clip or the client's words and links.
import { CLASSES } from './frame-rate.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { register } from 'tsx/esm/api';
import { plainOf } from './web-mounts.mjs';
import { exportName, formatsOf } from './web-exports.mjs';
import { keptShader } from './web-shader-kept.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  .replace(/</g, '&lt;');
const hash = (...p) => crypto.createHash('sha256').update(p.join('|'))
  .digest('hex').slice(0, 10);
const load = async (rel) => {
  register();
  return import(path.join(ROOT, rel));
};
const poster = (mp4, jpg) => spawnSync('ffmpeg', ['-v', 'error', '-y',
  '-i', mp4, '-frames:v', '1', jpg]);

/** The clip as the page keeps it: poster, no autoplay, the words. */
export function clipOf(name, words, w, h) {
  return `<video poster="${name}.jpg" muted loop playsinline preload="none"`
    + ` aria-label="${esc(words)}" width="${w}" height="${h}" style="`
    + `max-width:100%;height:auto"><source src="${name}.mp4" type="video/`
    + `mp4"><p>${esc(words)}</p></video>`;
}

/** The client's own export files of a sequence (the intake's `exports`
 * choice): one per format, written to handoff/exports/ with the shots
 * of the page clip. Every spec is checked before anything is drawn. */
async function bakeExports({ e, spec, seq, src, source, dir, key }) {
  const specs = formatsOf(e).map((format) => ({ ...spec, width: e.width,
    fps: e.fps, format, crf: format === 'webm' ? 30 : 22 }));
  const why = specs.flatMap((x) => seq.checkSpec(x, { hasLook: src.hasLook })
    .reasons ?? []);
  if (why.length) return { faults: [`scene-sequence: the export you asked `
    + `for is refused: ${[...new Set(why)].join('; ')}`] };
  fs.mkdirSync(path.join(dir, 'handoff/exports'), { recursive: true });
  const out = [];
  for (const x of specs) {
    const rel = `handoff/exports/${exportName(key, e, x.format)}`;
    const r = await seq.renderSequence(x, path.join(dir, rel), source,
      { hasLook: src.hasLook });
    const [w, h] = seq.sizeOf(x.width);
    out.push({ file: rel, format: x.format, width: w, height: h,
      fps: x.fps, frames: r.plan.totalFrames, seconds: r.plan.seconds,
      bytes: fs.statSync(path.join(dir, rel)).size,
      ...(e.reason ? { reason: e.reason } : {}) });
  }
  return { exports: out };
}

/** The scene-sequence bake: { html, video, files } or { faults }. */
export async function bakeSequence({ props, m, dir, exports }) {
  const words = plainOf(m.inner);
  if (!words) return { faults: ['scene-sequence: the fallback needs the '
    + 'client\'s own caption'] };
  const src = await load('packages/scene-sequence/live/source.ts');
  const seq = await load('packages/scene-sequence/src/index.ts');
  const unknown = props.looks.filter((l) => !src.hasLook(l));
  if (unknown.length) return { faults: [`scene-sequence: no such look: `
    + `${unknown.join(', ')}; for example ${src.lookIds().slice(0, 4)
      .join(', ')}`] };
  const track = (a, b) => [{ param: 'speed', from: a, to: b,
    ease: props.ease }];
  const shots = props.looks.map((look, i) => ({ look,
    seconds: props.shotSeconds, tracks: track(0.3 + 0.2 * i, 0.9 - 0.1 * i),
    ...(i ? { into: { kind: props.join, seconds: props.joinSeconds } }
      : {}) }));
  const spec = { shots, width: props.width,
    fps: CLASSES.animation.deliver, format: 'mp4',
    crf: 28 };
  const name = `baked/sequence-${hash(JSON.stringify(spec))}`;
  fs.mkdirSync(path.join(dir, 'baked'), { recursive: true });
  const { source, close } = await src.openSource();
  try {
    const r = await seq.renderSequence(spec, path.join(dir, `${name}.mp4`),
      source, { hasLook: src.hasLook });
    poster(path.join(dir, `${name}.mp4`), path.join(dir, `${name}.jpg`));
    const [w, h] = seq.sizeOf(props.width);
    const more = exports ? await bakeExports({ e: exports, spec, seq, src,
      source, dir, key: hash(JSON.stringify(spec)) }) : {};
    if (more.faults) return more;
    return { html: clipOf(name, words, w, h), video: true,
      files: [`${name}.mp4`, `${name}.jpg`,
        ...(more.exports ?? []).map((x) => x.file)],
      exports: more.exports, frames: r.plan.totalFrames };
  } finally { await close(); }
}

/** The shader-author-loop bake. `model` is the build's own model port
 * (metered under the order); without it the block cannot be baked. */
export async function bakeShaderLoop({ props, m, dir, model, keep }) {
  const words = plainOf(m.inner);
  if (!words) return { faults: ['shader-author-loop: the fallback needs '
    + 'the client\'s own caption'] };
  const bake = await load('packages/shader-author/live/bake.ts');
  const id = `page-${hash(props.brief, props.colours.join())}`;
  const name = `baked/shader-${hash(props.brief, props.colours.join())}`;
  const brief = { id, text: props.brief, controls: bake.PAGE_CONTROLS,
    ...(props.colours.length === 5 ? { colours: props.colours } : {}) };
  const kept = keptShader(keep, brief, model);
  if (!kept.model) return { faults: ['shader-author-loop: this build holds '
    + 'no model to write the shader'] };
  fs.mkdirSync(path.join(dir, 'baked'), { recursive: true });
  const r = await bake.bakeShader(brief, kept.model, path.join(dir,
    `${name}.mp4`));
  if (r.ok) kept.keep(r.authored.attempts.at(-1).reply);
  if (!r.ok) return { faults: [`shader-author-loop: the shader was not `
    + `accepted: ${r.authored.attempts.at(-1)?.refusals.map((x) =>
      x.message).join('; ').slice(0, 200)}`] };
  poster(path.join(dir, `${name}.mp4`), path.join(dir, `${name}.jpg`));
  const frags = fs.readdirSync(path.join(dir, 'baked')).filter((f) =>
    f.startsWith(path.basename(name)) && f.endsWith('.frag'))
    .map((f) => `baked/${f}`);
  return { html: clipOf(name, words, r.width, r.height), video: true,
    files: [`${name}.mp4`, `${name}.jpg`, ...frags] };
}

/** The embed-target bake: the order's own fragment file written as the
 * files of one target, in handoff/. The page lists them as links. */
export async function bakeEmbed({ props, m, dir, files }) {
  const words = plainOf(m.inner);
  const rel = String(props.fragment).replace(/^\//, '');
  if (!files.includes(rel)) return { faults: [`embed-target: "fragment" `
    + `must be a file of this order; "${props.fragment}" is not one`] };
  if (!words) return { faults: ['embed-target: the fallback needs the '
    + 'client\'s own words'] };
  const e = await load('packages/embed-targets/src/index.ts');
  const scene = e.validateScene({ name: path.basename(rel, path.extname(rel)),
    fs: fs.readFileSync(path.join(dir, rel), 'utf8'),
    fallback: props.fallback, loop: props.loop, speed: 1, still: 0,
    u: {} });
  const out = e.embedTarget(props.target, scene, { scale: props.scale,
    dpi: props.dpi, fps: props.fps, lazyLoad: props.lazyLoad,
    production: props.production });
  const gate = e.sizeGate(props.target, out.files.map((f) => f.code)
    .join('\n'), e.RUNTIME_GZIP_BUDGET);
  if (!gate.ok) return { faults: [`embed-target: the ${props.target} `
    + `files weigh ${gate.gzip} gzip bytes, over ${gate.budget}`] };
  const base = `handoff/embed-${props.target}`;
  fs.mkdirSync(path.join(dir, base), { recursive: true });
  const written = out.files.map((f) => {
    fs.writeFileSync(path.join(dir, base, f.file), f.code);
    return `${base}/${f.file}`;
  });
  const links = written.map((f) => `<li><a href="${esc(f)}" download>${
    esc(path.basename(f))}</a></li>`).join('');
  return { html: `<p>${esc(words)}</p><ul>${links}</ul>`, files: written };
}
