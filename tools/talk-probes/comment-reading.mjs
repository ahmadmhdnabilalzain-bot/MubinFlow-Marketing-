// Runs the real reading of a comment for the comment-reading channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import { readComment } from '../lib/comment-reading.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { SAME, step, makes, seesNew, walking }
  from './plant.mjs';
import { onDisk } from './shelf.mjs';

const READING = JSON.stringify({ changes_piece: true,
  about_piece: ['make the photo bigger'] });
const verdict = (settled) => ({ text: JSON.stringify({ settled,
  words: settled ? 'I have it and use it.' : 'Which photo?' }) });

const run = async (opener, keep = { talks: [], id: 'c/a1/reading' }) => {
  keep.hold ??= async (r) => { keep.reading = r; };
  // under the walk: the reading carries the change only where its maker was
  // told the ruling, and the one who asked takes only a reading with it
  const reading = (q) => (walking() ? READING.replace('bigger"',
    `bigger${makes(q)}"`) : READING);
  const ask = async (q) => (q.system.includes('Confirm or not')
    ? walking() ? verdict(seesNew(q)) : opener()
    : q.system.includes('you have this ruling')
      ? { text: had('I have the ruling.') } : q.system.includes('Rule on')
        ? { text: ruled('Make the hero photo bigger.') }
        : { text: reading(q) });
  await readComment({ ask: counted(ask), model: 'm',
    comment: 'bigger photo',
    service: 'social', keep });
  return keep.talks;
};

export default async function probe() {
  const keep = { talks: [], id: 'c/a1/reading' };
  await assert.rejects(readComment({ model: 'm', comment: 'x', keep,
    ask: counted(async (q) => {
      if (q.role === 'copywriter') throw new Error('the maker run failed');
      return { text: READING };
    }) }), /maker run failed/);
  const kept = { talks: onDisk([]), id: 'c/a1/reading' };
  return { block: talkProblems(keep.talks),
    confirmed: (await run(() => verdict(true)))[0],
    third: (await step(() => run(() => verdict(false), kept), undefined,
      SAME))[0] };
}
