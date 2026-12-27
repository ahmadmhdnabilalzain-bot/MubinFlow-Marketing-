// A film seat that gives no answer is no result: no film error that
// sends the writer a paid repair, and no hold. The step throws, and the
// order's clock runs it again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { noAnswer } from './lib/seat-silence.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';

const make = (d) => makeGenFilm({ w: { film: SPOKEN },
  plate: Buffer.from('p'), id: 'p2', d,
  dir: fs.mkdtempSync(path.join(os.tmpdir(), 'silent-film-')) });

for (const seat of ['castVoice', 'portrait', 'compareBar']) {
  test(`a silent ${seat} is thrown on as silence`, async () => {
    const d = { ...fakePorts([]), [seat]: async () => {
      throw noAnswer(`${seat} gave no answer`);
    } };
    await assert.rejects(make(d), { noAnswer: true });
  });
}

test('a door that fails is still the film\'s error', async () => {
  const r = await make({ ...fakePorts([]), castVoice: async () => {
    throw new Error('no voice list');
  } });
  assert.match(r.error, /no voice list/);
});
