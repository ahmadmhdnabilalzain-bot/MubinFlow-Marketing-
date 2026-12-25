// am-40: replays recorded submissions of a website-concept order through
// the agent's `artifact_check`, on a copy of a fixture, with no model
// call and no spend:
//   node --import tsx tools/converge-replay.mjs [fixture] [--out file]
// The fixture (lab/w-converge/fixture) is a copy of the order, the files
// its gates read, and, a file an attempt, the `artifact_submit` calls its
// last run made with the refusal each one got, beside the host's own
// refusal of the attempt. Shown for every recorded refusal reason:
// whether the check tool tells it before any submission. Exit 1 when
// one is not told.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { registerConceptGates } from './lib/concept-gates.mjs';
import { applyDirections } from './lib/concept-wire-ctx.mjs';
import { brandHeader, conceptsOf } from './lib/make-concept.mjs';
import { councilOf } from './lib/make-concept-council.mjs';
import { openMakeHost, taskOf } from './lib/make-host.mjs';
import { pathToFileURL } from 'node:url';

const ART = 'website-concept';
const AGENT = 'creative-director';
const HERE = path.dirname(new URL(import.meta.url).pathname);
export const FIXTURE = path.resolve(HERE, '..', 'lab', 'w-converge',
  'fixture');
const ORDER = path.join('jobs', 'mubinflow-ae-site', 'order.json');

const lines = (f) => fs.readFileSync(f, 'utf8').split('\n')
  .filter((l) => l.trim() !== '');

/** The host's reasons in an attempt's refusal file: its numbered
 * paragraphs, without the rule the host restates. */
export function hostReasons(file) {
  return fs.readFileSync(file, 'utf8').split('\n\n').map((p) => p.trim())
    .filter((p) => /^\d+\. /.test(p)).map((p) => p.replace(/^\d+\. /, ''))
    .filter((p) => !p.startsWith('Rule restated'));
}

/** The reasons a recorded tool refusal names: each shape issue of a
 * `bad-input` (the recorded text is cut, so the last may be partial and
 * is left out), or the refusal's own words. */
export function toolReasons(refusal) {
  const shape = /the input is not in its shape: (.*)$/s.exec(refusal ?? '');
  if (!shape) return refusal ? [refusal.replace(/^[a-z-]+: /, '')
    .replace(/^[a-z-]+: /, '')] : [];
  const parts = shape[1].split('; ').filter((p) => !/^and \d+ more/.test(p));
  return parts.filter((p) => /(characters|items|expected|Invalid)/.test(p)
    && !p.endsWith('...'));
}

/** Every fault the check tool tells of one recorded input. */
function told(answer) {
  if (answer.ok) return answer.output.faults;
  return [answer.message];
}

/** The agent's tools for the run that made a recorded submission. */
async function toolsFor(w, s) {
  const step = { kind: 'submit', artifact: ART, by: AGENT,
    version: s.input.document.envelope.version - 1 };
  const task = await taskOf(w, { agent: AGENT, todo: 'replay',
    period: `${s.at.slice(0, 10)}-31d` }, step);
  return w.tools.forRun({ client: w.client, agent: AGENT, task, step });
}

/** One attempt: each recorded submission through `artifact_check`, and
 * each recorded reason against what the check told. */
async function replayAttempt(w, n, dir) {
  const subs = lines(path.join(dir, `attempt-${n}.jsonl`)).map(JSON.parse);
  const host = hostReasons(path.join(dir, `attempt-${n}-refusal.txt`));
  const rows = [];
  for (const [i, s] of subs.entries()) {
    const tools = await toolsFor(w, s);
    const before = (await w.store.list(w.client, 'document')).records.length;
    const answer = await tools.call('artifact_check', s.input);
    const after = (await w.store.list(w.client, 'document')).records.length;
    const said = told(answer).join('\n');
    const want = s.accepted ? host : toolReasons(s.refusal);
    rows.push({ attempt: n, submission: i + 1, wasAccepted: s.accepted,
      stored: after - before, told: told(answer).length,
      reasons: want.map((r) => ({ reason: r, caught: said.includes(r) })) });
  }
  return rows;
}

/** Opens a copy of the fixture with the order's gates registered and
 * runs `fn({ w, order })` on it; the copy is removed after. */
