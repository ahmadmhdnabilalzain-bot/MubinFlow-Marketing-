// A picture that cannot be read is never taken for one that is not there:
// the round must wait, not build without it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { choiceOf, picturesShown } from './lib/change-picture.mjs';

function site(img) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'looks-'));
  const dir = path.join(root, 'build');
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'index.html'),
    `<img src="${img}" alt="hero">`);
  const order = { records: [{ artifact: 'website-build', kind: 'build',
    buildDir: 'build' }] };
  return { dir, order, file: path.join(root, 'order.json') };
}

test('a shown picture that is not there is left out', () => {
  const s = site('gone.png');
  assert.deepEqual(picturesShown(s.order, s.file), []);
});

test('a shown picture that cannot be read throws', () => {
  const s = site('loop.png');
  fs.symlinkSync('loop.png', path.join(s.dir, 'loop.png'));
  assert.throws(() => picturesShown(s.order, s.file), /ELOOP/);
});

test('a fenced choice is taken; a quoted one is none', () => {
  const list = [{ name: 'hero.png' }];
  const good = '{"asks":"pictures","pictures":["hero.png"]}';
  assert.equal(choiceOf(`\`\`\`json\n${good}\n\`\`\``, list).asks,
    'pictures');
  for (const text of [`I could not see the pictures. The form: ${good}`,
    `${good} But I am not sure.`]) {
    assert.equal(choiceOf(text, list), null, text);
  }
});
