// A test's stand-in for the writer and the second reading: files a sound
// record so a test of the gateway's other rules reaches them (5bq).
import fs from 'node:fs';
import path from 'node:path';
import { buildRecord, fileRecord } from './prompt-record.mjs';
import { standInReading } from './prompt-write.mjs';
import { DIRECTOR_CALLS, standDirection }
  from './picture-direction-testkit.mjs';

export function fileStandIn(prompt, maker, draws = 99) {
  const { followed } = JSON.parse(standInReading({ draft: prompt, maker })
    .text);
  fileRecord(buildRecord({ prompt, model: maker, writerCallId: 'stand-w',
    reviewCallId: 'stand-r', followed, direction: standDirection() }),
  { draws });
}

/** The answered calls a stand-in record names, as usage lines of the job
 * folder `dir` (marked, so a test can leave them out of its count). */
export function standInCalls(dir,
  ids = ['stand-w', 'stand-r', ...DIRECTOR_CALLS]) {
  for (const callId of ids) {
    fs.appendFileSync(path.join(dir, 'usage.jsonl'), `${JSON.stringify(
      { callId, outcome: 'ok', costUsd: 0, standIn: true })}\n`);
  }
}

/** An approved script filed in `dir`, as the order step leaves it. */
export function approvedScript(dir, words) {
  const file = path.join(dir, 'piece-1.approved.json');
  fs.writeFileSync(file, JSON.stringify({ script: `Voice: ${words}` }));
  return file;
}
