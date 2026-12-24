// What a test take was made from: the script, the cast sheets, the places
// and the client's product. A take counts only while they are the same.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const rows = (x) => (Array.isArray(x) ? x : []);

export function tieOf({ film, list, dir }) {
  const h = createHash('sha256').update(JSON.stringify(rows(film.shots)
    .map((s) => [s.scene, s.line ?? null])));
  for (const f of [...rows(list?.cast).map((c) => c?.sheet),
    ...rows(list?.places).map((p) => p?.picture),
    ...rows(list?.props).filter((p) => p?.client)
      .flatMap((p) => rows(p.pictures))]) {
    const at = typeof f === 'string' && path.join(dir, path.basename(f));
    if (at && fs.existsSync(at)) h.update(fs.readFileSync(at));
  }
  return h.digest('hex').slice(0, 16);
}

/** The takes that still say something about the film as it is now. */
export const currentTakes = (takes, tie) => rows(takes)
  .filter((t) => !t.tied || t.tied === tie);
