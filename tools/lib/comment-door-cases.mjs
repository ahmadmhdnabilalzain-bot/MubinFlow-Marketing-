// The doors a client's wish guards: the order's senior seat and a
// website concept's free preflight refuse before any seat is paid.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { standingFaults } from './preview-preflight.mjs';
import { socialSeams } from './social-order-seams.mjs';
import { wishFaults } from './wish-checks.mjs';

const SEE = { say: 'Never use see.', ban: ['see'] };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wish-door-'));

test('the senior door refuses a piece before any seat', async () => {
  const work = tmp();
  const piece = { kind: 'post', platform: 'linkedin', day: '2027-01-06',
    caption: { en: 'See our system.' } };
  const dir = path.join(work, 'pieces', 'demo', 'o1');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'p1.json'), JSON.stringify(piece));
  const nobody = () => { throw new Error('no seat may be asked'); };
  const seams = socialSeams({ agents: { seat: nobody, repair: nobody },
    pictures: nobody,
    briefOf: async () => ({}), base: work, jobsRoot: path.join(work,
      'jobs'), platform: 'linkedin', job: () => 'INT-wish',
    wishFaults: async (_c, _o, w) => wishFaults([SEE], w) });
  const got = await seams.senior('demo', 'o1', { id: 'p1', kind: 'post',
    caption: piece.caption, files: [] });
  assert.equal(got.ok, false);
  assert.match(got.reasons[0], /Never use see/);
});

test('a concept that breaks a wish is not ready to be drawn', () => {
  const folder = tmp();
  const dir = path.join(folder, 'service', 'client-wishes');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'demo.json'), JSON.stringify({
    value: { version: 1, wishes: [SEE], facts: [] } }));
  process.env.MARKETING_SERVICE_FOLDER = folder;
  const order = { client: 'demo' };
  assert.equal(standingFaults({ headline: 'See it' }, order).length, 1);
  assert.deepEqual(standingFaults({ headline: 'Watch it' }, order), []);
});
