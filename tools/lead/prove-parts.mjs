// What proves a hash (tools/lead/prove.mjs): the setup and the parts CI
// runs (.github/workflows/check.yml), each with its command and limit.
// Read from the tree under proof.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
  // before the release walks, whose pattern takes its name too
  'lift-released-roads': /(^|\/)lift-released-roads/,
  'release-walks': /release[^/]*\.test\.mjs$/,
  'judge-walk': /(^|\/)judge-walk\./,
};
const KILL = /(^|[/-])kill(ed)?[-.]/;
const SIX = /(^|\/)six-orders/;
const YES = /(^|\/)paid-yes-[^/]*\.test\.mjs$/;

const listPart = (name, cmd, limit) => part(name, cmd, limit,
  { list: true });

/** The repository files and npm scripts `p` names that are not there. */
export function missingOf(p, tree) {
  if (!p.cmd) return [];
  const line = p.cmd.join(' ');
  const has = (f) => fs.existsSync(path.join(tree, p.cwd, f));
  const files = line.match(
    /(?<![\w/.-])(tools|vitest|site-v2)[\w./-]*\.(mjs|sh|ts|txt|py)\b/g) ?? [];
  const pack = path.join(tree, p.cwd, 'package.json');
  const scripts = fs.existsSync(pack)
    ? JSON.parse(fs.readFileSync(pack, 'utf8')).scripts ?? {} : {};
  const run = [...line.matchAll(/\bnpm run ([\w:-]+)/g)].map((m) => m[1]);
  return [...files.filter((f) => !has(f)),
    ...run.filter((s) => !scripts[s]).map((s) => `npm script ${s}`)];
}

/** `parts`, each with a named thing missing turned into NOT RUN. */
export const checked = (parts, tree) => parts.map((p) => {
  const gone = missingOf(p, tree);
  return gone.length ? { ...p, cmd: null,
    why: `MISSING: ${gone.join(', ')}` } : p;
});

// the readers' own walks: filed beside the runner, run in the tree
const proof = (name) => fileURLToPath(new URL(`./proof/${name}`,
  import.meta.url));
export const PROOFS = [
  part('proof-website-order', ['node', proof('website-order.mjs')], 120,
    { list: true }),
  // the built app on its own Postgres: kills, outage, a deploy
  part('proof-real-server', ['node', fileURLToPath(new URL(
    '../real-server/rs-run.mjs', import.meta.url)), '.'], 40,
  { list: true }),
  part('proof-random-pauses', ['node', proof('pauses.mjs')], 90,
    { list: true }),
  part('proof-social-forty', ['node', proof('social-forty.mjs')], 60,
    { list: true }),
  // the media rig patches three seams into its own throwaway checkout
  // and stops where one has moved
  ...[['media', 45], ['social', 120], ['website', 300]].map(([n, limit]) =>
    part(`proof-rig-${n}`, ['node', proof('rigs.mjs'), n], limit,
      { list: true })),
];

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
  // each road of the one-yes table is hours of cuts: its own part, and no
  // test of it cancelled at the default limit
  const yes = take(YES).map((f) => listPart(path.basename(f, '.test.mjs'),
    [...NODE, '--test-timeout=5000000', f], 120));
  const named = Object.entries(NAMED).flatMap(([name, re]) => {
    const own = take(re);
    return [own.length ? listPart(name, [...NODE, ...own], 60)
      : part(name, null, 1, { why: `MISSING: no test file for ${name}` })];
  });
  const rest = files.filter((f) => !taken.has(f));
  return [...named, ...yes,
    ...legs(kills, 10).map((own, i) => listPart(`kill-walks-${i + 1}`,
      own.length ? [...NODE, '--test-concurrency=1', ...own] : null, 90)),
    ...legs(rest, 8).map((own, i) => listPart(`tools-${i + 1}`,
      own.length ? [...NODE, ...own] : null, 90)),
    ...(six.length ? [part('six-orders', null, 1,
      { why: 'no guard against a real model client (7eaf52c2)' })] : [])];
}

const of = (n, make) => Array.from({ length: n }, (_, i) => make(i + 1));

const CORE = ['contract', 'engine', 'marketing', 'marketing-road'];

const list = { list: true };

export const SUITES = [
  ...CORE.map((s) => sh(`core-${s}`, `CORE_SUITE=${s} npm run test:core`,
    60, list)),
  ...of(15, (i) => listPart(`packages-${i}`,
    ['node', 'tools/package-suites.mjs', `${i}/15`], 60)),
  sh('studio', 'pnpm --filter @payroll/marketing-studio assets && '
    + 'pnpm --filter @payroll/marketing-studio test', 60, list),
  ...of(4, (i) => listPart(`journeys-${i}`, ['node', 'tools/tmp.mjs', 'npx',
    'vitest', 'run', '-c', 'vitest.journeys.config.ts',
    `--shard=${i}/4`], 60)),
  sh('site', 'cd site-v2 && npm ci && npm test', 20, list),
];

// the tree scans of `npm run check`, one part each
const SCANS = ['intake:check', 'lines', 'names', 'ui-bans',
  'gen:text:chk', 'defined', 'arabic', 'weak', 'org', 'ext', 'seo',
  'spend', 'cache:static', 'visual', 'gate', 'gaps', 'guides', 'pool:ing',
  'validate', 'gen:check', 'skips', 'noes', 'test:packs', 'test:files',
  'test:py'];

/** Every kind of talk walked, where the tree has the table. */
// two film tests look a public address up: without DNS they cannot
const NO_DNS = { job: 'check-parts (engines)',
  tests: ['test_film_refusal_is_in_words',
    'test_film_skips_the_volume_check'] };

const talkTable = sh('talk-table', 'TALK_CLOCK=1 TALK_JOBS=3 node '
  + 'tools/tmp.mjs --tsx node tools/talk-table.mjs --json', 40,
{ list: true, rows: true });

export function partsOf(tree, { sixOrders = false } = {}) {
  const tools = fs.readdirSync(path.join(tree, 'tools'))
    .filter((f) => f.endsWith('.test.mjs')).sort()
    .map((f) => `tools/${f}`);
  return checked([
    part('typecheck', ['pnpm', 'run', 'typecheck'], 60),
    sh('web-build', 'pnpm --filter @payroll/marketing-web build', 40),
    ...SCANS.map((s) => (s === 'test:py'
      ? { ...npm(`scan-${s}`, s, 30), machine: NO_DNS }
      : npm(`scan-${s}`, s, 30))),
    part('scan-large-files', ['node', 'tools/check-large-files.mjs'], 10),
    ...SUITES, ...toolParts(tools, { sixOrders }), talkTable, ...PROOFS,
  ], tree);
}
