// Build-time checks of the keys-scroll and loader-intro mounts: each
// refusal is a sentence the model can act on. keys-scroll: every
// track's target is an element of the mount, and the package's own
// rules (two tracks, three stops, rising, known anchors) hold.
// loader-intro: the order's own files are the manifest, with sizes.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { reachBFaults } from './web-reach-b.mjs';

const root = path.resolve(import.meta.dirname, '..', '..');
const FILE = /\.(glb|gltf|mp4|webm|png|jpe?g|webp|avif)$/i;
export const MANIFEST_MAX = 8;

const has = (inner, sel) => {
  const s = String(sel).trim();
  const id = /^#([\w-]+)$/.exec(s), cl = /^\.([\w-]+)$/.exec(s);
  const tag = /^([a-z][a-z0-9]*)$/i.exec(s);
  const re = id ? new RegExp(`\\sid\\s*=\\s*["']?${id[1]}["'\\s>]`, 'i')
    : cl ? new RegExp(`\\sclass\\s*=\\s*["'][^"']*\\b${cl[1]}\\b`, 'i')
      : tag ? new RegExp(`<${tag[1]}\\b`, 'i') : null;
  return re ? re.test(inner) : null;
};

async function keysFaults(d, props, inner) {
  const spec = await import(pathToFileURL(path.join(root,
    'packages/site-runtime/src/web-b/keys/spec.ts')).href);
  const r = spec.resolveKeys({ tracks: props.tracks ?? [],
    anchors: props.anchors ?? {} });
  if (!r.ok) return [`${d.id}: ${r.reason}`];
  const out = [];
  for (const [i, t] of props.tracks.entries()) {
    const ok = has(inner, t.target);
    if (ok === null) out.push(`${d.id}: track ${i} target "${t.target}" `
      + 'must be #id, .class or a tag name of an element in the mount');
    else if (!ok) out.push(`${d.id}: track ${i} target "${t.target}" is `
      + 'not an element of the mount');
  }
  return out;
}

/** The order's files with their sizes, largest first. */
export function manifestOf(files, dir) {
  return files.filter((f) => FILE.test(f)).map((f) => {
    const at = path.join(dir ?? '.', f);
    return { url: f, bytes: fs.existsSync(at) ? fs.statSync(at).size : 0 };
  }).filter((i) => i.bytes > 0).sort((a, b) => b.bytes - a.bytes)
    .slice(0, MANIFEST_MAX);
}

/** { faults, extra } for these two blocks; null for any other. */
export async function webBFaults(d, props, inner, ctx) {
  const built = await reachBFaults(d, props, inner, ctx);
  if (built) return built;
  if (d.id === 'keys-scroll') {
    return { faults: await keysFaults(d, props, inner), extra: {} };
  }
  if (d.id !== 'loader-intro') return null;
  const manifest = manifestOf(ctx.files ?? [], ctx.dir);
  return manifest.length ? { faults: [], extra: { manifest } }
    : { faults: [`${d.id}: the order holds no picture, model or film `
      + 'file for the strip to count'], extra: {} };
}
