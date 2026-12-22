// A fault in a page's short Arabic lines goes back under its own field,
// so the repair can reach it, and the direction mark is code's work.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { engineFieldOf, marked } from './lib/site-arabic-fields.mjs';
import { seatRepaired } from './lib/site-seat.mjs';

const RLM = '\u200F';
const NAME = 'MubinFlow - Marketing';

test('an engine fault keeps the field it was found in', () => {
  assert.equal(engineFieldOf('descriptionAr: latin-start'),
    'descriptionAr');
  assert.equal(engineFieldOf('l7: latin-start'), 'arabic');
});

test('a short line that opens with a Latin name is marked by code', () => {
  const out = marked({ arabic: 'نص', titleAr: `${NAME}: خدمات`,
    descriptionAr: 'نص عربي', ctaLabelAr: 'ابدأ' });
  assert.equal(out.titleAr, `${RLM}${NAME}: خدمات`);
  assert.equal(out.descriptionAr, 'نص عربي');
  assert.deepEqual(marked(out), out);
});

test('a repair that answers a text with an object is not taken', async () => {
  const says = [{ arabic: 'نص', titleAr: '' },
    { arabic: { titleAr: 'x' }, titleAr: 'عنوان' }];
  const ctx = { cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'f-')),
    seat: async () => JSON.stringify(says.shift()) };
  const out = await seatRepaired(ctx, { step: 's', system: '', task: 't' },
    (a) => (a.titleAr ? [] : [{ field: 'titleAr', fault: 'is empty' },
      { field: 'arabic', fault: 'x' }]));
  assert.deepEqual(out, { arabic: 'نص', titleAr: 'عنوان' });
});
