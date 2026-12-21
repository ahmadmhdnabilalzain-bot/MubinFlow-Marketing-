// Block mounts in a page (R2): finding them, and checking each one
// against the catalogue (org/web-blocks.json). The model places
// `<div data-mf-block="id" data-mf-props='{...}'>fallback</div>`;
// nothing here runs script. Every refusal is a sentence.
import fs from 'node:fs';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { decodeEntities } from './html-entities.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const UNESC = { quot: '"', amp: '&', lt: '<', gt: '>', '#39': '\'' };
const unesc = (s) => s.replace(/&(quot|amp|lt|gt|#39);/g, (_, k) => UNESC[k]);

/** The catalogue by id. */
export const catalogue = (file) => new Map(JSON.parse(fs.readFileSync(
  file ?? path.join(root, 'org/web-blocks.json'), 'utf8')).blocks
  .map((b) => [b.id, b]));

let schema;
/** The catalogue's own checks (packages/site-runtime/src/web-blocks.ts). */
export async function schemaTools() {
  if (!schema) {
    register();
    schema = await import(path.join(root,
      'packages/site-runtime/src/web-blocks.ts'));
  }
  return schema;
}

const attr = (tag, name) => {
  const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i')
    .exec(tag);
  return m ? unesc(m[2] ?? m[3]) : null;
};

/** The end of the element `tag` opened at `from`: index after its
 * closing tag (a nested element of the same name is counted). */
function closeOf(html, from, tag) {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
  re.lastIndex = from;
  let depth = 0;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return { end: re.lastIndex, close: m.index };
  }
  return null;
}

/** Every mount in the page, in document order: { id, tag, propsText,
 * open, inner, start, end }. A mount is any element that carries
 * data-mf-block, and may hold another mount. One that never closes is
 * reported as `broken`. */
export function parseMounts(html) {
  const out = [];
  const re = /<([a-z][a-z0-9]*)\b[^>]*\sdata-mf-block\s*=[^>]*>/gi;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const tag = m[1].toLowerCase();
    const c = closeOf(html, m.index, tag);
    const id = attr(m[0], 'data-mf-block');
    if (!c) { out.push({ id, broken: true }); continue; }
    out.push({ id, tag, propsText: attr(m[0], 'data-mf-props'), open: m[0],
      inner: html.slice(m.index + m[0].length, c.close), start: m.index,
      end: c.end });
  }
  return out;
}

/** The text of a mount's fallback with tags removed. */
export const plainOf = (inner) => decodeEntities(inner
  .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
  .replace(/<img\b[^>]*\balt="([^"]+)"[^>]*>/gi, ' $1 ')
  .replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

const PLACE = /^\/(models|media)\//;
const KIND = [[/\.(glb|gltf)$/i, 'model'], [/\.(mp4|webm|mov)$/i, 'video'],
  [/\.(png|jpe?g|webp|avif|svg)$/i, 'picture']];
const kindOf = (f) => KIND.find(([re]) => re.test(f))?.[1] ?? null;
const URLISH = (k, d) => /(url|poster|video|webm|mov|bed)$/i.test(k)
  || (typeof d === 'string' && PLACE.test(d));

/** Puts the order's own files where a placeholder path stands. `files`
 * are paths in the build folder. Returns { props, faults }. */
export function placeFiles(d, props, files) {
  const out = { ...props };
  const faults = [];
  for (const [k, sch] of Object.entries(d.props.properties ?? {})) {
    // the audio build checks its own "bed" (empty, "pad" or a sound file)
    if (d.id === 'audio-bed' && k === 'bed') continue;
    if (!URLISH(k, sch.default) || out[k] === '' || out[k] === undefined
      && sch.default === '') continue;
    const v = out[k] ?? sch.default;
    if (typeof v !== 'string') continue;
    if (files.includes(v.replace(/^\//, ''))) { out[k] = v; continue; }
    const want = /glb|model/i.test(k) ? 'model' : /poster/i.test(k)
      ? 'picture' : /video|webm|mp4|mov/i.test(k) ? 'video' : kindOf(v);
    const pick = PLACE.test(v) || v === sch.default
      ? files.find((f) => kindOf(f) === want) : null;
    if (pick) out[k] = `${pick}`;
    else faults.push(`${d.id}: "${k}" must be a file of this order `
      + `(${want ?? 'file'}); "${v}" is not one`);
  }
  return { props: out, faults };
}
