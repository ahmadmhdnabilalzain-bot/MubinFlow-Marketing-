// The release gate of the six practical tests (LEDGER 4x): a media
// release stands only when each test has a dated run file. Gate only:
// the content of a run is the reviewer's (4le).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const PRACTICAL_DIR = 'lab/practical-tests';

/** The manifest of the six tests. */
export function loadManifest(dir = PRACTICAL_DIR) {
  return JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
}

function validDate(s) {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

/** Problems: one for each test without a dated, non-empty run file.
 * [] when all six have one. */
export function practicalTestProblems(dir = PRACTICAL_DIR) {
  const { tests } = loadManifest(dir);
  const runs = join(dir, 'runs');
  const files = existsSync(runs) ? readdirSync(runs) : [];
  return tests.flatMap((t) => {
    const re = new RegExp(`^${t.id}-(\\d{4}-\\d{2}-\\d{2})\\.md$`);
    const ok = files.some((f) => {
      const m = re.exec(f);
      return m && validDate(m[1]) &&
        readFileSync(join(runs, f), 'utf8').trim() !== '';
    });
    return ok ? [] : [`practical test ${t.id} (${t.name}): no dated ` +
      'run file; the release is refused'];
  });
}

/** Throws when the release is not allowed. */
export function assertPracticalTests(dir = PRACTICAL_DIR) {
  const p = practicalTestProblems(dir);
  if (p.length) throw new Error(p.join('\n'));
}
