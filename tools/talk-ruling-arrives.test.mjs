// The manager's ruling reaches the maker on its next run: the ruling's
// words whole, the old work, and the changed work goes back to the one
// who asked. Each case drives the real road with stand-in seats, USD 0.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seedOrder } from './live/web-assemble/seed.mjs';
import { contactStep, lineOf } from './lib/contact-check.mjs';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { usedRows } from './lib/site-used.mjs';
import { runHandOvers } from './lib/hand-over.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'arrives-'));
const WORDS = 'RULING-WORDS: say the handle must be straight, in full.';

test('make-judge: the maker has the ruling and the old sheet', async () => {
  const seen = { adjust: [], judged: [] };
  const review = (c) => JSON.stringify({ adjustments:
    c.task.includes('--- the made thing ---')
      ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
  checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });
  const model = fakeModel({ review, draft: () => 'OLD-SHEET v1',
    confirm: (c) => {
      const made = String(c.files?.[0]?.bytes ?? '');
      seen.judged.push(made);
      return JSON.stringify({ settled: made === 'new',
        words: 'Still bent.' });
    },
    // the sheet stays as it was until the ruling, so a make is left
    adjust: (c) => {
      seen.adjust.push(c.task);
      return JSON.stringify({ outcomes: [{ index: 0, status: 'applied' }],
        text: c.task.includes(WORDS) ? 'NEW-SHEET' : 'OLD-SHEET v1' });
    },
    ack: () => had('I have it.'), have: () => had('I have the ruling.'),
    rule: () => ruled(WORDS, false) });
  const dir = tmp();
  await generate(job({ kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate(), shelf: { dir, take: true } }), {
    config: config(false), folder: { dir }, model,
    render: async ({ plan }) => ({ content: 'm', model: 'm', files: [{
      name: 'x.png',
      bytes: Buffer.from(plan.includes('NEW') ? 'new' : 'old') }] }) });
  const after = seen.adjust.filter((t) => t.includes(WORDS));
  assert.equal(after.length, 1, 'the maker was never given the ruling');
  assert.match(after[0], /OLD-SHEET v1/);
  assert.equal(seen.judged.at(-1), 'new', 'the judge never saw the change');
});

test('site-return: the writer has the ruling and the old copy', () => {
  const out = tmp();
  const file = seedOrder(out, {
    docs: 'website-brief,measurement-plan,arabic-brand-sheet' });
  const log = path.join(out, 'tasks.jsonl');
  const make = () => spawnSync(process.execPath, ['--import', 'tsx',
    path.join(import.meta.dirname, 'lib', 'site-return-road-testkit.mjs'),
    file, path.join(out, 'jobs'), 'yes', 'false'], { encoding: 'utf8',
    timeout: 600_000, env: { ...process.env, ROAD_TASKS: log,
      ROAD_MEND: '1' } });
  make();
  make();
  fs.rmSync(log, { force: true });
  make();
  const asked = fs.readFileSync(log, 'utf8').trim().split('\n')
    .map((l) => JSON.parse(l));
  // every point reaches the writer in its words, never as nothing
  assert.deepEqual(asked.filter((c) =>
    /^[\w-]+: undefined$/m.test(c.task)).map((c) => c.step), [],
  'a point reached the writer without its words');
  const RULING = 'Keep the line as the writer has it.';
  const handed = asked.filter((c) => c.role === 'copywriter'
    && !c.step.startsWith('talk-') && c.task.includes(RULING));
  assert.ok(handed.length, 'the writer was never given the ruling');
  assert.match(handed[0].task, /\[TEXTS\][\s\S]*Send the form/);
  // the changed copy goes back to the reviewers who asked
  const later = asked.slice(asked.indexOf(handed[0]) + 1);
  assert.ok(later.some((c) => !c.step.startsWith('edits-')
    && c.task.includes('Send us the form')),
  'nobody is asked about the changed copy');
  const talks = read(file).talks.filter((t) => t.channel === 'site-return');
  const askers = new Set(talks.map((t) => t.opener ?? t.asker));
  const read3 = new Set(later.filter((c) => c.step === 'used-check')
    .map((c) => c.role));
  assert.deepEqual([...askers].filter((a) => !read3.has(a)), [],
    'an asker was not asked about the change');
  assert.ok(talks.length > 0, 'no talk is on file');
  assert.ok(talks.every((t) => t.acted), 'a talk is not closed as acted');
});

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
function site() {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'b', 'en'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'b', 'en', 'index.html'),
    '<html><body><a href="tel:+97140000000">Go</a></body></html>');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'o1', client: 'Sample',
    ownSite: true,
    records: [{ artifact: 'website-build', buildDir: 'b' }] }));
  return file;
}

