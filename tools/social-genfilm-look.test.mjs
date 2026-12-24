// f-grammar (LEDGER 4vy, row T01): the scenes of a generated film are
// checked and completed with a camera move, a lens and the light before
// any call is paid for; a hollow word is refused in words. Fake doors;
// nothing is sent.
import { wordNotes } from './lib/word-notes.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { bannedIn, lookOf, lookRefusal, looksOf }
  from './lib/social-genfilm-look.mjs';
import { filmRefusal, planShots } from './lib/social-genfilm-plan.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gfl-'));
const SILENT = { shots: [{ scene: 'A tray of loaves on a marble counter',
  seconds: 4 }] };
const shotPrompts = (log) => log.filter((l) => l.name === 'shot')
  .map((l) => l.arg.prompt);

test('a scene with no move, lens or light is completed with all three',
  () => {
    const r = lookOf('A tray of loaves on a marble counter',
      { spoken: false, seconds: 4 });
    assert.deepEqual(r.added, ['move', 'lens', 'light']);
    assert.match(r.text, /Camera: slow push-in, about 1 metre over 4 s/);
    assert.match(r.text, /Lens: 35 mm lens/);
    assert.match(r.text, /Light: soft window light\./);
  });
test('a face holds still: a spoken scene gets a locked-off camera',
  () => {
    const r = lookOf('She greets the camera at the counter',
      { spoken: true, seconds: 4 });
    assert.match(r.text, /Camera: locked-off, the frame does not move/);
    assert.match(r.text, /Lens: 50 mm/);
  });
test('what the writer already named is kept, never overwritten', () => {
  const asked = 'A slow push-in on the loaves, 85 mm lens, in warm '
    + 'window light';
  const r = lookOf(asked);
  assert.deepEqual(r.added, []);
  assert.equal(r.text, `${asked}.`);
  assert.deepEqual(lookOf('Hands knead dough in morning light, '
    + 'locked-off').added, ['lens']);
  assert.match(lookOf('Close-up of the crumb').text, /85 mm lens/);
  assert.match(lookOf('The wide room at dawn').text, /24 mm lens/);
});
test('a hollow word is a note to the reader, not a refusal (5br)', () => {
  const found = bannedIn('A Cinematic, epic loaf; 4K; the words on a '
    + 'sign').map((b) => b.word);
  assert.deepEqual(found.sort(), ['4k', 'cinematic', 'epic',
    'the words']);
  assert.deepEqual(lookRefusal('beautiful loaves'), []);
  assert.ok(wordNotes('beautiful loaves', ['social-content'])
    .some((n) => n.word === 'beautiful' && /filler/.test(n.why)));
  assert.deepEqual(lookRefusal('A tray of loaves in window light'), []);
  const bad = (f) => filmRefusal(f).join(' | ');
  assert.equal(bad({ shots: [{ scene: 'A cinematic tray',
    seconds: 3 }] }), '');
  assert.deepEqual(filmRefusal(SPOKEN), []);
});
test('words that only look like a banned word are not refused', () => {
  assert.deepEqual(bannedIn('A plain counter; perfectly warm; '
    + 'dynamics of steam'), []);
  assert.deepEqual(bannedIn('Epicentre of the bakery, cinematographer '
    + 'absent'), []);
});
test('looksOf completes every planned shot in place and records it',
  async () => {
    const plan = planShots({ shots: [{ scene: 'A tray', seconds: 3 },
      { scene: 'Loaves in window light, locked-off, 35 mm', seconds: 3 }] });
    const seen = [];
    const d = { look: async (scene, o) => { seen.push([scene, o]);
      return { faults: ['film-no-end-state'] }; } };
    await looksOf({ plan, d });
    assert.deepEqual(plan.shots.map((s) => s.look.added),
      [['move', 'lens', 'light'], []]);
    assert.equal(plan.shots[0].look.asked, 'A tray');
    assert.deepEqual(plan.shots[0].look.faults, ['film-no-end-state']);
    assert.equal(seen.length, 2);
    assert.deepEqual(seen[0][1], { seconds: 3 });
  });

test('the shot the door receives carries the completed scene, and '
  + 'the film record names what was added', async () => {
  const log = []; const dir = tmp();
  const r = await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from(
    'plate'), id: 'p5', dir, d: fakePorts(log) });
  assert.equal(r.error, undefined);
  const [spoken, silent] = shotPrompts(log);
  assert.match(spoken, /Camera: locked-off/);
  assert.match(spoken, /Lens: 50 mm/);
  assert.match(silent, /Camera: slow push-in/);
  assert.match(silent, /Light: soft window light/);
  assert.doesNotMatch(spoken + silent, /steady camera/);
  assert.deepEqual(r.shots.map((s) => s.look.added),
    [['move', 'lens', 'light'], ['move', 'lens', 'light']]);
  assert.equal(r.shots[1].look.asked, SPOKEN.shots[1].scene);
});
test('a scene the film lint refuses stops the film before any call '
  + 'is paid for', async () => {
  const log = [];
  const d = { ...fakePorts(log), look: async () => {
    throw new Error('the scene is refused: names a studio property'); } };
  const r = await makeGenFilm({ w: { film: SILENT }, plate: Buffer.from(
    'plate'), id: 'p6', dir: tmp(), d });
  assert.match(r.error, /refused: names a studio property/);
  assert.deepEqual(log, []);
});
test('the lint faults of a completed scene are recorded on the shot, '
  + 'not hidden', async () => {
  const d = { ...fakePorts([]), look: async () => ({
    faults: ['film-no-end-state'] }) };
  const r = await makeGenFilm({ w: { film: SILENT }, plate: Buffer.from(
    'plate'), id: 'p7', dir: tmp(), d });
  assert.deepEqual(r.shots[0].look.faults, ['film-no-end-state']);
});
