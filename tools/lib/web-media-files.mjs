// What the media blocks need from the order's own files, checked at
// build time in words (R2B-media): the model has the named parts, the
// clip, the shards or the screen the block looks for; a film folder
// holds its playlist and poster; a model is small enough to load.
// Blocks with no file prop (post-grade, atmos-hero, portal-scene) are
// given the order's model by name, or refused when there is none.
import fs from 'node:fs';
import path from 'node:path';

/** Bytes a page may load for one model (the runtime's own budget). */
export const MODEL_MAX = 1_500_000;
const GIVEN = new Set(['post-grade', 'atmos-hero', 'portal-scene']);
const MODEL = /\.(glb|gltf)$/i;
const FILM = { 'hls-film': true };

/** The JSON part of a glb (or a .gltf text file), or a sentence. */
export function glbFacts(file) {
  const buf = fs.readFileSync(file);
  let json;
  try {
    json = buf.readUInt32LE(0) === 0x46546c67
      ? JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString())
      : JSON.parse(buf.toString());
  } catch { return { error: 'it is not a readable glTF file' }; }
  // a file that lies about its lists is read as holding none
  const names = (v) => (Array.isArray(v) ? v : []).map((n) => String(
    typeof n?.name === 'string' ? n.name : ''));
  return { bytes: buf.length, nodes: names(json?.nodes),
    meshes: names(json?.meshes), clips: names(json?.animations) };
}

/** A given-model block names its model by data-mf-model (the mark-3d
 * bake writes it); with no name it takes the order's first model. The
 * name must be a model file of the order. */
const modelOf = (id, p, files, named) => GIVEN.has(id)
  ? (named ? (files.includes(named) && MODEL.test(named) ? named : null)
    : files.find((f) => MODEL.test(f))) : p.glbUrl ?? p.url;

function modelFaults(id, p, facts) {
  const named = (re) => facts.nodes.filter((n) => re.test(n));
  if (id === 'explode-product') {
    const pre = (p.prefix || 'part_').toLowerCase();
    const n = facts.nodes.filter((x) => x.toLowerCase().startsWith(pre));
    return n.length < 2 ? [`${id}: the model holds ${n.length} parts named `
      + `"${pre}…"; it needs at least two to slide apart`] : [];
  }
  if (id === 'clip-scrub') {
    if (!facts.clips.length) return [`${id}: the model holds no animation `
      + 'clip to scrub'];
    return p.clip && !facts.clips.includes(p.clip) ? [`${id}: the model `
      + `has no clip "${p.clip}" (it has ${facts.clips.join(', ')})`] : [];
  }
  if (id === 'shatter-shards') {
    const n = named(/^shard_\d+$/);
    return n.length < 2 ? [`${id}: the model holds ${n.length} nodes named `
      + 'shard_N; it must be a fractured model (two or more shards)'] : [];
  }
  if (id === 'screen-device') {
    return [...facts.nodes, ...facts.meshes].includes(p.screen) ? []
      : [`${id}: the model has no mesh named "${p.screen}" for the screen`];
  }
  return [];
}

/** The film's playlist and poster are written as paths in the page
 * (base and name joined), so the site layer, which renames pictures
 * and rewrites their paths, finds this one too. */
function filmChecks(id, p, files) {
  const base = String(p.base).replace(/^\//, '').replace(/\/?$/, '/');
  const at = (k) => `${base}${String(p[k]).replace(/^\//, '')}`;
  const faults = ['master', 'poster'].filter((k) => !files.includes(at(k)))
    .map((k) => `${id}: "${k}" ("${p[k]}") is not a file in the order's `
      + `folder "${base}"`);
  return { faults, extra: { base, master: at('master'),
    poster: at('poster') } };
}

/** A frame set's folder must be the order's own: its counts and still. */
function frameChecks(id, p, files) {
  const base = String(p.folder).replace(/^\//, '').replace(/\/?$/, '/');
  const faults = ['set.json', 'still/desk-0.webp']
    .filter((f) => !files.includes(`${base}${f}`))
    .map((f) => `${id}: "${f}" is not a file in the order's folder `
      + `"${base}"`);
  return { faults, extra: { folder: base } };
}

/** Each file a film block names must be the order's own. */
function ownFiles(id, p, files) {
  const faults = ['desk', 'phone', 'still'].filter((k) => !files.includes(
    String(p[k]).replace(/^\//, ''))).map((k) => `${id}: "${k}" ("${p[k]}")`
    + ' is not a file of this order');
  return { faults, extra: {} };
}

/** { faults, extra }: `extra` is merged into the props the page gets. */
export function mediaChecks(d, props, ctx) {
  const id = d.id, files = ctx.files ?? [], extra = {};
  if (FILM[id]) return filmChecks(id, props, files);
  if (id === 'scroll-film') return frameChecks(id, props, files);
  if (id === 'site-film') return ownFiles(id, props, files);
  if (!d.needs?.includes('model')) return { faults: [], extra };
  const url = modelOf(id, props, files, ctx.model);
  if (GIVEN.has(id)) {
    if (ctx.model && !url) return { faults: [`${id}: the model "${
      ctx.model}" is not a model file of this order`], extra };
    if (!url) return { faults: [`${id}: it needs the order's model file `
      + 'and the order holds none'], extra };
    extra._files = { model: url };
  }
  const file = path.join(ctx.dir ?? '.', String(url).replace(/^\//, ''));
  if (!fs.existsSync(file)) return { faults: [], extra };
  const bytes = fs.statSync(file).size;
  if (bytes > MODEL_MAX) return { faults: [`${id}: "${url}" is ${bytes} `
    + `bytes; a page loads a model of at most ${MODEL_MAX}`], extra };
  const f = glbFacts(file);
  if (f.error) return { faults: [`${id}: "${url}": ${f.error}`], extra };
  return { faults: modelFaults(id, props, f), extra };
}
