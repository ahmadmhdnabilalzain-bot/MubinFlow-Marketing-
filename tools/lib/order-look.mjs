// What the matrix seats see of an order's piece (fix-seat-sees): the
// filed record of the artefact names its files; a page is shot at 390
// and 1440 px, a kit is shown as its pictures, a picture as itself.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { logoLook, pageShots, pictureFile } from './seat-eyes.mjs';

const IMAGE = /\.(png|jpe?g|webp)$/i;

/** The pictures of `artifact` from the order's filed records. */
export async function orderLook(order, artifact, kitDirOf) {
  const rec = [...(order.records ?? [])].reverse().find((r) =>
    r.artifact === artifact && r.files?.length);
  if (!rec) throw new Error(`${artifact}: the order files nothing to see`);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seat-look-'));
  const out = [];
  for (const f of rec.files.filter((x) => fs.existsSync(x))) {
    if (/\.html?$/i.test(f)) out.push(...await pageShots(f, dir));
    else if (IMAGE.test(f)) out.push(pictureFile(f));
  }
  const kit = kitDirOf?.(order);
  if (kit && fs.existsSync(kit)) out.push(...await logoLook(kit));
  return out;
}
