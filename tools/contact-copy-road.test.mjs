// The road from the contact check back to the copywriter: the copy is
// returned in the Conversion Specialist's name with its own words.
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sendBack } from './lib/contact-copy-road.mjs';

const e = await import('../packages/engine/src/marketing/index.ts');

const signed = { artifact: 'website-copy', client: 'us', version: 1,
  date: '2026-12-20', status: 'signed-off', author: 'copywriter',
  signOff: { by: 'creative-director', date: '2026-12-20' },
  reviews: [], openItems: [] };

function host() {
  const seen = { moves: [], logs: [], docs: [] };
  return { seen, w: { client: 'us', job: 'J-1', env: {},
    e: { marketingApplyMove: (env, move) => {
      seen.moves.push(move);
      return { ok: true, envelope: { ...env,
        status: 'changes-requested' } };
    } },
    m: { marketingLogEvent: async (_, x) => seen.logs.push(x) },
    store: {
      list: async () => ({ ok: true, records: [{ version: 1,
        record: { id: 'd', envelope: signed, body: {} } }] }),
      replace: async (_c, _k, r) => {
        seen.docs.push(r);
        return { ok: true };
      } } } };
}

test('the specialist sends it back, in its own words', async () => {
  const { seen, w } = host();
  const asks = ['en/index.html: Vague call. Say Call us to order'];
  assert.equal(await sendBack(w, asks), null);
  assert.equal(seen.moves[0].by, 'cro-specialist');
  assert.equal(seen.moves[0].reason, asks[0]);
  assert.deepEqual(seen.logs[0].by, { kind: 'agent', id: 'cro-specialist' });
  assert.equal(seen.logs[0].what, asks[0]);
});

test('with no words from it, nothing is sent back', async () => {
  const { seen, w } = host();
  assert.match(await sendBack(w, []), /no words/);
  assert.equal(seen.moves.length + seen.docs.length, 0);
});

test('the store lets the specialist return a signed copy', () => {
  const move = { kind: 'source-corrected', by: 'cro-specialist',
    date: '2027-01-10', reason: 'Vague call' };
  const moved = e.marketingApplyMove(signed, move,
    { today: '2027-01-10', major: false, newerSignedOff: false });
  assert.equal(moved.ok, true, moved.message);
  assert.equal(moved.envelope.status, 'changes-requested');
});
