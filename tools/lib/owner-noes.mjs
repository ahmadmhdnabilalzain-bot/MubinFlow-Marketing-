/** The owner's noes (LEDGER 5bc): the list, its blocks and the runs of
 * its attempts. A no with neither a block and an attempt nor a dated
 * gap is a fault; so is a new ledger entry nobody has read for one. */
import { readFileSync, readdirSync, existsSync, rmSync,
  mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { ledgerRows } from './ledger-digest.mjs';

export const DIR = 'org/owner-noes';
const GRACE_DAYS = 3;
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));

export const loadNoes = (root) => readdirSync(join(root, DIR))
  .filter((f) => f.endsWith('.json') && f !== 'read.json')
  .flatMap((f) => json(join(root, DIR, f)).noes);
export const loadRead = (root) => json(join(root, DIR, 'read.json'));

export const namesFn = (text, fn) => new RegExp(
  `\\b(function|const|let|class)\\s+${fn}\\b`).test(text);

const text = (root, file) => existsSync(join(root, file))
  ? readFileSync(join(root, file), 'utf8') : null;

function blockFault({ block, attempt }, root) {
  const code = text(root, block.file);
  if (code === null) return `block file ${block.file} is missing`;
  if (!namesFn(code, block.fn)) return `${block.fn} is not in ${block.file}`;
  if (!attempt) return 'a block and no attempt';
  return text(root, attempt.file) === null
    ? `attempt file ${attempt.file} is missing` : null;
}

function entryFault(e, root, today) {
  if (!e.no || !e.words?.length || !e.instead?.length) {
    return 'wants no, words and instead';
  }
  if (e.block) return blockFault(e, root);
  if (!e.gap?.length || !e.due) return 'no block, and no dated gap';
  return e.due < today ? `no block, past due ${e.due}` : null;
}

export function shapeFaults(noes, root, today) {
  const seen = new Set();
  return noes.flatMap((e) => {
    const twice = seen.has(e.id) && 'listed twice';
    seen.add(e.id);
    const fault = twice || entryFault(e, root, today);
    return fault ? [`${e.id}: ${fault}`] : [];
  });
}

const days = (from, to) => (Date.parse(to) - Date.parse(from)) / 864e5;

export function ledgerFaults(ledger, noes, read, today) {
  const rows = ledgerRows(ledger);
  const from = rows.findIndex((r) => r.id === read.upTo);
  if (from < 0) return [`read.json: ${read.upTo} is not in the ledger`];
  const known = new Set([...read.none, ...noes.map((e) => e.no)]);
  const dates = new Map(ledger.matchAll(
    /^(?:- )?\*\*([0-9][a-z]{1,2})\*\* \((\d{4}-\d\d-\d\d)\)/gm)
    .map((m) => [m[1], m[2]]));
  return rows.slice(from + 1).filter((r) => !known.has(r.id)
    && !(days(dates.get(r.id), today) <= GRACE_DAYS))
    .map((r) => `${r.id}: a new entry not read for a no (${DIR})`);
}

export const passedIn = (rows, name) => {
  const hit = rows.filter((r) => r.title.includes(name));
  return hit.length > 0 && hit.every((r) => r.ok === true);
};

const exec = (cmd, args, cwd) => {
  // a run inside another test run must still report as its own
  const env = { ...process.env, NODE_TEST_CONTEXT: undefined };
  try {
    return execFileSync(cmd, args, { cwd, env, encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
  } catch (e) {
    return String(e.stdout ?? '');
  }
};

function nodeRows(root, file) {
  const env = ['--test', '--test-reporter=tap', file];
  const tsx = import.meta.resolve('tsx');
  const out = exec('node', ['--import', tsx, ...env], root);
  return [...out.matchAll(/^\s*(not )?ok \d+ - (.*?)( # (SKIP|TODO).*)?$/gm)]
    .map((m) => ({ title: m[2], ok: m[3] ? null : !m[1] }));
}

/** vitest files run from their own app or package folder */
function vitestRows(root, file) {
  const home = /^(apps|packages)\/[^/]+/.exec(file)[0];
  const out = join(mkdtempSync(join(tmpdir(), 'noes-')), 'run.json');
  exec('npx', ['vitest', 'run', relative(home, file), '--reporter=json',
    `--outputFile=${out}`], resolve(root, home));
  if (!existsSync(out)) return [];
  const rows = json(out).testResults.flatMap((t) => t.assertionResults)
    .map((a) => ({ title: a.title,
      ok: a.status === 'passed' ? true
        : a.status === 'failed' ? false : null }));
  rmSync(out);
  return rows;
}

const isVitest = (file) => /\.test\.tsx?$/.test(file);

export function attemptFaults(noes, root) {
  const tried = noes.filter((e) => e.attempt);
  const runs = new Map();
  for (const { attempt: { file } } of tried) {
    if (!runs.has(file)) {
      runs.set(file, (isVitest(file) ? vitestRows : nodeRows)(root, file));
    }
  }
  return tried.filter((e) => !passedIn(runs.get(e.attempt.file),
    e.attempt.test)).map((e) => `${e.id}: the attempt "${e.attempt.test}"`
    + ` in ${e.attempt.file} did not run or was not refused`);
}
