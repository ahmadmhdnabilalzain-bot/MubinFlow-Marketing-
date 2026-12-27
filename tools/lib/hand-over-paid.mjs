// An answer a hand-over paid for, kept beside the order the moment it
// arrives, by a print of the whole request: a run whose save is refused
// (the order moved) reads it back, and nothing is bought twice. Gone once
// the run has saved. A silent or broken answer is never kept.
import { keptPaid, paidPrint } from './needed-file.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { objectOf, saidWords } from './strict-answer.mjs';

const fileOf = (dir, asked) => path.join(dir, 'paid-answers', `${
  createHash('sha256').update(JSON.stringify(asked)).digest('hex')}.txt`);

/** The answer to `asked`: the one kept, else `call()`'s. */
export async function paid(c, asked, call) {
  const file = fileOf(c.dir, asked);
  // its print is filed beside it, so a cut answer is never replayed
  const had = keptPaid(file, 'kept answer', { dir: c.dir }, (bytes) => {
    const sha = keptPaid(`${file}.sha`, 'kept answer print', { dir: c.dir });
    if (sha && paidPrint(bytes) !== sha.toString('utf8')) {
      throw new Error('it is not whole');
    }
    return bytes.toString('utf8');
  });
  if (had !== null) {
    c.used.add(file);
    return had;
  }
  const got = await call();
  if (objectOf(got).value || saidWords(got)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeAtomic(`${file}.sha`, paidPrint(Buffer.from(got)));
    writeAtomic(file, got);
    c.used.add(file);
  }
  return got;
}

/** The run saved what it was told: nothing is read back any more. */
export const spentOf = (c) => c.used.forEach((f) => {
  fs.rmSync(f, { force: true });
  fs.rmSync(`${f}.sha`, { force: true });
});