export async function inFixture(fixture, fn) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'converge-'));
  fs.cpSync(fixture, tmp, { recursive: true });
  // the packages read their own fixtures and the roster from the
  // working directory: the copy sees the repository's, read-only
  for (const d of ['packages', 'org', 'docs', 'skills', 'agents']) {
    fs.symlinkSync(path.resolve(HERE, '..', d), path.join(tmp, d));
  }
  const was = process.cwd();
  process.chdir(tmp);
  try {
    const order = JSON.parse(fs.readFileSync(ORDER, 'utf8'));
    const w = await openMakeHost(ORDER, order);
    const rule = await import('../packages/contract/src/index.ts');
    const council = await councilOf(order, {});
    if (council.problems.length > 0) throw new Error(council.problems[0]);
    const set = conceptsOf(w.m, council.run, brandHeader(order), rule);
    const wire = JSON.parse(fs.readFileSync(path.join(path.dirname(ORDER),
      'docs', `${ART}-wire.json`), 'utf8'));
    const kept = [...applyDirections(set.five, wire), ...set.spare];
    registerConceptGates(w, order, kept);
    try {
      return await fn({ w, order, kept });
    } finally {
      await w.close();
    }
  } finally {
    process.chdir(was);
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

/** Replays every attempt of the fixture; the rows, and whether every
 * recorded reason was told by the check tool with nothing stored. */
export async function replay(fixture = FIXTURE) {
  return inFixture(fixture, async ({ w }) => {
    const rows = [];
    for (const n of [11, 12]) {
      rows.push(...await replayAttempt(w, n, 'submissions'));
    }
    const all = rows.flatMap((r) => r.reasons);
    return { rows, reasons: all.length,
      caught: all.filter((r) => r.caught).length,
      stored: rows.reduce((a, r) => a + r.stored, 0) };
  });
}

/** Attempt 12's last submission, checked whole once, then repaired by
 * a two-field patch (4xx): the two headlines of the concepts the
 * council's words were lost in take the kept concepts' own. The bytes
 * sent by the patch against the whole document, and whether the
 * patched draft is clean. `amend(body, order)` adds what a rule later
 * than the recording asks of every concept (5af). */
export async function replayPatch(fixture = FIXTURE, { amend } = {}) {
  return inFixture(fixture, async ({ w, kept, order }) => {
    const subs = lines(path.join('submissions', 'attempt-12.jsonl'))
      .map(JSON.parse);
    const last = subs.at(-1);
    amend?.(last.input.document.body, order);
    const tools = await toolsFor(w, last);
    const first = await tools.call('artifact_check', last.input);
    const ids = ['council-4', 'council-5'];
    const concepts = last.input.document.body.landingConcepts;
    const patches = ids.map((id) => ({
      path: `landingConcepts.${concepts.findIndex((c) => c.id === id)}`
        + '.headline',
      value: kept.find((c) => c.id === id).headline }));
    const call = { client: w.client, artifact: ART, patches,
      then: 'check', as: 'for-review' };
    const answer = await tools.call('artifact_patch', call);
    return { before: first.ok ? first.output.faults : [first.message],
      clean: answer.ok && answer.output.clean === true,
      faults: answer.ok ? answer.output.faults : [answer.message],
      patched: answer.ok ? answer.output.patched : [],
      patchBytes: JSON.stringify(call).length,
      wholeBytes: JSON.stringify(last.input).length };
  });
}

/** Whether the replay showed what it claims: a recording with no reason
 * in it shows nothing. */
export const replayPasses = (res, pa) => res.reasons > 0
  && res.caught === res.reasons && res.stored === 0 && pa.clean;

/** The replay as the text of its report. */
export function replayText(res) {
  const out = [];
  for (const r of res.rows) {
    out.push(`attempt ${r.attempt}, submission ${r.submission} (`
      + `${r.wasAccepted ? 'stored, then refused by the host gates'
        : 'refused by the tool'}): artifact_check tells ${r.told} `
      + `fault(s), stores ${r.stored}`);
    for (const x of r.reasons) {
      out.push(`  ${x.caught ? 'CAUGHT' : 'MISSED'}  ${x.reason
        .slice(0, 150)}`);
    }
  }
  out.push(`recorded refusal reasons: ${res.reasons}; told by `
    + `artifact_check before any submission: ${res.caught}; documents `
    + `stored by the check: ${res.stored}`);
  return `${out.join('\n')}\n`;
}

const self = import.meta.url === pathToFileURL(process.argv[1] ?? '').href;
if (self) {
  register();
  const args = process.argv.slice(2);
  const at = args.indexOf('--out');
  const out = at < 0 ? undefined : args.splice(at, 2)[1];
  const fixture = args[0] ? path.resolve(args[0]) : FIXTURE;
  const res = await replay(fixture);
  const pa = await replayPatch(fixture);
  const text = replayText(res) + `patch replay: attempt 12 told `
    + `${pa.before.length} fault(s) on the whole check; a patch of ${
      pa.patched.join(' and ')} sends ${pa.patchBytes} bytes against ${
      pa.wholeBytes} for the whole document (${(100 * pa.patchBytes
      / pa.wholeBytes).toFixed(1)}%); the patched draft is ${pa.clean
      ? 'clean' : `NOT clean: ${pa.faults.join(' | ')}`}\n`;
  if (out) fs.writeFileSync(out, text);
  process.stdout.write(text);
  if (res.reasons === 0) console.error('no refusal reason is recorded');
  if (!replayPasses(res, pa)) {
    process.exitCode = 1;
  }
}
