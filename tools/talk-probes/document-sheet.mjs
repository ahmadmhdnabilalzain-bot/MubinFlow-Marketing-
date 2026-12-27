// Runs the real filing of a document for the document-sheet channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import { fileDocument, sheetOf } from '../lib/document-sheet.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { memoryRecords }
  from '../../packages/worker-service/src/records.ts';
import { had, ruled } from '../lib/had-testkit.mjs';
import { SAME, step, makes, seesNew, walking }
  from './plant.mjs';
import { onDisk } from './shelf.mjs';

const LINE = { area: 'product', say: 'It sorts post', page: '1' };
const LOST = { area: 'product', say: 'It files post too', page: '1' };
const text = '[Page 1, text layer]\nIt sorts post and files it.';

/** `content(sheet)`: whether the reader finds nothing lost. */
const seats = (content, fail) => async ({ role, task, system }) => {
  if (fail?.(role)) throw new Error('the reader run failed');
  if (`${system} ${task}`.includes('you have this ruling')) {
    return { text: had('I have the ruling.') };
  }
  if (role === 'managing-director') {
    return { text: '{"stands":true,"words":"Keep the sheet."}' };
  }
  // under the walk: the sheet carries the change only where its maker was
  // told the ruling, and the reader finds nothing lost only in such a sheet
  const line = walking() ? { ...LINE, say: `${LINE.say}${
    makes(system, task)}` } : LINE;
  if (role === 'client-onboarding' && !task.includes('found the points')) {
    return { text: JSON.stringify({ facts: [line] }) };
  }
  if (role === 'client-onboarding') {
    return { text: task.includes('[THE SHEET]')
      ? JSON.stringify({ facts: [line, LOST] }) : had('I have the ruling.') };
  }
  if (task.includes('"ruling"')) return { text: had('I have the ruling.') };
  return { text: (walking() ? seesNew(task) : content(task))
    ? '{"lost":[],"wrong":[],"words":"Nothing is lost."}'
    : JSON.stringify({ lost: [LOST], wrong: [] }) };
};

const run = async (ask, state = {}) => {
  await sheetOf({ ask: counted(ask), name: 'a.pdf', text, doc: 'doc-1',
    keep: { state } });
  return state.talks[0];
};

export default async function probe() {
  const records = memoryRecords();
  const filed = await fileDocument(records, 'a', { name: 'a.pdf', text,
    service: 'website' }, { ask: counted(seats(() => true,
    (role) => role === 'account-manager')) });
  // no sheet is filed while the talk is open
  assert.equal(filed.document.sheet, undefined);
  assert.match(filed.document.why, /reader run failed/);
  const state = await records.get('sheet-talks', `a/${filed.document.id}`);
  const kept = { talks: onDisk([]) };
  return { block: talkProblems(state.talks),
    confirmed: await run(seats((t) => t.includes('files post too'))),
    third: await step(() => run(seats(() => false), kept), undefined, SAME) };
}
