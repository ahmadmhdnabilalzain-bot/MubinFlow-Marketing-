// The opening shows a hand-set part of each product screen. A part is set
// for one picture: a screen taken again can be cut through its words, so
// a new picture stops here until someone has looked at the opening.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { plantScreens } from './lib/planted-screens.mjs';

const root = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f));

// the picture each part was looked at with, at 1440 and 390 px; the two
// marketing ones are the planted stand-ins (5do)
const LOOKED_AT = {
  'broker-home': '6dbaef8785df',
  'company-fleet': '60efca1be525',
  'company-medical': 'f756126c124d',
  'client-claims': '7f36799c6903',
  'marketing-content-calendar': 'a03736ef71a1',
  'marketing-concepts': '4f08498873e6',
};

test('every hand-set part was looked at with the filed picture', () => {
  const css = String(read('tools/lib/site-build/stage.css'));
  const set = new Set([...css.matchAll(
    /\.st-stack \[data-screen=([\w-]+)\] img/g)].map((m) => m[1]));
  assert.deepEqual([...set].sort(), Object.keys(LOOKED_AT).sort());
  const order = plantScreens(JSON.parse(
    read(`${LIVE}/order.json`)));
  for (const { id, file } of order.screenAssets) {
    if (!set.has(id)) continue;
    const sha = createHash('sha256').update(read(file)).digest('hex');
    assert.equal(sha.slice(0, 12), LOOKED_AT[id], `${id} is a new picture:`
      + ' look at the opening, then file it here');
  }
});
