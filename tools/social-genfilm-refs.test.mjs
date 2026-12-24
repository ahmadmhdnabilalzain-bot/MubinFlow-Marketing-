// f-refs (LEDGER 4vy, rows T03, T04, T05): the generated film holds a
// place and a second character by tagged pictures, a silent shot may end
// on a frame, a person may carry the six anchors. What cannot be sent is
// refused in words before any call. Fake doors; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { filmRefusal, planShots, priceOf }
  from './lib/social-genfilm-plan.mjs';
import { anchorParts, countFault, declared, heldBy, personText }
  from './lib/social-genfilm-refs.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gfr-'));
const GUEST = { look: 'A man in his forties in a plain shirt at a '
  + 'bakery counter', bible: { wardrobe: 'white shirt, grey watch' } };
const THREE = { ...SPOKEN, place: 'the bakery counter and its marble top',
  guest: GUEST, shots: [
    { scene: 'She greets the camera at the counter in morning light',
      seconds: 4, line: 'Fresh from the oven at seven, come by.' },
    { scene: 'The guest and the counter in window light, locked-off',
      seconds: 3, with: ['place', 'guest'] },
    { scene: 'The tray slides across the marble in window light',
      seconds: 3, endsOn: 'speaker' }] };
const bad = (f) => filmRefusal(f).join(' | ');
const shots = (log) => log.filter((l) => l.name === 'shot')
  .map((l) => l.arg);

