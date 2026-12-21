// The seat's own section markup: it arranges, code places the words, and
// nothing else can get in.
import assert from 'node:assert/strict';
import test from 'node:test';
import { fillSlots, slotFaults } from './lib/site-build/slots.mjs';

const OK = '<div class="x-grid rv"><header>{{h}}{{lead}}</header>'
  + '<div class="x-side">{{more}}{{list}}</div></div>';
const NODES = [{ k: 'h2', t: 'A <title>' }, { k: 'p', t: 'first' },
  { k: 'p', t: 'second' }, { k: 'li', t: 'one' }];

test('containers and the slots are all a section may hold', () => {
  assert.deepEqual(slotFaults(OK), []);
  const out = fillSlots(OK, NODES, {});
  for (const w of ['A &lt;title&gt;', 'first', 'second', 'one']) {
    assert.equal(out.split(w).length, 2, w);
  }
});

test('a word, an attribute, a script or a hidden class is refused', () => {
  for (const bad of [`${OK}<div>Free</div>`,
    `${OK}<script></script>`, `${OK}<div onclick="x()"></div>`,
    `${OK}<div style="display:none"></div>`,
    `${OK}<div class="hp"></div>`, `${OK}<img src="https://a.ae/x.png">`,
    `${OK}<div>`, `${OK}{{price}}`]) {
    assert.notDeepEqual(slotFaults(bad), [], bad);
  }
});

test('no slot of the copy may be left out or used twice', () => {
  assert.match(slotFaults('<div>{{h}}{{lead}}{{list}}</div>').join(),
    /\{\{more\}\} is missing/);
  assert.match(slotFaults(`${OK}{{h}}`).join(), /\{\{h\}\} twice/);
  assert.match(slotFaults(`${OK}{{screen}}`, null).join(), /needs a screen/);
});
