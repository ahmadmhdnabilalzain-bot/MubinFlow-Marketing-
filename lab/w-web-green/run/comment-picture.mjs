// Live rehearsal (4kg): a client's words on a website are read by the
// real reader (one paid Claude call, metered under $S), and the same
// words open the part that was made without a picture again, on a
// scratch copy of an order. The business is made up.
// Run from the repository root: S=<dir> node --import tsx <this file>
import fs from 'node:fs';
import path from 'node:path';
import { orderAtPictures }
  from '../../../tools/fixtures/picture-remake-order.mjs';
import { commentPorts } from '../../../tools/lib/social-comment-ports.mjs';
import { claudeAsk } from '../../../tools/lib/claude-ask.mjs';
import { takePictureAsks } from '../../../tools/lib/picture-again.mjs';
import { stateOf } from '../../../tools/lib/website-state.mjs';
import { memoryRecords }
  from '../../../packages/worker-service/src/records.ts';

const S = path.resolve(process.env.S);
const file = path.join(S, 'order.json');
const STEP = 'website-visuals';
const composed = path.join(S, `${STEP}-composed.md`);
fs.writeFileSync(composed, '# composed\n');
const made = orderAtPictures(S, [{ artifact: STEP, kind: 'make',
  composed: true, files: [composed] }, { artifact: STEP, kind: 'sign-off',
  files: [composed] }]);
fs.writeFileSync(file, JSON.stringify({ ...made,
  signed: [...made.signed, STEP] }, null, 2));
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
console.log(`before: ${stateOf(read()).step}`);

const words = 'Can we have another picture at the top? Something with '
  + 'the flower counter in morning light. And please never use red.';
const records = memoryRecords();
const { comments } = commentPorts({ records, ask: claudeAsk, base: S,
  jobsRoot: S, jobOf: () => 'INT-comments-rehearsal',
  briefOf: async () => ({ business: 'Test Flowers', city: 'Sharjah' }) });
await comments.file({ client: 'demo', id: 'site-J001-1', words,
  at: new Date().toISOString(), piece: 'J001', order: '',
  service: 'website' });
const got = await comments.readAll('demo');
console.log(`comment: ${words}`);
console.log(`read: ${got.length}; change to the piece: ${
  got[0]?.changesPiece}`);
for (const a of got[0]?.answers ?? []) {
  console.log(`  told: ${a.id} ${JSON.stringify(a.vars)}`);
}
const usage = path.join(S, 'internal', 'INT-comments-rehearsal',
  'usage.jsonl');
const found = fs.readdirSync(S, { recursive: true })
  .filter((f) => String(f).endsWith('usage.jsonl'));
for (const f of found.length ? found : [usage]) {
  for (const l of fs.readFileSync(path.resolve(S, f), 'utf8').trim()
    .split('\n').map((x) => JSON.parse(x))) {
    console.log(`  call: ${l.provider} ${l.model} ${l.outcome}`);
  }
}
const asks = [{ round: 1, request: words }];
console.log(`reopened: ${takePictureAsks(file, asks)}; again: ${
  takePictureAsks(file, asks)}`);
console.log(`after: ${stateOf(read()).step}; kept aside: ${
  read().superseded.length} records`);
