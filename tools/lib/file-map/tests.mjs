// Tests are no starting point. One stays while all the code it imports
// is used; what only it reads stays with it, marked "test".
import { isTest } from './edges.mjs';

const TEST = 3;
const SUITE = /\.(test|spec)\.\w+$|(^|\/)test_[^/]*\.py$/;

export function tests(repo, edges, files) {
  const code = new Set([...files.keys()]);
  const queue = repo.paths.filter((p) => SUITE.test(p)).filter((p) =>
    edges(p).out.every((e) => !e.code || isTest(e.to) || code.has(e.to))
    && (edges(p).passes ?? []).every((e) => code.has(e.to)));
  for (let i = 0; i < queue.length; i += 1) {
    const file = queue[i];
    if (!files.has(file)) {
      files.set(file, { level: TEST, parts: new Map([['test', TEST]]) });
    }
    for (const e of edges(file).out) {
      if (files.has(e.to) || e.to.startsWith('script:')) continue;
      if (e.strength > 0 && !isTest(e.to)) continue;
      // a helper that imports unused code goes with its test
      if (e.code && !isTest(e.to)) continue;
      files.set(e.to, { level: TEST, parts: new Map([['test', TEST]]) });
      if (isTest(e.to)) queue.push(e.to);
    }
  }
}