test('contact-check: a ruled finding reaches the one who mends',
  async () => {
    const file = site();
    const fault = { page: 'en/index.html', problem: 'Vague call',
      evidence: 'Go', recommendation: 'Say Call us', owner: 'copywriter',
      kind: 'judgement' };
    const answers = { 'contact-sign': { sign: true },
      'contact-confirm': { settled: false, words: 'still vague' },
      'contact-rule': { stands: false, words: WORDS },
      'contact-have': { confirmed: true, words: 'I have it' } };
    const ask = async (a) => ({ costUsd: 0, model: 'fake',
      text: a.step === 'contact-word' && !a.task.includes('"settled"')
        ? '1. I will look again.' : JSON.stringify(answers[a.step]
          ?? (a.step === 'contact-word' ? { settled: true, words: 'ok' }
            : { summary: 'Read.', findings: [fault], leads: [] })) });
    const deps = { ask, jobsRoot: tmp() };
    let last;
    for (let n = 0; n < 6; n += 1) {
      const o = read(file);
      if (n) o.records.push({ artifact: 'website-build', buildDir: 'b' });
      fs.writeFileSync(file, JSON.stringify(o));
      last = await contactStep({ file, jobNumber: 'J-1', deps });
      const ruledTalks = read(file).contactTalks.filter((t) =>
        t.turns.some((x) => x.kind === 'ruling'));
      if (ruledTalks.length && n > 3) break;
    }
    assert.ok(read(file).contactTalks.some((t) => t.stands === false),
      'no ruling was reached');
    // the writer is handed exactly these lines (sector-bar-step.mjs)
    assert.match((last.findings ?? []).map(lineOf).join('\n'),
      /RULING-WORDS/);
  });

test('hand-over: a ruled source reaches the one who made it', async () => {
  const AT = 'assessment-website@1';
  const calls = [];
  const seat = async (s) => {
    calls.push(s);
    if (s.step === 'used-website-brief') {
      return JSON.stringify({ [AT]: { words: 'It names no menu.',
        wrong: true }, own: { wrong: false } });
    }
    if (s.step === 'used-answer') {
      return '{"wrong":false,"words":"The menu is on the page."}';
    }
    if (s.step === 'used-read') {
      return '{"settled":false,"words":"Still no menu."}';
    }
    return s.step === 'used-rule' ? ruled(WORDS, false)
      : had('I have the ruling.');
  };
  const store = { list: async () => ({ ok: true, records: [{ record: {
    body: { finding: 'the menu is hidden' },
    envelope: { author: 'web-developer' } } }] }) };
  const ctx = { order: { jobNumber: 'J1', talks: [] }, save: () => {},
    seat, cacheDir: tmp() };
  const run = () => usedRows(ctx, { client: 'c1', store }, 'website-brief',
    'account-manager', [`add to \`used\` your own sentence for ${AT}: `
    + 'what you took from it'],
    { envelope: { builtFrom: [] }, body: { aim: 'show the menu first' } });
  await run();
  await run();
  const made = calls.filter((c) => c.role === 'web-developer'
    && c.step !== 'used-have' && c.task.includes(WORDS));
  assert.ok(made.length, 'the maker of the source is never asked to '
    + 'change it under the ruling');
});

test('hand-over: a ruled record goes back to its maker with the old one',
  async () => {
    const dir = tmp();
    fs.writeFileSync(path.join(dir, 'doc.md'), 'OLD-RECORD line.');
    const file = path.join(dir, 'order.json');
    const made = { artifact: 'website-design', role: 'graphic-designer',
      round: 1, files: ['doc.md'] };
    fs.writeFileSync(file, JSON.stringify({ records: [
      { ...made, kind: 'make' },
      { artifact: 'website-build', role: 'web-developer', kind: 'make' },
      directorSignOff({}, { ...made, role: 'creative-director' },
        { version: 1, model: 'stand-in' })] }));
    const asked = [];
    const ask = async ({ task }) => {
      asked.push(task);
      // the maker declares its document in the closed form asked for
      if (task.includes('cannot stay as it is')) {
        return { text: JSON.stringify(
          { kind: 'document', document: 'NEW-LINE.' }) };
      }
      if (task.includes('Rule on it')) return { text: ruled(WORDS, false) };
      if (task.includes('"confirmed"')) return { text: had('I have it.') };
      if (task.includes('Answer the open')) return { text: 'For phones.' };
      return { text: JSON.stringify(task.includes('Confirm or not')
        ? { settled: true, words: 'My word.' }
        : { 'website-design': { usable: false, words: 'Which screen?' },
          'website-copy': { usable: false, words: 'Which screen?' } }) };
    };
    await runHandOvers(file, {}, { ask });
    const redo = asked.filter((t) => t.includes('cannot stay as it is'));
    assert.equal(redo.length, 1, 'the maker was never given the ruling');
    assert.ok(redo[0].includes(WORDS), 'the ruling is not whole');
    assert.match(redo[0], /OLD-RECORD line\./);
    const after = asked.slice(asked.indexOf(redo[0]) + 1);
    assert.ok(after.some((t) => t.includes('NEW-LINE.')),
      'nobody is asked about the changed record');
  });
