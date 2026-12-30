// What a video's makes kept (the cast, the calls and the paid answers), read
// before a change or a repair buys anything for it.
import fs from 'node:fs';
import path from 'node:path';
import { openRows } from './held-rows.mjs';
import { holdIn, keptJson, keptPaid, paidFile } from './needed-file.mjs';

const listed = (dir, keep) => {
  try {
    return fs.readdirSync(dir).filter(keep).map((n) => path.join(dir, n));
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
};

const WHAT = 'kept film file';
const MEDIA = /\.(json|png|jpg|mp4|mp3|wav)$/;

/** One kept file whole: a .json parses, any other holds something. */
function read(file, at) {
  if (file.endsWith('.json')) keptJson(file, WHAT, at);
  else keptPaid(file, WHAT, at);
}

/** The paid answers piece `id` bought, as its own record lists them. */
function bought(dir, id, at) {
  const paid = path.join(dir, 'paid');
  const was = keptJson(path.join(paid, `bought-${id}.json`), WHAT, at) ?? {};
  for (const key of new Set(Object.values(was).flatMap((s) => s.keys))) {
    const stem = path.join(paid, key);
    const record = keptJson(`${stem}.json`, WHAT, at);
    if (record?.bytes) paidFile(`${stem}.bin`, record.sha, at);
  }
}

/** Every kept file a change, a repair or a make of video `id` reads, read
 * before its first buy. The film as it stands held, with why, or null
 * where all of it reads. `dir`: the order's pieces folder. */
export function unreadKeptFilm(dir, id) {
  try {
    const at = { dir };
    for (const file of listed(dir, (n) => (n.startsWith(`${id}-`)
      || n.startsWith(`${id}.`)) && MEDIA.test(n))) read(file, at);
    bought(dir, id, at);
    return null;
  } catch (e) {
    if (!e.unreadable) throw e;
    // gone, the release of the row buys it once; else it is to be mended
    return { unprepared: true, ...(e.gone && { gone: e.gone }),
      error: e.gone ? `${e.message}: releasing this row buys it once more`
        : `${e.message}: put it back or mend it; nothing is bought until `
          + 'then' };
  }
}

/** unreadKeptFilm() as the order's seams hold it: one row in the pieces
 * folder, carried to the host with the film, gone once all of it reads. */
export function heldKeptFilm(dir, job, id) {
  const { gone, ...lost } = unreadKeptFilm(dir, id) ?? {};
  const matter = `social-kept:${id}`;
  holdIn(dir, job, lost.error ? [lost.error] : [], matter,
    gone && { gone });
  if (!lost.error) return null;
  const rows = openRows(path.join(dir, 'order.json'), job)
    .filter((r) => r.matter === matter)
    .map(({ order, why, at, clock, to }) => ({ order, matter, why, at, to,
      ...(clock && { clock }) }));
  return { ...lost, rows };
}
