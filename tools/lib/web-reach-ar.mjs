// The build checks behind ar-viewer (LEDGER 4vy). The viewer library
// is inside the page's one script, so the page needs no vendor file;
// what an order must hold is a plain glTF model and a poster. A model
// that needs a mesh or texture decoder is refused here, in words,
// because the page's policy lets no decoder run for this block, and a
// mount that speaks of AR is refused because the words must appear
// only where the device has AR (the block says them itself).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { plainOf } from './web-mounts.mjs';
import { MODEL_MAX } from './web-media-files.mjs';

const root = path.resolve(import.meta.dirname, '..', '..');
const NEEDS_DECODER = ['EXT_meshopt_compression',
  'KHR_draco_mesh_compression', 'KHR_texture_basisu'];

function extensionsOf(file) {
  const buf = fs.readFileSync(file);
  try {
    const json = buf.readUInt32LE(0) === 0x46546c67
      ? JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString())
      : JSON.parse(buf.toString());
    return [...(json.extensionsUsed ?? []), ...(json.extensionsRequired
      ?? [])].map(String);
  } catch { return null; }
}

/** Faults for one ar-viewer mount (its files are already placed). */
export async function arBuild(props, inner, ctx) {
  const faults = [];
  const claims = await import(pathToFileURL(path.join(root,
    'packages/site-runtime/src/web-b/ar/claims.ts')).href);
  if (claims.claimsAr(plainOf(inner))) faults.push('ar-viewer: the '
    + 'mount\'s own words must not speak of AR; the block shows its '
    + 'button words only where the device has an AR path');
  if (!String(props.alt ?? '').trim()) faults.push('ar-viewer: "alt" '
    + 'must say in words what the model shows');
  const at = path.join(ctx.dir ?? '.', String(props.src ?? ''));
  if (!fs.existsSync(at)) return { faults: [...faults, 'ar-viewer: the '
    + `model file "${props.src}" is not in the build folder`], extra: {} };
  if (fs.statSync(at).size > MODEL_MAX) faults.push('ar-viewer: the '
    + `model is over ${MODEL_MAX} bytes, the most a page loads`);
  const ext = extensionsOf(at);
  if (ext === null) faults.push('ar-viewer: the model is not a readable '
    + 'glTF file');
  const bad = [...new Set(ext ?? [])].filter((e) => NEEDS_DECODER
    .includes(e));
  if (bad.length) faults.push(`ar-viewer: the model needs a decoder `
    + `(${bad.join(', ')}); give AR a plain glTF, made without mesh or `
    + 'texture compression');
  return { faults, extra: {} };
}
