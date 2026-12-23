// What a seat already answered, kept beside the order (never in the
// site folder) under the hash of what it was asked, so a rerun, a crash
// or a held review never pays for the same answer twice (LEDGER 4ua).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from '../atomic-write.mjs';

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')
  .slice(0, 16);

export function workCache(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const file = (unit, asked) => path.join(dir, `${unit}-${sha(asked)}.json`);
  return {
    /** A named report kept beside the answers (not read back). */
    note(name, value) {
      fs.writeFileSync(path.join(dir, `${name}.json`),
        JSON.stringify(value, null, 1));
    },
    read(unit, asked) {
      const f = file(unit, asked);
      return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
    },
    /** An answer that was refused twice is asked afresh next time. */
    drop(unit, asked) {
      fs.rmSync(file(unit, asked), { force: true });
    },
    write(unit, asked, patch) {
      const have = this.read(unit, asked);
      // whole or not at all: a stop part way never leaves a broken entry
      writeAtomic(file(unit, asked), JSON.stringify({ ...have, ...patch },
        null, 1));
    },
  };
}
