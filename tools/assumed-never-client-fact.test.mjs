// LEDGER 5dp, 5dq: an agent may grade its own finding "assumed", but such
// a grade never becomes a fact about the client. The brief (the client's
// facts) and the recommendation (the page they choose from) have no place
// that takes it. SHAPES_ROOT=<folder> checks another copy of the shapes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.env.SHAPES_ROOT
  || path.resolve(import.meta.dirname, '..', 'skills/document-shapes');
const shape = (id) => fs.readFileSync(path.join(ROOT, `${id}.json`), 'utf8');

for (const id of ['client-brief', 'agency-recommendation']) {
  test(`${id} takes nothing "assumed"`, () => {
    assert.doesNotMatch(shape(id), /"assumed"/);
  });
}
