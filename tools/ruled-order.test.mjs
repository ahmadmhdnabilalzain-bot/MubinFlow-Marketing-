// The one order every road sends a maker (lib/ruled-order.mjs): every
// ruling whole, then the refused work whole, first line to last, in English
// and Arabic, as words, as a page file and as what the maker said.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { orderOf, orderText, REFUSED } from './lib/ruled-order.mjs';

const long = (s) => `${s} `.repeat(150).trim();
const LINES = [long('FIRST line of the work.'),
  long('السطر الأوسط من العمل، كما كُتب.'), long('LAST line. السطر الأخير.')];
const WORK = LINES.join('\n');
const RULINGS = [long('Cut the second panel.'), long('احذف اللوحة الثانية.')];

const talk = (said) => ({ to: 'copywriter', asker: 'creative-director',
  turns: [{ by: 'copywriter', kind: 'answer', text: said },
    ...RULINGS.map((text) => ({ by: 'managing-director', kind: 'ruling',
      text }))] });

const holds = (sent) => {
  for (const part of [...RULINGS, ...LINES]) assert.ok(sent.includes(part));
  assert.ok(sent.indexOf(REFUSED) > sent.indexOf(RULINGS[1]));
};

test('work in words goes whole after every ruling', () => {
  holds(orderText(talk('Done.'), WORK));
});

test('a page goes as its whole code, not as its name', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-')),
    'index.html');
  fs.writeFileSync(file, WORK);
  holds(orderOf(talk('Done.'), { text: 'The page.', files: [file] }));
});

test('what the maker said of the work goes whole', () => {
  holds(orderText(talk(WORK), 'The piece as filed.'));
});

test('a file of the work that is gone is said, never thrown', () => {
  const file = path.join(os.tmpdir(), 'gone-ruled-page.html');
  const sent = orderOf(talk('Done.'), { text: 'The page.', files: [file] });
  assert.match(sent, /gone-ruled-page\.html: the file is missing/);
});
