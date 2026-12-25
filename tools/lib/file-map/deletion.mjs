// The deletion test of the file map: which suites read files, how each
// is run, and what fails only on the copy with the list deleted.
const SUITE = /\.(test|spec)\.(mjs|ts|tsx|js)$/;
const READS =
  /\b(readFile|readdir|existsSync|statSync|globSync|execFile|spawn)/;

/** Does the suite, or anything it imports, look at the disk? */
const reads = (map, start) => {
  const seen = new Set([start]);
  for (const f of seen) {
    if (READS.test(map.repo.read(f))) return true;
    for (const e of map.edges(f).out) {
      if (e.code && map.files.has(e.to)) seen.add(e.to);
    }
  }
  return false;
};

export const readersOf = (map) => [...map.files.keys()]
  .filter((f) => SUITE.test(f) && !map.deletable.has(f) && reads(map, f))
  .sort();

/** One command for the tool suites and one for each package. */
export function commandsFor(suites) {
  const places = new Map();
  for (const f of suites) {
    const at = f.match(/^(packages|apps)\/[^/]+/)?.[0] ?? '.';
    if (!places.has(at)) places.set(at, []);
    places.get(at).push(at === '.' ? f : f.slice(at.length + 1));
  }
  return [...places].sort().map(([at, list]) => (at === '.'
    ? ['node', 'tools/tmp.mjs', '--tsx', 'node', '--test',
      '--test-reporter=tap', ...list]
    : ['pnpm', '--dir', at, 'exec', 'vitest', 'run',
      '--reporter=tap-flat', ...list]));
}

/** The names that failed in TAP text. */
export const notOk = (tap) => new Set(
  [...tap.matchAll(/^\s*not ok \d+ - (.*)$/gm)]
    .map((m) => m[1].replace(/ # .*$/, '')));

export const onlyOnCut = (full, cut) =>
  [...cut].filter((n) => !full.has(n)).sort();
