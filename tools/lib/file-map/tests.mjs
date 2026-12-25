// Tests are no starting point. One stays while all the code it leans on,
// through its helpers too, is used; what only it reads stays with it.
import { isTest } from './edges.mjs';

const SUITE = /\.(test|spec)\.\w+$|(^|\/)test_[^/]*\.py$/;
/** A test's own helper that does not live in a tests folder. */
const HELPER =
  /(^|[/-])(fixtures?|testkit|test-kit|fakes?)\.\w+$|(^|\/)fixtures\//;

export function tests(repo, edges, files) {
  const code = new Set(files.keys());
  const ours = (p) => isTest(p) || HELPER.test(p);
  const sound = (file, seen = new Set()) => {
    if (seen.has(file)) return true;
    seen.add(file);
    const found = edges(file);
    const leans = [...found.out.filter((e) => e.code),
      ...found.passes ?? []];
    return leans.every((e) => code.has(e.to)
      || (ours(e.to) && sound(e.to, seen)));
  };
  // x.test.mjs is the suite of x.mjs, and goes when that goes
  const orphan = (p) => {
    const own = p.replace(/\.(test|spec)(?=\.\w+$)/, '');
    return own !== p && repo.files.has(own) && !code.has(own);
  };
  const queue = repo.paths.filter((p) => SUITE.test(p)
    && !orphan(p) && sound(p));
  const keep = (to, via) => files.set(to, { tier: 'test', via });
  for (let i = 0; i < queue.length; i += 1) {
    const file = queue[i];
    if (!files.has(file)) keep(file, 'its own test run');
    for (const e of [...edges(file).out, ...edges(file).passes ?? []]) {
      if (files.has(e.to) || e.to.startsWith('script:')) continue;
      // a suite stands on its own imports, never on being named
      if (SUITE.test(e.to) || (e.strength > 0 && !isTest(e.to))) continue;
      // unused code that is no helper is not saved by a test
      if ((e.code || !e.strength) && /\.(ts|tsx|mjs|js)$/.test(e.to)
        && !ours(e.to)) continue;
      if (ours(e.to) && !sound(e.to)) continue;
      keep(e.to, file);
      if (ours(e.to)) queue.push(e.to);
    }
  }
}