test('a three-shot ask is planned: tagged pictures, a start frame '
  + 'and an end frame', () => {
  assert.deepEqual(filmRefusal(THREE), []);
  assert.deepEqual(declared(THREE), ['speaker', 'place', 'guest']);
  const p = planShots(THREE);
  assert.deepEqual(p.shots.map((s) => [s.fn, s.start, s.with, s.end]), [
    ['reference-to-video', 'speaker', ['speaker', 'place', 'guest'],
      undefined],
    ['reference-to-video', 'references', ['place', 'guest'], undefined],
    ['image-to-video', 'last-frame', [], 'speaker']]);
  assert.equal(p.guest, true);
  assert.ok(priceOf(p) > priceOf(planShots(SPOKEN)) + 56_000);
});
test('an ask with no references plans as it did', () => {
  const p = planShots(SPOKEN);
  assert.deepEqual(p.shots.map((s) => [s.fn, s.start, s.with]), [
    ['reference-to-video', 'speaker', ['speaker']],
    ['image-to-video', 'last-frame', []]]);
  assert.equal(heldBy(SPOKEN, { scene: 'a' }).length, 0);
});
test('a reference that cannot be used is refused in words, free', () => {
  const one = (s, extra = {}) => ({ ...SPOKEN, ...extra, shots: [
    SPOKEN.shots[0], { scene: 'Loaves in window light', seconds: 3,
      ...s }] });
  assert.match(bad(one({ with: ['place'] })), /declares no place/);
  assert.match(bad(one({ with: ['hero'] })), /with is a list of/);
  assert.match(bad(one({ with: ['speaker', 'speaker'] })), /twice/);
  assert.match(bad(one({ endsOn: 'roof' })), /endsOn is "plate" or/);
  assert.match(bad({ shots: [{ scene: 'a tray', seconds: 3,
    endsOn: 'speaker' }] }), /needs the film's speaker/);
  assert.match(bad(one({ endsOn: 'plate', with: ['speaker'] })),
    /end frame is for a silent shot made from a start frame/);
  assert.match(bad({ ...SPOKEN, shots: [{ ...SPOKEN.shots[0], endsOn:
    'plate' }] }), /end frame is for a silent shot/);
  assert.match(bad({ ...SPOKEN, shots: [{ ...SPOKEN.shots[0], with: [] }] }),
    /a spoken shot holds the speaker/);
  assert.equal(bad(one({}, { place: 'A long bakery counter. '
    .repeat(20) })), '');
  assert.match(bad(one({}, { place: '' })), /place is words/);
  // a genre word is a note to the reader, not a refusal (5br)
  assert.equal(bad(one({}, { place: 'A cinematic counter' })), '');
});
test('a second character is held to the film\'s own rules', () => {
  const g = (guest) => bad({ ...SPOKEN, guest });
  assert.match(g({ look: 'Sheikh Hamdan at the counter' }), /real person/);
  assert.match(g({ look: 'A child at the counter' }), /adults only/);
  assert.match(g({}), /guest is \{ look \}/);
  assert.match(g({ look: 'A man at the counter', bible: { eyes: 'x' } }),
    /"eyes" is not an anchor/);
  assert.match(g({ look: 'A man at the counter', bible: { face: '' } }),
    /guest.bible.face is words/);
  assert.deepEqual(g(GUEST), '');
});
test('a count over the model\'s is refused', () => {
  assert.equal(countFault(3), undefined);
  assert.equal(countFault(50), undefined);
  assert.match(countFault(51), /51 reference pictures: .* at most 50/);
});
test('the six anchors are written once, in a fixed order', () => {
  assert.equal(anchorParts({ wardrobe: 'white shirt', face: 'round, '
    + 'clean-shaven', zzz: 'x' }), 'face: round, clean-shaven; wardrobe: '
    + 'white shirt');
  assert.equal(personText({ look: 'A man at a counter.' }),
    'A man at a counter.');
  assert.equal(personText(GUEST), 'A man in his forties in a plain '
    + 'shirt at a bakery counter. Held anchors: wardrobe: white '
    + 'shirt, grey watch.');
});

test('the film is made with its tagged pictures, its end frame and '
  + 'its second picture checked for one face', async () => {
  const log = []; const dir = tmp();
  const r = await makeGenFilm({ w: { film: THREE }, plate: Buffer.from(
    'plate'), id: 'p8', dir, d: fakePorts(log) });
  assert.equal(r.error, undefined);
  assert.deepEqual(log.map((l) => l.name), ['animatic', 'portrait',
    'faces', 'portrait', 'faces', 'speech', 'seconds', 'shot', 'face',
    'lastFrame',
    'shot', 'lastFrame', 'shot', 'lastFrame', 'join', 'probe', 'sync',
    'face']);
  const [a, b, c] = shots(log);
  assert.equal(a.refs.length, 3);
  assert.deepEqual(a.refs[1], Buffer.from('plate'));
  assert.match(a.prompt, /Image 2 defines the layout and light of the b/);
  assert.match(a.prompt, /Image 3 is the guest: A man in his forties/);
  assert.match(a.prompt, /Image 1 is the speaker: A woman in her/);
  assert.equal(a.start, undefined);
  assert.equal(b.fn, 'reference-to-video');
  assert.equal(b.start, undefined);
  assert.equal(b.refs.length, 2);
  assert.deepEqual(b.refs[0], Buffer.from('plate'));
  assert.match(b.prompt, /^Image 1 defines the layout.*Image 2 is the g/);
  assert.equal(c.fn, 'image-to-video');
  assert.deepEqual(c.start, fs.readFileSync(path.join(dir,
    'p8-s2-last.png')));
  assert.equal(c.end.length > 0, true);
  assert.deepEqual(c.end, fs.readFileSync(path.join(dir, 'p8-speaker.png')));
  assert.deepEqual(r.shots.map((s) => [s.start, s.with, s.end]), [
    ['speaker', ['speaker', 'place', 'guest'], undefined],
    ['references', ['place', 'guest'], undefined],
    ['last-frame', [], 'speaker']]);
  assert.deepEqual(r.guest, { file: 'p8-guest.png' });
  assert.ok(fs.existsSync(path.join(dir, 'p8-guest.png')));
  assert.ok(r.spendUsd > 0.114, String(r.spendUsd));
});
test('a silent shot may end on the order\'s plate picture', async () => {
  const log = [];
  const f = { shots: [{ scene: 'A tray in window light, locked-off',
    seconds: 3, endsOn: 'plate' }, { scene: 'Loaves, locked-off, '
    + 'window light', seconds: 3 }] };
  const r = await makeGenFilm({ w: { film: f }, plate: Buffer.from('PL'),
    id: 'p9', dir: tmp(), d: fakePorts(log) });
  assert.equal(r.error, undefined);
  const [a, b] = shots(log);
  assert.deepEqual(a.end, Buffer.from('PL'));
  assert.deepEqual(a.start, Buffer.from('PL'));
  assert.equal(b.end, undefined);
});
test('a second picture of two faces stops the film before a voice or '
  + 'a shot is paid for', async () => {
  const log = []; let n = 0;
  const d = { ...fakePorts(log), faces: async () => (++n === 2 ? 2 : 1) };
  const r = await makeGenFilm({ w: { film: THREE }, plate: Buffer.from(
    'plate'), id: 'p10', dir: tmp(), d });
  assert.match(r.error, /the guest picture shows 2 faces/);
  const done = log.map((l) => l.name);
  assert.ok(!done.includes('speech'));
  assert.ok(!done.includes('shot'));
});
test('the six anchors reach the prompt of every shot the person is in',
  async () => {
    const log = [];
    const f = { ...SPOKEN, speaker: { ...SPOKEN.speaker,
      bible: { face: 'round face, brown eyes', hair: 'covered by a '
        + 'grey headscarf' } } };
    await makeGenFilm({ w: { film: f }, plate: Buffer.from('p'), id: 'p11',
      dir: tmp(), d: fakePorts(log) });
    assert.ok(shots(log)[0].prompt.includes('Held anchors: face: round '
      + 'face, brown eyes; hair: covered by a grey headscarf.'));
  });
