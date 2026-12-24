// A test's stand-in for the writer and the second reading: files a sound
// record so a test of the gateway's other rules reaches them (5bq).
import { buildRecord, fileRecord } from './prompt-record.mjs';
import { standInReading } from './prompt-write.mjs';

export function fileStandIn(prompt, maker, draws = 99) {
  const { followed } = JSON.parse(standInReading({ draft: prompt, maker })
    .text);
  fileRecord(buildRecord({ prompt, model: maker, writerCallId: 'stand-w',
    reviewCallId: 'stand-r', followed }), { draws });
}
