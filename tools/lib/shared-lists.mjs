// The lists every order reads, in the repository's own jobs folder. git
// ignores them, so a test run is held to them by name: a test writes only
// to its own temporary folder.
import fs from 'node:fs';
import path from 'node:path';

const SHARED = ['jobs/held.json', 'jobs/team-talks'];

/** Each shared list under `root` that is there, with a mark of what it
 * holds now. */
export function sharedMarks(root) {
  return new Map(SHARED.filter((n) => fs.existsSync(path.join(root, n)))
    .map((n) => {
      const f = path.join(root, n);
      return [n, fs.statSync(f).isDirectory()
        ? fs.readdirSync(f).sort().join()
        : fs.readFileSync(f, 'utf8')];
    }));
}
