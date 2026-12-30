// A manager's "stands" on a hand-over ends that talk and nothing more:
// a version ruled against stays refused (org/talk-lifts.json: hand-over).
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handOverProblems, handOvers } from './lib/hand-over.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';

const made = (artifact, role) => ({ artifact, role, kind: 'make', round: 1,
  files: ['d.md'] });
const design = made('website-design', 'graphic-designer');
const order = (talks) => ({ talks, records: [design,
  made('website-build', 'web-developer'),
  directorSignOff({}, { ...design, role: 'creative-director' },
    { version: 1, model: 'stand-in' })] });
// a "stands" ends its talk only once two marks said taste (lifted)
const ruled = (id, stands) => ({ id, state: 'confirmed', stands,
  ...(stands && { lifted: true }),
  asker: 'web-developer', to: 'graphic-designer', turns: [
    { by: 'managing-director', kind: 'ruling', text: 'So.' }] });
const ofDesign = (o) => handOverProblems(o)
  .filter((p) => p.includes('website-design'));

test('a "stands" never turns the piece\'s own refusal into a pass', () => {
  const [row] = handOvers(order([])).filter((h) => h.artifact
    === 'website-design');
  const id = `hand-over/website-design@1>${row.reader}`;
  assert.equal(ofDesign(order([])).length, 1, 'held with no talk');
  assert.deepEqual(ofDesign(order([ruled(id, true)])), [],
    'the ruled talk itself is ended');
  // refused once, then ruled to stand on another talk of the same version
  const refused = ruled(`${id}:1`, false);
  assert.equal(ofDesign(order([refused, ruled(id, true)])).length, 1,
    'a later "stands" passed a version ruled against');
});
