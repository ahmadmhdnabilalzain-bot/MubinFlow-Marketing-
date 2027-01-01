// A piece mended for its reader is kept beside the order until the reader
// has taken it: a later run starts from it, never from the old words. It
// is filed against the piece handed in, so a changed one never meets it.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { writeAtomic } from './atomic-write.mjs';

const print = (handed) => createHash('sha256')
  .update(JSON.stringify(handed)).digest('hex').slice(0, 16);

/** The unread mend of the piece `handed` in, filed beside `sidecar`. */
export function unreadMend(sidecar, handed) {
  const file = sidecar.replace(/\.json$/, '.unread.json');
  const from = print(handed);
  return {
    held() {
      if (!fs.existsSync(file)) return undefined;
      const got = JSON.parse(fs.readFileSync(file, 'utf8'));
      return got.from === from ? got : undefined;
    },
    keep: (state) => writeAtomic(file, JSON.stringify({ from, ...state })),
    drop: () => fs.rmSync(file, { force: true }),
  };
}
