// The flow kit of the `make website-concept` tests: the command run
// quietly, a prepared order of our own site, the council's concepts and
// the scripted maker's input. Nothing here is paid.
import path from 'node:path';
import { makeDispatch } from './visual-flow-make.mjs';
import { needsOf, refusals } from '../visual-flow.mjs';
import {
  assessInput, briefInput, inOrder, openOrder, read, readText, says,
  signs, submits, workdir, write, writesRead,
} from './make-testkit.mjs';
import { conceptInput, councilRun } from './concept-testkit.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const NAME = { 'name-ar': 'مخبز الصباح' };
const UP = { scenario: 'upgrade', websiteStudy: { url: 'https://e.com/',
  logoFound: 'yes' }, review: { enough: true, gaps: [], by:
  'account-manager', briefVersion: 1, scenario: 'upgrade',
at: '2026-12-16T09:00:00Z' } };

export async function run(cmd, file, artifact, opts, deps = {}) {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try {
    await makeDispatch(cmd, file, artifact, opts, { read, write, needsOf,
      agents, root, refusals, captureProbe: async () => [], ...deps });
  } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
}

/** Our own site's order: read, brief and assessment made and signed,
 * the council recorded with its run (a fictional one). */
const prepared = new Map();
export function prepare(name = 'one') {
  if (!prepared.has(name)) prepared.set(name, (async () => {
    const w = workdir('concept');
    process.env.MF_JOBS_ROOT = w.jobs;
    const file = openOrder(w.dir, UP, { job: 'agency-only' });
    const o = { 'job-number': w.job, ...NAME };
    await run('make', file, 'business-read', o, { session: inOrder(
      writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\n'
      + 'Grounded.')) });
    const order = read(file);
    await run('make', file, 'client-brief', o, { session: inOrder(
      submits(briefInput(order)), signs('demo-bakery', 'client-brief')) });
    await run('signoff', file, 'client-brief', { typed: 'Confirmed' });
    await run('make', file, 'assessment-website', o, { session: inOrder(
      submits(assessInput(order)), signs('demo-bakery',
        'assessment-website')) });
    const run1 = path.join(w.dir, 'council-run.json');
    write(run1, councilRun());
    const after = read(file);
    after.brand.colours.push({ hex: '10151C', from: 'current-site' });
    // 5cu: the creative director's choice is already on file
    after.brand.typeface = { kind: 'picked', latin: 'inter',
      arabic: 'ibm-plex-sans-arabic', reason: 'one pair for the test' };
    after.records.push({ artifact: 'council-record', role:
      'creative-director', kind: 'make', model: 'x', round: 1, files: [],
    findings: 0, points: [], returns: 0, decidedBy: null, done: true,
    started: '2026-12-18T10:00:00+04:00', finished:
      '2026-12-18T10:01:00+04:00', costUsd: 1, orderFileVersion: 1 });
    after.amendments = [{ date: '2026-12-18', by: 'Client', said: 'Keep '
      + 'the home page.', changes: [{ kind: 'page', action: 'keep',
      name: 'Home page' }] }];
    after.councilRun = { file: path.relative(process.cwd(), run1) };
    write(file, after);
    return { ...w, file, o, run1 };
  })());
  return prepared.get(name);
}

export async function keptOf() {
  const m = await import('../../packages/marketing/src/marketing/index.ts');
  const { conceptsOf } = await import('./make-concept.mjs');
  const rule = await import('../../packages/contract/src/index.ts');
  const brand = { logo: 'logo.svg', files: ['logo.svg'],
    colours: ['C9A227', '10151C'] };
  const set = conceptsOf(m, councilRun(), brand, rule);
  return [...set.five, ...set.spare];
}

/** An input that carries the next version each time it is asked. */
export const versioned = (input) => {
  let v = 0;
  return () => {
    v += 1;
    const i = input();
    i.document.envelope.version = v;
    return i;
  };
};

export const make = async (w, opts, session, ask) => run('make', w.file,
  'website-concept', { ...w.o, model: 'claude-sonnet-5-6', ...opts },
{ session, ask, ensure: async () => {} });
export const good = (w, kept, change) => () => conceptInput(read(w.file), kept,
  path.relative(process.cwd(), path.join(w.dir, 'docs',
    'website-concept-bench.json')), change);
