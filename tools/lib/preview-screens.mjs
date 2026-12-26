// The supplied screens a concept preview shows (LEDGER 4qe): each is a
// file the client or the owner supplied, found by the screen's id,
// copied into the page's folder by code and never altered. A screen
// the page shows must be one the concept names, and its bytes must be
// the supplied file's bytes.
import { refusedIds, usableUploads } from './client-pictures.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const EXT = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
const IMAGE = /\.(png|jpe?g|webp|gif|avif|svg|bmp|ico)(\?.*)?$/i;
const list = (v) => (Array.isArray(v) ? v : []);
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f))
  .digest('hex');
const stem = (n) => n.replace(/\.[a-z0-9]+$/i, '').toLowerCase();

/** Folders where a screen file may be: the order's `screensDir`, the
 * `uploads` folder beside the signed intake and that intake's own. */
export function screenFolders(order, opts = {}) {
  const intake = order?.intake?.file ? path.dirname(path.resolve(
    order.intake.file)) : null;
  return [opts['screens-dir'], order?.screensDir,
    intake && path.join(intake, 'uploads'), intake]
    .filter(Boolean).map((d) => path.resolve(d));
}

/** The uploads of the order's signed intake, with their `ref`. */
function intakeUploads(order) {
  if (order?.intake?.kind !== 'chat') return [];
  try {
    return usableUploads(JSON.parse(fs.readFileSync(path.resolve(
      order.intake.file), 'utf8')).uploads);
  } catch { return []; }
}

/** The ids of the order's own screen pictures: registered ones and the
 * intake's uploads that are not a brand mark. */
export function screenNames(order) {
  const mark = /wordmark|logo|favicon|app-icon/i;
  return [...list(order?.screenAssets).map((a) => a?.id),
    ...intakeUploads(order).map((u) => String(u.name ?? ''))
      .filter((n) => IMAGE.test(n) && !mark.test(n)).map(stem)]
    .filter(Boolean);
}

/** The screens registered on the order: `screenAssets`, each
 * { id, product, file } (file from the repository root). Throws on an
 * entry that is not whole or has no file: never silently none. */
export function screenAssetsOf(order) {
  return list(order?.screenAssets).map((a) => {
    if (!a?.id || !a.product || !a.file || !IMAGE.test(a.file)
      || !fs.existsSync(a.file)) {
      throw new Error(`screenAssets: ${a?.id ?? '?'} needs id, product `
        + 'and a picture file that exists');
    }
    if (a.crop && sha(a.file).slice(0, 12) !== a.crop.of) {
      throw new Error(`screenAssets: ${a.id} is a new picture: its crop `
        + 'was set on another; look at it and file the crop again');
    }
    return a;
  });
}

/** The file of one screen id, or undefined: a file named by the id (or
 * the id and an extension) in a folder, or an upload's own `ref`. */
export function screenFile(id, order, opts = {}) {
  // an id is a name, never a path: nothing outside the folders
  if (id !== path.basename(id) || id.startsWith('.')) return undefined;
  if (refusedIds(order).includes(stem(id))) return undefined;
  const asset = screenAssetsOf(order).find((a) => a.id === id);
  if (asset) return path.resolve(asset.file);
  const uploads = intakeUploads(order);
  const named = uploads.find((u) => stem(String(u.name)) === id
    .toLowerCase() && u.ref && IMAGE.test(u.ref) && fs.existsSync(u.ref));
  if (named) return path.resolve(named.ref);
  for (const dir of screenFolders(order, opts)) {
    for (const e of ['', ...EXT]) {
      const f = path.join(dir, `${id}${e}`);
      if (IMAGE.test(f) && fs.existsSync(f) && fs.statSync(f).isFile()) {
        return f;
      }
    }
  }
  return undefined;
}

/** The screens of a concept: { id, file, name }, and the ids with no
 * file (a fault found before any paid call). */
export function screensOf(concept, order, opts = {}) {
  const found = [];
  const missing = [];
  for (const id of list(concept.screenIds)) {
    const file = screenFile(id, order, opts);
    if (file) found.push({ id, file, name: path.basename(file) });
    else missing.push(id);
  }
  return { found, missing };
}

/** Copies the concept's screens into `<dir>/screens`, unaltered. */
export function copyScreens(dir, screens) {
  const out = path.join(dir, 'screens');
  fs.mkdirSync(out, { recursive: true });
  for (const s of screens) fs.copyFileSync(s.file, path.join(out, s.name));
}

/** Why the page's pictures are not only the concept's supplied screens
 * in their own bytes. `refs`: the files the page loads; `dir`: its
 * folder; `screens`: the concept's screens. */
export function screenFaults(refs, dir, screens) {
  const out = [];
  const own = new Map(screens.map((s) => [`screens/${s.name}`, s]));
  for (const r of refs) {
    const ref = r.replace(/^\.\//, '').split('?')[0];
    if (own.has(ref)) {
      const f = path.join(dir, ref);
      if (!fs.existsSync(f)) out.push(`the screen ${ref} is not in the `
        + 'page\'s folder');
      else if (sha(f) !== sha(own.get(ref).file)) out.push(`the screen `
        + `${ref} is not the supplied file, byte for byte; screens are `
        + 'shown as supplied, never redrawn or changed');
    } else if (ref.startsWith('screens/')) {
      out.push(`${ref} is not a screen this concept names (it names `
        + `${screens.map((s) => s.name).join(', ') || 'none'})`);
    } else if (IMAGE.test(ref)) {
      out.push(`${ref} is a picture that is not a supplied screen; a `
        + 'stock or generated picture is refused (draw with CSS or '
        + 'inline SVG)');
    }
  }
  return out;
}
