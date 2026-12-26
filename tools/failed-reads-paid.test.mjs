// The paid and client-facing state files of the social and picture tools:
// a record that is cut, emptied or unreadable never reads as "none".
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claim, keptFrame, keepFrame, openJobs } from './lib/paid-jobs.mjs';
import { paidOnce } from './lib/social-genfilm-paid.mjs';
import { refusals } from './lib/social-genfilm-refused.mjs';
import { cardFacts } from './lib/card-preview.mjs';
import { commentPorts } from './lib/social-comment-ports.mjs';
import { filesOfOrder } from './lib/social-motion-files.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'paid-read-'));
const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const BROKEN = {
  cut: (f) => put(f, '{"kind":"po'),
  emptied: (f) => put(f, ''),
  unreadable: (f) => {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.symlinkSync(path.basename(f), f);
  },
};
const no = /cannot be read/;

for (const [how, breakIt] of Object.entries(BROKEN)) {
  test(`a paid record that is ${how} is never bought again`, () => {
    const dir = temp();
    breakIt(path.join(dir, 'k.json'));
    assert.throws(() => claim(dir, 'k'), no);
    assert.throws(() => openJobs(dir, 'pod'), no);
    assert.equal(fs.existsSync(path.join(dir, 'k.lock')), false);
  });

  test(`a kept frame whose record is ${how} holds`, () => {
    const dir = temp();
    keepFrame(dir, 'f', Buffer.from('x'), { a: 1 });
    fs.rmSync(path.join(dir, 'frames', 'f.png.json'));
    breakIt(path.join(dir, 'frames', 'f.png.json'));
    assert.throws(() => keptFrame(dir, 'f'), no);
  });

  test(`a film's paid memory that is ${how} holds`, async () => {
    for (const name of ['bought-film.json', 'refused-film.json']) {
      const dir = temp();
      breakIt(path.join(dir, 'paid', name));
      let asked = 0;
      await assert.rejects(async () => paidOnce({ voice: async () => {
        asked += 1;
        return { costUsd: 1 };
      } }, dir).voice({}), no);
      assert.equal(asked, 0);
      const rows = JSON.parse(fs.readFileSync(path.join(dir, 'held.json')));
      assert.deepEqual(rows.map((r) => [r.matter, r.to]),
        [[name, 'account-manager']]);
    }
    const dir = temp();
    breakIt(path.join(dir, 'paid', 'refused-film.json'));
    assert.throws(() => refusals({ dir, id: 'film', entry: () => '' }), no);
  });

  test(`a client's intake or files list that is ${how} holds`, () => {
    const dir = temp();
    const intake = path.join(dir, 'intake.json');
    breakIt(intake);
    assert.throws(() => cardFacts({ intake: { file: intake } }), no);
    const listed = temp();
    breakIt(path.join(listed, 'files', 'c', 'o', 'index.json'));
    assert.throws(() => filesOfOrder(listed, 'c', 'o'), no);
    const base = temp();
    assert.deepEqual(filesOfOrder(base, 'c', 'o'), {});
    const found = fs.readdirSync(base, { recursive: true });
    assert.deepEqual(found.filter((n) => n.endsWith('index.json')), []);
  });
}

test('a comment on a piece that cannot be read is held, not read without it',
  async () => {
    const base = temp();
    put(path.join(base, 'pieces', 'c', 'o', 'p1.json'), '{"cap');
    const row = { client: 'c', order: 'o', piece: 'p1', words: 'change it',
      status: 'unread', tries: 0,
      at: '2026-12-01T08:00:00Z' };
    let asked = 0;
    const records = { list: async () => [{ key: 'c/1', value: row }],
      get: async () => undefined, put: async () => {} };
    const ports = commentPorts({ records, base, briefOf: async () => ({}),
      ask: async () => { asked += 1; return { text: '{}' }; },
      jobsRoot: temp(), jobOf: (o) => o, model: 'stand-in' });
    assert.deepEqual(await ports.comments.readAll('c'), []);
    assert.equal(asked, 0);
    const held = path.join(base, 'pieces', 'c', 'o', 'held.json');
    assert.equal(JSON.parse(fs.readFileSync(held))[0].matter, 'p1.json');
  });
