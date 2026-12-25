// The questions of the meaning proof: our agents' words, where the
// pool's answer uses other words (evals/retrieval/meaning.json). Each
// names its answer by file and words, resolved to section ids here.
import fs from 'node:fs';

export const MEANING = 'evals/retrieval/meaning.json';

/** The questions with `expect` (section ids), as the scorer reads
 * them; throws when a question's answer is no longer in the pool. */
export function meaningSet(docs, file = MEANING) {
  return JSON.parse(fs.readFileSync(file, 'utf8')).map((q) => {
    const expect = q.want.flatMap((w) => docs.filter((d) => d.path
      .endsWith(w.file) && new RegExp(w.has, 'i').test(d.text))
      .map((d) => d.id));
    if (!expect.length) throw new Error(`${q.id}: no section answers it`);
    return { ...q, expect, filters: {} };
  });
}
