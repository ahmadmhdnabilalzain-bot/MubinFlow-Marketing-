// The abuse guard on a client's words: far above what a person writes,
// refused in plain words past it, never cut.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NAME_MAX, NOTE_MAX, overLong, overName, overNote }
  from './lib/client-bounds.mjs';
import { noteOf, returnSiteDoc } from './lib/site-return.mjs';

test('a long note stands whole; a planted one over the bound is refused',
  () => {
    const said = 'Please change the second section. '.repeat(400).trim();
    assert.equal(noteOf(said), said);
    assert.equal(overNote(said), null);
    const planted = 'x'.repeat(NOTE_MAX + 1);
    assert.match(overNote(planted), /nothing was recorded/);
    assert.match(overName('n'.repeat(NAME_MAX + 1)), /nothing was recorded/);
    assert.deepEqual(overLong({ shots: [{ line: planted }] }, 'film')
      .length, 1);
  });

test('a change request over the bound records nothing', async () => {
  let wrote = false;
  const order = { client: 'c', awaiting: [{ artifact: 'website-copy' }] };
  const deps = { read: () => order, write: () => { wrote = true; } };
  const was = process.exitCode;
  await returnSiteDoc('o.json', 'website-copy',
    { change: 'x'.repeat(NOTE_MAX + 1), by: 'a' }, deps);
  process.exitCode = was;
  assert.equal(wrote, false);
  assert.equal(order.awaiting.length, 1);
});
