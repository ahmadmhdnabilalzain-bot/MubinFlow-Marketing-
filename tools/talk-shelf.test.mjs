// A judges' shelf keeps one file a talk: no two ids ever share one, and
// a talk kept beside a new one is safe from every live id.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { talkShelf } from './lib/talk-shelf.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'shelf-'));
const talk = (id, words) => ({ id, turns: [{ text: words }] });
const said = (shelf, id) => shelf.get(id)?.turns[0].text;

test('a kept talk is no live talk\'s file', () => {
  const shelf = talkShelf(temp());
  shelf.put(talk('f1~1', 'kept'));
  for (const id of ['f1/1', 'f1:1', 'f1_1']) {
    assert.equal(shelf.get(id), undefined, id);
    shelf.put(talk(id, id));
  }
  assert.equal(said(shelf, 'f1~1'), 'kept');
});

test('ids that read alike as a file name never share one', () => {
  const dir = temp();
  const shelf = talkShelf(dir);
  const ids = ['t/1', 't:1', 't_1', 't 1'];
  for (const id of ids) shelf.put(talk(id, id));
  for (const id of ids) assert.equal(said(shelf, id), id, id);
  shelf.put(talk('t:1', 'again'));
  assert.equal(said(shelf, 't:1'), 'again');
  assert.equal(said(shelf, 't/1'), 't/1');
  assert.equal(fs.readdirSync(dir).length, ids.length);
});

test('a file written under the old name is still found by its id', () => {
  const dir = temp();
  fs.writeFileSync(path.join(dir, 'talk-f1_1.json'),
    JSON.stringify(talk('f1~1', 'old')));
  const shelf = talkShelf(dir);
  assert.equal(said(shelf, 'f1~1'), 'old');
  shelf.put(talk('f1~1', 'new'));
  assert.equal(said(shelf, 'f1~1'), 'new');
  assert.equal(fs.readdirSync(dir).length, 1);
  assert.equal(shelf.get('f1/1'), undefined);
});
