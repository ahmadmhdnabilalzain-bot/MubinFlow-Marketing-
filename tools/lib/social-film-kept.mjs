// What a video's makes kept (the cast, the calls and the paid answers), read
// before a change or a repair buys anything for it.
import fs from 'node:fs';
import path from 'node:path';
import { keptBytes } from './needed-file.mjs';

const listed = (dir, keep) => {
  try {
    return fs.readdirSync(dir).filter(keep).map((n) => path.join(dir, n));
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
};

/** The film of piece `id` as it stands held, with why, or null where all
 * that was kept of it reads. `dir`: the order's pieces folder. */
export function unreadKeptFilm(dir, id) {
  try {
    for (const file of [...listed(dir, (n) => n.startsWith(`${id}-`)
      && n.endsWith('.json')), ...listed(path.join(dir, 'paid'),
      (n) => /\.(json|bin)$/.test(n))]) keptBytes(file, 'kept film file');
    return null;
  } catch (e) {
    return { unprepared: true, error: `${e.message}: put it back or mend `
      + 'it; nothing is bought until then' };
  }
}
