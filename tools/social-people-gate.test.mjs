// T15, LEDGER 4tn, 4tz: a people frame's render names the plan call that
// wrote its prompt AND the guideline files the plan lists; the usage
// gateway reads the list from the call's usage context, so a render
// made without it was refused ("the plan lists no answer for the
// guideline files"). The frame door carries both. The network is stubbed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openGate } from './lib/pre-make.mjs';
import { usageContext, writeCap } from './lib/usage.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { characterOf, falDoor, makePeopleSet } from
  './lib/social-people.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const FILES = ['docs/standards/ui-bans.md', 'docs/standards/ui-bans-2.md',
  'docs/standards/ui-bans-3.md'];
const media = { makeUpload: (_k, label) => ({ label }),
  planFalEndpoint: (endpoint) => ({ endpoint }) };
const PNG = Uint8Array.from([137, 80, 78, 71, 1]);

test('a frame render carries the plan id and the guideline checklist in '
  + 'its call and in its usage context', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pg-'));
  writeCap(dir, 1);
  const seen = [];
  const model = fakeModel({});
  const door = falDoor({ job: 'INT-people', dir, media, check: {},
    config: config(false),
    meaning: async () => [], small: async (c) => ({ text: c.step === 'read'
      ? '{"people":true,"under21":false}'
      : '{"sex":"man","age":38,"dress":"apron"}' }),
    premake: { ...openGate(), requiredGuidelines:
      FILES }, checklist: undefined,
    ask: async (c) => ({ callId: 'call-1', ...await model({ ...c,
      segments: [...String(c.carried).matchAll(/## segment (\S+)/g)]
        .map((m) => ({ id: m[1] })) }) }),
    run: async (ctx) => { seen.push({ ctx, use: usageContext() });
      return { ok: true, files: [PNG], cost: 1000 }; } });
  const c = characterOf({ business: 'K', order: 'o' });
  const set = await makePeopleSet({ character: c.character, scenes: [
    'A baker lifts a tray in a bright Dubai shop'], ...door });
  assert.equal(set.ok, true);
  assert.ok(seen.length >= 1);
  for (const s of seen) {
    assert.deepEqual(s.ctx.checklist, FILES);
    assert.deepEqual(s.use.checklist, FILES);
    assert.equal(s.ctx.planId, 'call-1');
  }
});
