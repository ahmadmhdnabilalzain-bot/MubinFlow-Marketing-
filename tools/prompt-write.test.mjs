// The write and second reading of a maker's prompt for a road outside the
// loop (5bq, 4ty, 4tz): the pages are opened, a second call adjusts, and
// only the reviewed words are filed for payment.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { DIRECTOR_CALLS, standDirection }
  from './lib/picture-direction-testkit.mjs';
import { orderContext } from './lib/order-context.mjs';
import { onRecord, seatAsk, secondReading, standInReading, writeForMaker }
  from './lib/prompt-write.mjs';
import { recordFaults, requiredGuides, takeRecord }
  from './lib/prompt-record.mjs';

const MAKER = 'google/nano-banana-3/edit';
const WORDS = 'A steel cup on an oak desk in soft window light.';

const writer = (seen) => async (q) => {
  seen.push(q);
  return q.review ? standInReading(q)
    : { callId: 'draft-1', costUsd: 0.01, text: WORDS };
};

test('the pages go to both calls and the record holds', async () => {
  const seen = [];
  const got = await writeForMaker({ ask: writer(seen), maker: MAKER,
    brief: 'a cup', direction: standDirection() });
  assert.equal(got.prompt, WORDS);
  assert.equal(seen.length, 2);
  for (const f of requiredGuides(MAKER)) {
    assert.ok(seen.every((q) => q.task.includes(`## Guide ${f}`)), f);
  }
  assert.deepEqual(recordFaults(got.record, WORDS, MAKER), []);
});

test('the second reading\'s adjusted words are the ones sent', async () => {
  const ask = async (q) => (q.review ? standInReading(q,
    `${WORDS} Seen through a 50mm lens.`)
    : { callId: 'd', text: WORDS });
  const got = await writeForMaker({ ask, maker: MAKER, brief: 'a cup',
    direction: standDirection() });
  assert.match(got.prompt, /50mm/);
});

test('an unreadable second reading buys nothing', async () => {
  const got = await secondReading({ ask: async () => ({ callId: 'x',
    text: 'fine by me' }), maker: MAKER, prompt: WORDS, writerCallId: 'd' });
  assert.match(got.faults[0], /second reading/);
});

test('a fault of the road\'s own check holds the reviewed words',
  async () => {
    const got = await writeForMaker({ ask: writer([]), maker: MAKER,
      brief: 'a cup', hold: () => ['no cup is named'],
      direction: standDirection() });
    assert.deepEqual(got.faults, ['no cup is named']);
  });

test('the card road\'s filed record pays for exactly its words', async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'on-record-'));
  fs.mkdirSync(path.join(out, 'card-1'));
  const got = await writeForMaker({ ask: writer([]), maker: MAKER,
    brief: 'a cup', direction: standDirection() });
  const words = `${WORDS} Card road.`;
  fs.writeFileSync(path.join(out, 'card-1', 'prompt-record.json'),
    JSON.stringify({ ...got.record,
      promptSha: crypto.createHash('sha256').update(words).digest('hex') }));
  const call = (prompt) => takeRecord({ provider: 'fal',
    path: `/${MAKER}`, json: { prompt } }, out,
  ['draft-1', 'stand-in-review', ...DIRECTOR_CALLS].map((callId) => ({ callId,
    outcome: 'ok' })));
  const image = onRecord(out, ({ prompt }) => call(prompt));
  assert.ok(image({ prompt: words }).promptSha);
  assert.match(image({ prompt: `${words} More.` }).why, /refused/);
});

test('4px: the writer is told the order its call carries', async () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pw-')),
    'order.json');
  const order = { business: 'Corner Bakery', brief: 'Bread each morning.' };
  fs.writeFileSync(file, JSON.stringify(order));
  const heard = [];
  const model = async (q) => {
    heard.push(q.task);
    return { text: 'words', costUsd: 0, callId: 'c1' };
  };
  const was = process.env.MF_ORDER_FILE;
  process.env.MF_ORDER_FILE = file;
  try {
    await seatAsk({ system: 's', task: 'Write it.' }, model);
  } finally {
    if (was === undefined) delete process.env.MF_ORDER_FILE;
    else process.env.MF_ORDER_FILE = was;
  }
  assert.equal(heard[0], `${orderContext(order)}\n\nWrite it.`);
  await seatAsk({ system: 's', task: 'No order.' }, model);
  assert.equal(heard[1], 'No order.');
});
