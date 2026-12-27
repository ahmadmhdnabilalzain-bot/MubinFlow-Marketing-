// One refused build can leave a row for each seat at fault. Only the
// builder's row buys the new build, so every other row says so: an answer
// there is never without effect unawares.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { rowFiled } from './lib/build-release.mjs';

const row = (seat) => ({ kind: 'held', order: 'J1', seat,
  matter: `bar-compare/${seat}/1|build|a`, to: 'account-manager',
  why: 'bar-compare is held: the page falls short.' });
const orderOf = (rows) => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lone-')),
    'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1',
    approvals: rows, talks: [] }));
  return file;
};
const whys = (file) => Object.fromEntries(JSON.parse(fs.readFileSync(file))
  .approvals.map((r) => [r.seat, r.why]));

test('a row that buys nothing alone says which one does', () => {
  const file = orderOf([row('web-developer'), row('film-producer')]);
  rowFiled({ file, jobNumber: 'J1' }, 'bar-compare');
  rowFiled({ file, jobNumber: 'J1' }, 'bar-compare');
  const got = whys(file);
  assert.equal(got['web-developer'], row('web-developer').why);
  assert.equal(got['film-producer'], `${row('film-producer').why} The site `
    + 'is built again only once the web-developer\'s row of this build is '
    + 'answered.');
});

test('a row alone is left as it is', () => {
  const file = orderOf([row('film-producer')]);
  rowFiled({ file, jobNumber: 'J1' }, 'bar-compare');
  assert.equal(whys(file)['film-producer'], row('film-producer').why);
});
