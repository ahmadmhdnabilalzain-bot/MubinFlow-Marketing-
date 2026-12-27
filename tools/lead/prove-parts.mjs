// What proves a hash (tools/lead/prove.mjs): each part with its command,
// folder and time limit. Read from the tree under proof, so a file that is
// not there makes its part NOT RUN, never a pass.
import fs from 'node:fs';
import path from 'node:path';

const MIN = 60;
const part = (name, cmd, limit, more = {}) =>
  ({ name, cmd, limit: limit * MIN, cwd: '.', ...more });

const NODE = ['node', 'tools/tmp.mjs', '--tsx', 'node', '--test'];

/** The walks that are named in the table, out of the legs. */
export const NAMED = {
  'told-walk': /(^|\/)talk-told-walk\./,
  'late-yes': /late-yes[^/]*\.test\.mjs$/,
  'release-walks': /release[^/]*\.test\.mjs$/,
  'judge-walk': /(^|\/)judge-walk\./,
  'lift-released-roads': /(^|\/)lift-released-roads/,
};
const KILL = /(^|[/-])kill(ed)?[-.]/;
const SIX = /(^|\/)six-orders/;

const legs = (files, n) => Array.from({ length: n }, (_, i) =>
  files.filter((_f, at) => at % n === i));

/** The tools tests as parts: the named walks, the paid kill walks one
 * file at a time, then the rest dealt into legs. */
export function toolParts(files, { sixOrders }) {
  const taken = new Set();
  const take = (test) => files.filter((f) => !taken.has(f) && test.test(f)
    && (taken.add(f), true));
  const six = sixOrders ? [] : take(SIX);
  const kills = take(KILL);
  const named = Object.entries(NAMED).map(([name, re]) => {
    const own = take(re);
    return own.length ? part(name, [...NODE, ...own], 30)
      : part(name, null, 1, { why: 'no test file in this tree' });
  });
  const rest = files.filter((f) => !taken.has(f));
  return [...named,
    ...legs(kills, 4).map((own, i) => part(`kill-walks-${i + 1}`,
      [...NODE, '--test-concurrency=1', ...own], 40)),
    ...legs(rest, 8).map((own, i) => part(`tools-${i + 1}`,
      [...NODE, ...own], 40)),
    ...(six.length ? [part('six-orders', null, 1,
      { why: 'needs 7eaf52c2, which this hash does not hold' })] : [])];
}

const vitest = (name, cwd, limit, args = []) =>
  part(name, ['npx', 'vitest', 'run', ...args], limit, { cwd });

export const SUITES = [
  vitest('marketing', 'packages/marketing', 40),
  vitest('engine', 'packages/engine', 30),
  vitest('worker', 'packages/worker-service', 30),
  vitest('host', 'packages/host-prod', 30),
  vitest('runner', 'packages/runner', 20),
  vitest('pilot', 'packages/pilot', 20),
  vitest('web', 'apps/web', 60, ['--exclude', 'tests/e2e/**']),
  vitest('journeys', 'apps/web', 40, ['tests/e2e/journeys']),
  vitest('web-e2e', 'apps/web', 60,
    ['tests/e2e', '--exclude', 'tests/e2e/journeys/**']),
];

// the tree scans of `npm run check`, one part each
const SCANS = ['assets', 'intake:check', 'lines', 'names', 'ui-bans',
  'gen:text:chk', 'defined', 'arabic', 'weak', 'org', 'ext', 'seo',
  'spend', 'cache:static', 'visual', 'gate', 'gaps', 'guides', 'pool',
  'pool:ing', 'validate', 'gen:check', 'skips', 'noes'];

export function partsOf(tree, { sixOrders = false } = {}) {
  const tools = fs.readdirSync(path.join(tree, 'tools'))
    .filter((f) => f.endsWith('.test.mjs')).sort()
    .map((f) => `tools/${f}`);
  return [
    part('typecheck', ['pnpm', '-r', '--no-bail', 'typecheck'], 60),
    part('web-build', ['npx', 'next', 'build'], 20, { cwd: 'apps/web' }),
    ...SCANS.map((s) => part(`scan-${s}`, ['npm', 'run', s], 15)),
    part('scan-large-files', ['node', 'tools/check-large-files.mjs'], 10),
    ...SUITES, ...toolParts(tools, { sixOrders }),
  ];
}
