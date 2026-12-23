// The build checks behind ar-viewer (LEDGER 4vy). The viewer library
// is inside the page's one script, so the page needs no vendor file;
// what an order must hold is a glTF model and a poster. A Meshopt or
// Draco model is unpacked into a plain one; a model that needs a texture
// decoder is refused here, in words, because the page's policy lets no
// decoder run for this block, and a mount that speaks of AR is refused
// because the words must appear only where the device has AR (the block
// says them itself).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { plainOf } from './web-mounts.mjs';
import { MODEL_MAX } from './web-media-files.mjs';
import { unpack, UNPACKABLE } from './web-reach-unpack.mjs';

const root = path.resolve(import.meta.dirname, '..', '..');
const NEEDS_DECODER = [...UNPACKABLE, 'KHR_texture_basisu'];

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

// The model itself: unpacked where it can be, then readable and in size.
async function modelFaults(at) {
  const read = extensionsOf(at);
  if (read === null) return ['ar-viewer: the model is not a readable '
    + 'glTF file'];
  const bad = [...new Set(read)].filter((e) => NEEDS_DECODER.includes(e));
  const can = bad.every((e) => UNPACKABLE.includes(e));
  if (bad.length && !(can && await unpack(at))) {
    return [`ar-viewer: the model needs a decoder (${bad.join(', ')}); `
      + 'give AR a .glb with plain textures and readable geometry'];
  }
  return fs.statSync(at).size > MODEL_MAX ? ['ar-viewer: the model is '
    + `over ${MODEL_MAX} bytes, the most a page loads`] : [];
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
  faults.push(...await modelFaults(at));
  return { faults, extra: {} };
}
