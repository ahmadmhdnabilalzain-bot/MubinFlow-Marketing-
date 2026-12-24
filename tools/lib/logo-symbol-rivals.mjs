// The client's named rivals' logos, from the pictures in the client's
// profile, for the look-alike check of a symbol. The profile has no
// field for "this is a rival's logo": a picture file whose name says
// rival or competitor is one. A file that cannot be read stops the
// order rather than going unchecked.
import fs from 'node:fs';
import { readDossier } from './client-dossier.mjs';

const VEC = await import(new URL(
  '../../packages/vectorise/src/index.ts', import.meta.url).href);
const NAMED = /rival|competitor/i;
const PICTURE = /\.(png|jpe?g|webp)$/i;

export async function rivalPictures(dossier, read = fs.readFileSync) {
  const docs = dossier.documents.filter((d) => d.kind === 'file'
    && !d.removedAt && NAMED.test(d.name) && PICTURE.test(d.name));
  return Promise.all(docs.map(async (d) => ({ id: `rival ${d.name}`,
    shapes: await VEC.pictureShapes(read(d.ref)) })));
}

/** `symbols` with the rivals of this client's profile added. */
export async function withRivals(symbols, profile) {
  if (!symbols || !profile) return symbols;
  const found = await rivalPictures(await readDossier(profile.records,
    profile.client));
  return { ...symbols, rivals: [...symbols.rivals ?? [], ...found] };
}
