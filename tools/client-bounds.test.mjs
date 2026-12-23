// The abuse guard on a client's words: far above what a person writes,
// refused in plain words past it, never cut.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NAME_MAX, NOTE_MAX, overLong, overName, overNote }
  from './lib/client-bounds.mjs';
import { noteOf, returnSiteDoc } from './lib/site-return.mjs';
import { signoffCommand } from './lib/make-signoff.mjs';
import { approveSiteDocs, askDocChange } from './lib/site-client.mjs';
import { factsProblems } from './lib/site-facts.mjs';
import { parseExports } from './lib/web-exports.mjs';
import { filmRefusal } from './lib/social-genfilm-plan.mjs';
import { restyleFaults } from './lib/social-genfilm-restyle.mjs';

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

const LONG = 'x'.repeat(NOTE_MAX + 1);
const NAME = 'n'.repeat(NAME_MAX + 1);

// each file that holds the bound is called itself, so a missing import
// shows here
test('signoff refuses a name over the bound, records nothing', async () => {
  let wrote = false;
  const deps = { read: () => ({}), write: () => { wrote = true; } };
  const was = process.exitCode;
  const said = [];
  const log = console.log;
  console.log = (line) => said.push(line);
  try {
    await signoffCommand('o.json', 'website-copy',
      { typed: 'ok', by: NAME }, deps);
  } finally {
    console.log = log;
    process.exitCode = was;
  }
  // refused for the length, not for the empty order behind it
  assert.match(said.join('\n'), /signoff-long: /);
  assert.equal(wrote, false);
});

test('the client\'s buttons refuse over the bound, in words', async () => {
  const a = await askDocChange('o.json', 'website-copy',
    { note: LONG, by: 'a', shown: {} });
  const b = await approveSiteDocs('o.json',
    { typed: 'ok', by: NAME, shown: {} });
  for (const r of [a, b]) {
    assert.equal(r.code, 'too-long');
    assert.match(r.message, /nothing was recorded/);
  }
});

test('the facts, the export wish and a film refuse over the bound', () => {
  assert.match(factsProblems({ pages: [1], concept: {}, action: 'a',
    whyUs: LONG }).join(' '), /site-facts.whyUs is 20001/);
  assert.throws(() => parseExports(LONG), /nothing was recorded/);
  assert.match(filmRefusal({ shots: [{ scene: LONG, seconds: 4 }] })
    .join(' '), /film.shots.0.scene is 20001/);
  assert.match(restyleFaults({ mode: 'restyle', scene: LONG }, [])
    .join(' '), /film.scene is 20001/);
});
