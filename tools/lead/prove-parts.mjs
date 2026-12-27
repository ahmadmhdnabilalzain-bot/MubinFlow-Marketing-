// What proves a hash (tools/lead/prove.mjs): the setup and the parts CI
// runs (.github/workflows/check.yml), each with its command and limit.
// Read from the tree under proof.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const MIN = 60;
const part = (name, cmd, limit = 40, more = {}) =>
  ({ name, cmd, limit: limit * MIN, cwd: '.', ...more });
const sh = (name, line, limit, more) =>
  part(name, ['bash', '-c', line], limit, more);
const npm = (name, script, limit) => part(name, ['npm', 'run', script],
  limit);

const NODE = ['node', 'tools/tmp.mjs', '--tsx', 'node', '--test'];

/** Once for the machine: the system and Python tools of the checks. */
export const MACHINE = [
  sh('setup-system', 'command -v hunspell && command -v espeak-ng || { '
    + 'apt-get update; apt-get install -y --no-install-recommends ffmpeg '
    + 'hunspell hunspell-ar espeak-ng poppler-utils; }', 15),
  sh('setup-python', 'python3 -m pip install --break-system-packages '
    + '-r tools/py/requirements.txt', 15),
];

/** Once per work tree (.github/actions/checks-setup). */
export const PER_TREE = [
  part('install', ['pnpm', 'install', '--frozen-lockfile'], 20),
  // the studio's media too: the road's tests need them (test-core's job)
  sh('setup-fonts', 'pnpm --filter @payroll/marketing-studio assets', 30),
  npm('setup-pool', 'pool', 15),
];

/** The browser the tests are pointed at, read in the tree. */
export function browserEnv(tree) {
  const at = execFileSync('node', ['-e', 'console.log(require("playwright")'
    + '.chromium.executablePath())'], { cwd: tree, encoding: 'utf8' })
    .trim();
  return { MARKETING_SITE_CHROMIUM: at, MARKETING_STUDIO_CHROMIUM: at };
}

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
  const named = Object.entries(NAMED).flatMap(([name, re]) => {
    const own = take(re);
    return own.length ? [part(name, [...NODE, ...own], 60)] : [];
  });
  const rest = files.filter((f) => !taken.has(f));
  return [...named,
    ...legs(kills, 10).map((own, i) => part(`kill-walks-${i + 1}`,
      [...NODE, '--test-concurrency=1', ...own], 90)),
    ...legs(rest, 8).map((own, i) => part(`tools-${i + 1}`,
      [...NODE, ...own], 90)),
    ...(six.length ? [part('six-orders', null, 1,
      { why: 'needs 7eaf52c2, which this hash does not hold' })] : [])];
}

const of = (n, make) => Array.from({ length: n }, (_, i) => make(i + 1));

const CORE = ['contract', 'engine', 'marketing', 'marketing-road'];

export const SUITES = [
  ...CORE.map((s) => sh(`core-${s}`, `CORE_SUITE=${s} npm run test:core`,
    60)),
  ...of(15, (i) => part(`packages-${i}`,
    ['node', 'tools/package-suites.mjs', `${i}/15`], 60)),
  sh('studio', 'pnpm --filter @payroll/marketing-studio assets && '
    + 'pnpm --filter @payroll/marketing-studio test', 60),
  ...of(4, (i) => part(`journeys-${i}`, ['node', 'tools/tmp.mjs', 'npx',
    'vitest', 'run', '-c', 'vitest.journeys.config.ts',
    `--shard=${i}/4`], 60)),
  sh('site', 'cd site-v2 && npm ci && npm test', 20),
];

// the tree scans of `npm run check`, one part each
const SCANS = ['intake:check', 'lines', 'names', 'ui-bans',
  'gen:text:chk', 'defined', 'arabic', 'weak', 'org', 'ext', 'seo',
  'spend', 'cache:static', 'visual', 'gate', 'gaps', 'guides', 'pool:ing',
  'validate', 'gen:check', 'skips', 'noes', 'test:packs', 'test:files',
  'test:py'];

/** Every kind of talk walked, where the tree has the table. */
const talkTable = (tree) =>
  (fs.existsSync(path.join(tree, 'tools', 'talk-table.mjs'))
    ? [sh('talk-table', 'TALK_CLOCK=1 TALK_JOBS=3 node tools/tmp.mjs --tsx '
      + 'node tools/talk-table.mjs --json', 40)] : []);

export function partsOf(tree, { sixOrders = false } = {}) {
  const tools = fs.readdirSync(path.join(tree, 'tools'))
    .filter((f) => f.endsWith('.test.mjs')).sort()
    .map((f) => `tools/${f}`);
  return [
    part('typecheck', ['pnpm', 'run', 'typecheck'], 60),
    sh('web-build', 'pnpm --filter @payroll/marketing-web build', 40),
    ...SCANS.map((s) => npm(`scan-${s}`, s, 30)),
    part('scan-large-files', ['node', 'tools/check-large-files.mjs'], 10),
    ...SUITES, ...toolParts(tools, { sixOrders }), ...talkTable(tree),
  ];
}

export const mayLiftNote = (parts) =>
  (parts.some((p) => p.name === 'lift-released-roads') ? ''
    : 'lift-released-roads: comes with may-lift (no file in this tree).');
