// One story on every road: a "stands" that lifted nothing, released for
// real. The maker gets the finding once; the same piece stays held with
// one row and costs nothing; a changed piece is judged fresh and goes out;
// the refused one never does.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { writerGate } from './lib/arabic-talk.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { handOverProblems, runHandOvers } from './lib/hand-over.mjs';
import { openRows } from './lib/held-rows.mjs';
import { confirmArabic } from './lib/site-arabic-confirm.mjs';
import { confirmEdits } from './lib/site-legal-talk.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';

const JOB = 'J-1';
const FINDING = 'The claim "UAE number one" is unproven.';
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'released-'));
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** A road: `run()` -> true where the piece goes out; `asked` every call,
 * `made` the maker's; `change()` hands in a new piece. */
function handOverRoad() {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  const made = { artifact: 'website-copy', role: 'copywriter', round: 1,
    files: ['copy.md'] };
  const signed = (round) => directorSignOff({}, { ...made, round,
    role: 'creative-director' }, { version: round, model: 'stand-in' });
  fs.writeFileSync(path.join(dir, 'copy.md'), FINDING);
  fs.writeFileSync(file, JSON.stringify({ jobNumber: JOB, records: [
    { ...made, kind: 'make' },
    { artifact: 'website-design', role: 'graphic-designer', kind: 'make' },
    signed(1)] }));
  const road = { file, asked: [], made: [], clean: false };
  const ask = async (q) => {
    road.asked.push(q.task);
    if (q.task.includes('Answer the open')) road.made.push(q.task);
    const lift = lifting(q.task, 'claim');
    if (lift) return { text: lift };
    if (q.task.includes('Rule on it')) return { text: ruled('Use it.') };
    if (q.task.includes('"confirmed"')) return { text: had('I have it.') };
    if (q.task.includes('Answer the open')) return { text: 'As it is.' };
    return { text: JSON.stringify({ 'website-copy': { usable: road.clean,
      words: road.clean ? 'I use it.' : FINDING } }) };
  };
  road.run = async () => {
    await runHandOvers(file, { 'job-number': JOB }, { ask });
    return handOverProblems(read(file)).length === 0;
  };
  road.change = () => {
    const order = read(file);
    fs.writeFileSync(path.join(dir, 'copy.md'), 'Bread by six.');
    order.records.push({ ...made, round: 2, kind: 'make' }, signed(2));
    fs.writeFileSync(file, JSON.stringify(order));
    road.clean = true;
  };
  return road;
}

function gateRoad() {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, `{"orderId":"o1","jobNumber":"${JOB}"}\n`);
  const road = { file, asked: [], made: [], clean: false,
    line: { id: 'h1', en: 'Offer', ar: 'عرض' } };
  const say = async (_role, move, task) => {
    road.asked.push(move);
    if (move === 'mend') road.made.push(task);
    const lift = lifting(task, 'text-arabic');
    if (lift) return lift;
    if (move === 'rule') return ruled('Let it stand.');
    if (move === 'have') return had('I have it.');
    if (move === 'mend') {
      return JSON.stringify({ lines: [{ id: 'h1', ar: 'نص' }] });
    }
    return JSON.stringify(road.clean
      ? { settled: true, words: 'It says it.', open: [] }
      : { settled: false, words: FINDING,
        open: [{ id: 'h1', why: FINDING }] });
  };
  const gate = async (lines) => ({ approved: true,
    lines: lines.map((l) => ({ ...l, ar: `${l.ar} .` })) });
  const through = writerGate(gate, () => ({ writer: 'copywriter', dir, say,
    job: JOB, piece: 'p', order: file }));
  road.run = () => through([road.line]).then(() => true, () => false);
  road.change = () => {
    road.line = { id: 'h1', en: 'New offer', ar: 'عرض جديد' };
    road.clean = true;
  };
  return road;
}

