// A manager's ruling reaches the maker who does the work again: the words
// whole, the refused work itself, and the new work is judged again. Each
// case runs the real step and the real maker with stand-in seats, USD 0.
import './lib/ts-load.mjs';
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { CONFIRM } from './lib/arabic-verdict.mjs';
import { onFile, shown } from './lib/words-testkit.mjs';
import { briefArabic } from './lib/brief-arabic.mjs';
import { buildMatchStep } from './lib/build-match-step.mjs';
import { fileSha } from './lib/build-folder.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { buildMaker } from './lib/website-build-maker.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'redo-'));
const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
// long, with its end marked: a shortened copy does not pass
const long = (tag) => `${tag}-START ${'keep the handle straight; '
  .repeat(20)}${tag}-END`;
const NOTE = long('FOUND');
const RULING = long('RULED');
const html = (h) => '<!doctype html><html lang="en" dir="ltr"><head>'
  + `<title>Bread</title></head><body><h1>${h}</h1><p>x</p></body></html>`;
const OLD = html('REFUSED-PAGE-SOURCE');
const NEW = html('Bread by three');
const concept = { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
  layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };

/** An order whose first build the comparison refuses. */
function site() {
  const dir = tmp();
  const picture = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), OLD);
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', spend: null,
    picks: [{ concept: 'c1' }],
    records: [{ artifact: 'website-concept', files: ['c.json'] },
      { artifact: 'website-build', buildDir: 'build', finished: 'a' },
      onFile(dir, 'c1')],
    keptPreviews: [{ concept: 'c1', image: picture,
      sha256: fileSha(picture) }] }));
  return { dir, file };
}

/** A picture of a page is the word SHOT and the page's own source. */
const shot = (from, to) => put(to,
  `SHOT ${fs.readFileSync(path.join(from, 'index.html'), 'utf8')}`);

/** The comparing seat: differs until the page is the new one. */
function seats(compared) {
  const say = (text) => ({ model: 'claude-opus-5-6', costUsd: 0, text });
  return async (q) => {
    if (q.task.includes('"stands"')) return say(ruled(RULING, false));
    if (q.task.includes('you have this ruling')) return say(had('I have it.'));
    if (q.task.includes('"settled"')) {
      return say(JSON.stringify({ settled: false, words: NOTE }));
    }
    const seen = JSON.stringify(q.files?.map((f) => String(f.bytes
      ?? (f.path && fs.readFileSync(f.path)) ?? '')) ?? []);
    compared.push(seen);
    return say(JSON.stringify({ verdict: seen.includes('Bread by three')
      ? 'match' : 'differs', note: NOTE }));
  };
}

/** The builder's model: the same page again until the ruling is told. */
const builderAsk = (prompts) => stepAsk(async (r) => {
  prompts.push(r);
  return { text: r.task.includes('RULED-START') ? NEW : OLD, costUsd: 0,
    model: r.model };
});

const textOf = (f) => String(f.bytes ?? (f.path && fs.existsSync(f.path)
  ? fs.readFileSync(f.path) : ''));

test('build-compare: the builder gets the words, the refused page and its '
  + 'pictures, and the new page is compared', async () => {
  const w = site();
  const [prompts, compared] = [[], []];
  const maker = buildMaker({ live: true, ask: builderAsk(prompts),
    read: () => ({ body: { landingConcepts: [concept] } }),
    premake: openGate(), loop: config(false), jobsRoot: w.dir,
    harden: false, clip: async () => [], qa: async () => [],
    look: async ({ text }) => [{ name: 'page.png',
      bytes: Buffer.from(`SHOT ${text}`) }] });
  // the first build, made by the same maker: a rebuild that changes
  // nothing is then the same page, and the ruling is due
  await maker({ step: 'website-build', order: read(w.file), file: w.file,
    jobNumber: 'J1' });
  prompts.length = 0;
  const flow = { main: async ([, file, rec]) => {
    const o = read(file);
    fs.writeFileSync(file, JSON.stringify({ ...o,
      records: [...o.records, read(rec)] }));
  } };
  const out = await buildMatchStep({ file: w.file, jobNumber: 'J1', maker,
    flow, deps: { ask: seats(compared), seen: shown, capture: shot,
      jobsRoot: w.dir,
      loop: config(false) } });
  assert.ok(prompts.length, `the builder was never asked: ${out.message}`);
  const ruledAsk = prompts.find((p) => p.task.includes('RULED-START'));
  assert.ok(ruledAsk, 'the builder was never given the ruling');
  const missing = [];
  if (!ruledAsk.task.includes(RULING)) missing.push('the ruling whole');
  if (!ruledAsk.task.includes(NOTE)) missing.push('the finding whole');
  const files = (ruledAsk.files ?? []).map(textOf);
  if (!ruledAsk.task.includes('REFUSED-PAGE-SOURCE')
    && !files.some((f) => f === OLD)) missing.push('the refused source');
  if (!files.some((f) => f.startsWith('SHOT ')
    && f.includes('REFUSED-PAGE-SOURCE'))) {
    missing.push('a picture of the refused page');
  }
  if (!compared.some((c) => c.includes('Bread by three'))) {
    missing.push('a comparison of the new page');
  }
  assert.deepEqual(missing, []);
});

const OLD_AR = 'العرض القديم';
const NEW_AR = 'العرض الجديد';

test('brief-arabic: the Arabic seat gets the words and the refused line, '
  + 'and the new line is read again', async () => {
  const [translated, read] = [[], []];
  const say = (text) => ({ text, costUsd: 0 });
  const ask = async ({ task, system = '' }) => {
    const all = `${system}\n${task}`;
    if (system.startsWith('Translate each English line')) {
      translated.push(all);
      return say(JSON.stringify([all.includes('RULED-START') ? NEW_AR
        : `${OLD_AR} ${translated.length}`]));
    }
    if (all.includes('"stands"')) return say(ruled(RULING, false));
    if (all.includes('you have this ruling') || all.includes('"confirmed"')) {
      return say(had('I have it.'));
    }
    // the writer's first reading, or its check of what was done again
    if (system === CONFIRM || task.includes(NEW_AR)) read.push(task);
    const good = task.includes(NEW_AR);
    // after a refusal the writer declares that its yes puts it right
    return say(JSON.stringify({ settled: good, ...(good
      && all.includes('putRight') && { putRight: true }),
    words: good ? 'Meant.'
      : NOTE, open: good ? [] : [{ id: 'line-1', why: NOTE }] }));
  };
  const got = await briefArabic({ orderId: 'o-1' }, ['Offer'], 1,
    { ask, keep: () => {} });
  const at = translated.findIndex((t) => t.includes('RULED-START'));
  assert.ok(at > 0, `the seat was never given the ruling: ${
    JSON.stringify(got.problems)}`);
  const missing = [];
  if (!translated[at].includes(RULING)) missing.push('the ruling whole');
  if (!translated[at].includes(`${OLD_AR} ${at}`)) {
    missing.push('the refused line');
  }
  if (!read.some((t) => t.includes(NEW_AR))) {
    missing.push('a reading of the new line');
  }
  assert.deepEqual(missing, []);
});
