// The AR viewer in the page takes plain geometry only (the page's policy
// lets no decoder run for it), so a Meshopt or Draco model of an order is
// unpacked here, at build time, before it ships. KTX2 textures stay
// refused: nothing here turns them back into pictures.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..', '..');
export const UNPACKABLE = ['EXT_meshopt_compression',
  'KHR_draco_mesh_compression'];

/** Rewrites the .glb at `file` with plain geometry. Answers false when it
 * cannot be read or decoded; the file is then left as it was. */
export async function unpack(file) {
  try {
    const { makeIO } = await import(pathToFileURL(path.join(root,
      'packages/asset-pipe/src/optimise.ts')).href);
    const io = await makeIO();
    const doc = await io.readBinary(fs.readFileSync(file));
    for (const e of doc.getRoot().listExtensionsUsed()) {
      if (UNPACKABLE.includes(e.extensionName)) e.dispose();
    }
    fs.writeFileSync(file, await io.writeBinary(doc));
    return true;
  } catch { return false; }
}