function siteRoad() {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, `{"orderId":"o1","jobNumber":"${JOB}"}\n`);
  const road = { file, asked: [], made: [], clean: false, ar: 'عرض' };
  const id = 'pages.0.text.ar.body';
  const seat = async ({ step, task }) => {
    road.asked.push(step);
    if (step.startsWith('arabic-talk-mend')) road.made.push(task);
    const lift = lifting(task, 'text-arabic');
    if (lift) return lift;
    if (step.startsWith('arabic-talk-confirm')) {
      return JSON.stringify(road.clean
        ? { settled: true, words: 'Meant.', open: [] }
        : { settled: false, words: FINDING, open: [{ id, why: FINDING }] });
    }
    if (step.startsWith('arabic-talk-rule')) return ruled('Let it stand.');
    if (step.startsWith('arabic-talk-have')) return had('I have it.');
    if (step.startsWith('arabic-talk-mend')) {
      return JSON.stringify({ lines: [{ id, ar: 'نص' }] });
    }
    return step.startsWith('gloss') ? JSON.stringify(
      { glosses: [{ key: 'home', gloss: 'Offer' }] }) : '{}';
  };
  const ctx = { order: {}, seat, file, jobNumber: JOB,
    pageGate: async (lines) => ({ approved: true, lines }),
    cacheDir: path.join(dir, 'cache') };
  road.run = () => confirmArabic(ctx, { languages: ['en', 'ar'] },
    { pages: [{ path: '/', heading: 'Home',
      text: { en: { body: 'Offer' }, ar: { body: road.ar } } }] })
    .then(() => true, () => false);
  road.change = () => { road.ar = 'عرض جديد'; road.clean = true; };
  return road;
}

function legalRoad() {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, `{"orderId":"o1","jobNumber":"${JOB}"}\n`);
  const road = { file, asked: [], made: [], clean: false,
    to: 'يحفظ بياناتكم' };
  const seat = async ({ step, task }) => {
    road.asked.push(step);
    const lift = lifting(task, 'law-platform');
    if (lift) return lift;
    if (step === 'talk-legal-read') {
      return JSON.stringify({ verdicts: JSON.parse(task).map(({ id }) => ({
        id, settled: road.clean, words: road.clean ? 'Taken.' : FINDING })) });
    }
    if (step === 'talk-rule') return ruled('Let it stand.');
    if (step.startsWith('talk-have')) return had('I have it.');
    road.made.push(task);
    return JSON.stringify({ to: road.to });
  };
  const ctx = { seat, file, jobNumber: JOB, cacheDir: dir };
  // the order as the step keeps it: read, used and written back
  road.run = async () => {
    ctx.order = read(file);
    const out = await confirmEdits(ctx, {}, [{ page: 'terms', language: 'ar',
      from: 'نص', to: road.to }], () => true).then(() => true, () => false);
    fs.writeFileSync(file, JSON.stringify({ ...read(file), ...ctx.order }));
    return out;
  };
  road.change = () => { road.to = 'يحفظ بياناتكم دائما'; road.clean = true; };
  return road;
}

for (const [name, build] of [['hand-over of the copy', handOverRoad],
  ['the Arabic gate', gateRoad], ['the site copy', siteRoad],
  ['the legal edit', legalRoad]]) {
  test(`released for real: ${name}`, async () => {
    const road = build();
    assert.equal(await road.run(), false, 'held at first');
    const rows = () => openRows(road.file, JOB);
    assert.equal(rows().length, 1, 'one row');
    const { matter } = rows()[0];
    const before = road.made.length;
    await releaseRow(road.file, JOB, { matter, words: 'Write it again.',
      by: 'account-manager' });
    assert.equal(await road.run(), false, 'the refused piece never goes out');
    assert.equal(road.made.length - before, 1,
      'the maker gets the finding once');
    assert.ok(road.made.at(-1)?.includes('UAE number one'));
    const paid = road.asked.length;
    assert.equal(await road.run(), false);
    assert.equal(road.asked.length, paid, 'the same piece costs nothing');
    assert.equal(rows().length, 1, 'held with one row');
    road.change();
    assert.equal(await road.run(), true, 'the changed piece goes out');
    assert.equal(rows().length, 0, 'no row is left');
    const after = road.asked.length;
    await road.run();
    assert.equal(road.asked.length, after, 'a third run asks nothing');
  });
}
