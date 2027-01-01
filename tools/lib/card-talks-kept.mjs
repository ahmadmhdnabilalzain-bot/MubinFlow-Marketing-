// The card step files its record only as it ends. Its talks are written
// beside the record at every save, so a run that dies has them on file:
// their calls, and any work made and not yet read.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { docsDir } from './card-record.mjs';
import { keptJson } from './needed-file.mjs';

/** For the order on `file`, with the talks its filed record holds. */
export function cardTalksKept(file, recorded = []) {
  const at = path.join(docsDir(file), 'cards-talks.json');
  const read = () => keptJson(at, 'kept card talks',
    { dir: path.dirname(file) }) ?? [];
  return {
    /** The talks to take up: the newer ones of a dead run first. */
    filed: [...read(), ...recorded],
    save(talks) {
      const ids = new Set(talks.map((t) => t.id));
      fs.mkdirSync(path.dirname(at), { recursive: true });
      writeAtomic(at, JSON.stringify([...talks,
        ...read().filter((t) => !ids.has(t.id))]));
    },
    /** The record is filed and holds them. */
    done: () => fs.rmSync(at, { force: true }),
  };
}
