// 4zd: screens on photographed monitors are a step of the picture flow;
// the pictures can be directed anew without a word changing; one line
// carries a carousel from frame to frame.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import './lib/ts-load.mjs';
import { inventedForm, STYLES } from './lib/social-monitor-forms.mjs';
import { ruled, jobTalks } from './lib/had-testkit.mjs';
import { findMonitors, monitored, monitorFaults, TAKES }
  from './lib/social-monitors.mjs';
import { directed, directionFaults, directStep }
  from './lib/social-direct.mjs';
import { pictureSteps } from './lib/social-order-picture.mjs';
import { layoutReasons, leftToDesigner }
  from './lib/social-layout-seam.mjs';
import { carried } from './lib/social-layout.mjs';
const { marketingCheckDoc } = await import(
  '../packages/social-templates/src/index.ts');
const { threadHtml, threadTop } = await import(
  '../packages/social-templates/src/doc/thread.ts');
const { docPage } = await import(
  '../packages/social-templates/src/doc/page.ts');

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const room = (more) => sharp(Buffer.from(`<svg width="1000" height="800"
  xmlns="http://www.w3.org/2000/svg"><rect width="1000" height="800"
  fill="#182033"/>${more}</svg>`)).png().toBuffer();
const lit = (x, y) => `<rect x="${x}" y="${y}" width="240" height="150"
  fill="#eeeeee"/>`;
const TWO = lit(100, 300) + lit(600, 320);
const COVER = `${TWO}<rect x="300" y="420" width="90" height="120" rx="30"
  fill="#3a2a22"/>`;
const PLAN = [{ form: { style: 'classic', title: 'Quotes' } },
  { form: { style: 'ledger', title: 'ERP' } }];

test('four invented systems are four different pictures', async () => {
  const made = await Promise.all(Object.keys(STYLES).map((style) =>
    inventedForm({ style, title: 'System', rows: [['A', '1']] })));
  assert.equal(new Set(made.map((b) => b.toString('base64'))).size, 4);
});

test('a plan of monitors names each screen once and from one maker', () => {
  const desk = [{ id: 'desktop-a', shows: 'a' }];
  assert.deepEqual(monitorFaults(undefined), []);
  assert.deepEqual(monitorFaults([{ screen: 'desktop-a' }, PLAN[0]], desk),
    []);
  assert.match(monitorFaults([{ screen: 'phone' }], desk)[0], /no filed/);
  assert.match(monitorFaults([PLAN[0], PLAN[0]])[0], /no style twice/);
  assert.match(monitorFaults([{}])[0], /either/);
});

test('screens are found inside the boxes a seat names', async () => {
  const see = async () => ({ boxes: [{ x: 0.59, y: 0.39, w: 0.26, h: 0.2 },
    { x: 0.09, y: 0.37, w: 0.26, h: 0.2 }] });
  const found = await findMonitors(await room(TWO), 2, see);
  assert.ok(found[0][0][0] < 110 && found[1][0][0] > 590);
  await assert.rejects(findMonitors(await room(TWO), 2,
    async () => ({ boxes: [], problem: 'a head hides a screen' })), /head/);
});

test('a picture that hides a corner is taken again, never marked by hand',
  async () => {
    const asked = [];
    const make = async (words, n) => (asked.push([words, n]), {
      bytes: await room(n ? TWO : COVER), standIn: false });
    const r = await monitored({ monitors: PLAN, make });
    assert.equal(r.takes, 2);
    assert.match(asked[0][0], /Exactly two computer monitors/);
    assert.match(asked[1][0], /last picture failed because/);
    const bad = await monitored({ monitors: PLAN, make: async () => ({
      bytes: await room(COVER), standIn: false }) });
    assert.equal(bad.standIn, true);
    assert.match(bad.why, new RegExp(`after ${TAKES} takes`));
  });

test('the picture step pins the cover and keeps the blank take for the '
  + 'scenes', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  let ref, made = 0;
  const blank = await room(TWO);
  const w = { kind: 'carousel', picture: 'office', design: { slides: [{}],
    monitors: PLAN } };
  const steps = pictureSteps({ dir: () => tmp, standIns: false,
    make: async () => (made++, { bytes: blank, standIn: false }),
    scenes: async (c, o, x, cover) => { ref = cover; return {}; },
    finish: async (c, o, id, x, r) => ({ art: r.bytes }),
    monitors: async () => ({ desktop: [] }) });
  const r = await steps.pictured('c', 'o', 'p1', w);
  assert.ok(ref.equals(blank) && !r.art.equals(blank));
  await steps.pictured('c', 'o', 'p1', w);
  assert.equal(made, 1, 'a take already paid for is not bought again');
});

test('a scene that stood in is never a finished piece', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const steps = pictureSteps({ dir: () => tmp, standIns: false,
    make: async () => ({ bytes: Buffer.from('p'), standIn: false }),
    scenes: async () => ({ 0: { standIn: true, why: 'covered' } }),
    finish: async () => ({}) });
  await assert.rejects(steps.pictured('c', 'o', 'p1', { kind: 'carousel',
    picture: 'x', design: { slides: [{}] } }), /covered/);
});

const written = { kind: 'carousel', picture: 'old', design: {
  copy: { en: { headline: 'Kept' } }, slides: [
    { en: { headline: 'Two' }, screen: 'broker-home' },
    { en: { headline: 'Three' }, picture: 'old scene' }] } };
const SCENE = 'An invented man at his desk in a warm office, calm light.';

test('directing the pictures changes no word', async () => {
  const answer = { picture: SCENE, monitors: PLAN, thread: 'walk',
    slides: { 3: { picture: SCENE } } };
  const next = directed(written, answer);
  assert.deepEqual(next.design.copy, written.design.copy);
  assert.deepEqual(next.design.slides[0], written.design.slides[0]);
  assert.equal(next.design.slides[1].picture, SCENE);
  assert.equal(next.design.thread, 'walk');
  assert.match(directionFaults({ picture: SCENE,
    slides: { 2: { picture: SCENE } } }, written, []).join(), /no photograph/);
  await assert.rejects(directStep({ w: written, review: ' ', id: 'p1' }),
    /needs its review/);
});

test('the writer\'s monitors reach the picture step, faults in words',
  async () => {
    const w = leftToDesigner({ kind: 'carousel', picture: 'office',
      design: { copy: { en: { headline: 'A' } }, slides: [{
        en: { headline: 'B' }, picture: SCENE, monitors: PLAN }] } });
    assert.deepEqual(w.design.slides[0].monitors, PLAN);
    const why = await layoutReasons({ ...w, design: { ...w.design,
      monitors: [{ screen: 'none' }] } }, ['en'], [], []);
    assert.ok(why.some((x) => /no filed desktop screen/.test(x)), `${why}`);
  });

const frame = (bottom) => ({ ground: 'dark', mark: { corner: 'bottom-start',
  size: 32 }, text: { box: { x: 72, y: 72, w: 900, h: bottom - 72 },
  stack: [{ slot: 'headline', size: 100 }] } });

test('the carried line keeps its band and meets at every edge', () => {
  const doc = (b) => ({ v: 1, thread: 'walk', frames: [frame(b), frame(500),
    frame(600)] });
  const want = { frames: 3, height: 1350, screens: [], photo: true };
  assert.deepEqual(marketingCheckDoc(doc(400), want), []);
  assert.deepEqual(marketingCheckDoc(doc(1270), want), []);
  const PATH = /d="M ([\d.]+) ([\d.]+).*?([\d.]+) ([\d.]+)"/;
  const ends = [0, 1, 2].map((at) => PATH
    .exec(threadHtml({ at, of: 3 }, 1350, '#f7c948', false)).slice(1)
    .map(Number));
  assert.equal(ends[0][2], 1080);
  assert.deepEqual([ends[1][0], ends[1][2]], [0, 1080]);
  assert.ok(ends[2][2] < 1080, 'it comes to rest before the last edge');
  assert.ok(ends[0][1] > 1350 - 50, 'under the name, clear of feet');
  assert.equal(new Set(ends.flatMap((e) => [e[1], e[3]])).size, 1);
  assert.ok(ends[0][1] > threadTop(1350));
});

test('a photograph whose monitor shows our data says so', () => {
  const out = carried({ frames: [{ picture: { source: 'photo' } }] },
    { w: { design: { thread: 'walk', monitors: [{ screen: 'd' }] } },
      desktop: [{ id: 'd', label: 'Example data' }] });
  assert.equal(out.thread, 'walk');
  const html = docPage({ lang: 'en', height: 1350, business: undefined,
    brand: { name: 'N', colours: { ground: '#10151c', ink: '#f4f6f8',
      accent: '#f7c948' } }, copy: { headline: 'H' },
    photo: path.resolve(import.meta.dirname, '..',
      'jobs/mubinflow-social-1/desktop/broker-people.png'),
    frame: { ...frame(500), picture: { ...out.frames[0].picture,
      box: { x: 0, y: 0, w: 10, h: 10 } } } });
  assert.match(html, /class="label"[^>]*>Example data</);
});

const { castAge } = await import('./lib/people-age.mjs');
const { bibleOf, bibleText, viewPrompt, VIEWS } = await import(
  './lib/people-cast.mjs');
const SHEET = 'One adult, in their late twenties, slim, wearing a shirt.';

test('the cast takes its written age, and says one age', () => {
  const scene = 'The owner, a man in his mid-forties, walks the office.';
  const c = { id: 'char-1', dress: 'smart-modest', sheet: SHEET, sex: 'man',
    age: 45 };
  assert.equal(castAge(c, scene), 45);
  const said = bibleText(bibleOf(c, scene));
  assert.match(said, /aged 45/);
  assert.doesNotMatch(said, /twenties/);
  assert.match(viewPrompt(bibleOf(c, scene), VIEWS[0], scene),
    /alone in the frame: nobody else/);
});

test('a cover that stood in is not laid out or given scenes', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  let after = 0;
  const steps = pictureSteps({ dir: () => tmp, standIns: false,
    make: async () => ({ bytes: Buffer.from('p'), standIn: true,
      why: 'the face view was not accepted' }),
    scenes: async () => (after++, {}), finish: async () => (after++, {}) });
  await assert.rejects(steps.pictured('c', 'o', 'p1', { kind: 'carousel',
    picture: 'x', design: { slides: [{}] } }), /face view/);
  assert.equal(after, 0);
});

const { personOf } = await import('./lib/social-scenes.mjs');
const { mendOf } = await import('./lib/social-direct.mjs');

test('the age is written, not read off the scene; a take mends', (t) => {
  const w = { picture: 'The owner, a man aged 50, walks.',
    design: { people: { dress: 'smart-modest' } } };
  assert.equal(personOf(w, { business: 'B', order: 'o' }).age, undefined);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.mkdirSync(path.join(tmp, 'people'));
  fs.writeFileSync(path.join(tmp, 'people', '0123456789ab.png'), 'x');
  const mend = mendOf({ design: { base: '0123456789ab' } }, tmp);
  assert.equal(mend.refs[0].label, 'chosen-take');
  assert.match(mend.words, /keep its composition/);
  assert.deepEqual(mendOf({ design: {} }, tmp), { words: '', refs: [] });
  assert.equal(directed(written, { picture: SCENE }, '0123456789ab')
    .design.base, '0123456789ab');
});

test('a chosen take is a take id with a picture, else none', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.mkdirSync(path.join(tmp, 'job', 'people'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'x.png'), 'outside');
  const said = [];
  for (const base of ['../../x', path.join(tmp, 'x'), 7, ['0'], '',
    'ffffffffffff']) {
    assert.deepEqual(mendOf({ design: { base } }, path.join(tmp, 'job'),
      (m) => said.push(m)), { words: '', refs: [] }, `${base}`);
  }
  assert.equal(said.length, 6);
  assert.match(said[0], /not a take id/);
  assert.match(said[5], /not there/);
});

test('a writer\'s base is dropped; only the kept piece\'s is carried', () => {
  const w = { kind: 'post', design: { copy: { en: { headline: 'A' } },
    base: '../../x' } };
  assert.equal('base' in leftToDesigner(w).design, false);
  assert.equal(leftToDesigner(w, { base: '0123456789ab' }).design.base,
    '0123456789ab');
});

test('a cover scene never names both sexes: the cast is read from it', () => {
  const w = { design: { people: { dress: 'smart-modest' } } };
  const faults = (picture) => directionFaults({ picture }, w, []).join();
  assert.match(faults('The owner, a man aged 50, walks the aisle while a '
    + 'colleague looks up from her chair.'), /name only the main person/);
  assert.doesNotMatch(faults('The owner, a man aged 50, walks the aisle '
    + 'while a colleague looks up from their chair.'), /name only/);
});

const { lockStep, lockedShot, cropAround, CROP } = await import(
  './lib/social-lock.mjs');

const takeOn = async (dir, believed = true) => {
  fs.mkdirSync(path.join(dir, 'people'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'people', '0123456789ab.png'),
    await room(''));
  fs.writeFileSync(path.join(dir, 'people', '0123456789ab.json'),
    JSON.stringify({ verdict: { believed, tells: [] } }));
};

test('a locked take is the cover itself and its man the cast', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  await takeOn(tmp);
  const who = { id: 'char-1', dress: 'smart-modest', sheet: SHEET, age: 50,
    sex: 'man' };
  const ask = async () => ({ text: JSON.stringify({
    head: { x: 0.4, y: 0.3, w: 0.2, h: 0.2 },
    person: { x: 0.35, y: 0.3, w: 0.3, h: 0.6 }, face: 'long face',
    skin: 'olive', signature: 'a mole' }) });
  const w = await lockStep({ w: { picture: 'A man aged 50 walks.',
    design: {} }, dir: tmp, take: '0123456789ab', character: who, ask,
    say: async () => '{"settled":true,"words":"I work from it."}' });
  assert.deepEqual(w.design.lock, { take: '0123456789ab' });
  const filed = JSON.parse(fs.readFileSync(path.join(tmp, 'cast', 'char-1',
    'person.json')));
  assert.equal(filed.bible.signature, 'a mole');
  assert.equal(filed.bible.age, 50);
  const shot = await lockedShot(w, tmp);
  const size = await sharp(shot.bytes).metadata();
  assert.equal(size.width, Math.round(CROP.w * 1000));
  assert.equal(await lockedShot({ design: {} }, tmp), null);
  assert.equal(await lockedShot({ design: { lock: { take: '../x' } } }, tmp,
    () => {}), null);
});

test('only a believed take is locked, its crop inside', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  await takeOn(tmp, false);
  await assert.rejects(lockStep({ w: {}, dir: tmp, take: '0123456789ab' }),
    /believed/);
  await assert.rejects(lockStep({ w: {}, dir: tmp, take: '/etc/x' }),
    /no such take/);
  const c = cropAround({ x: 0.9, y: 0, w: 0.1, h: 0.2 }, 4 / 5, 3,
    { width: 1000, height: 800 });
  assert.ok(c.left + c.width <= 1000 && c.top >= 0);
  assert.ok(Math.abs(c.width / c.height - 0.8) < 0.01);
});

test('a locked cover is never bought again', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const kept = await room('');
  const steps = pictureSteps({ dir: () => tmp, standIns: false,
    make: async () => { throw new Error('bought'); },
    chosen: async () => ({ bytes: kept, blank: kept, standIn: false }),
    finish: async (c, o, id, w, r) => ({ art: r.bytes }) });
  const r = await steps.pictured('c', 'o', 'p1', { kind: 'post',
    picture: 'x', design: {} });
  assert.ok(r.art.equals(kept));
});

const { pinPlan } = await import('./lib/social-monitors.mjs');

test('a locked picture has a covered corner completed, face on', async () => {
  const covered = await room(`${lit(100, 300)}<circle cx="335" cy="440"
    r="45" fill="#2b1d16"/>`);
  const see = async () => ({ boxes: [{ x: 0.09, y: 0.37, w: 0.26, h: 0.2 }],
    problem: 'a head covers a corner' });
  await assert.rejects(findMonitors(covered, 1, see), /head/);
  const [q] = await findMonitors(covered, 1, see, true);
  assert.ok(q[1][0] >= 339 && q[2][1] >= 449, `${q}`);
  const made = await pinPlan(covered, [PLAN[0]], [], see, true);
  const { data } = await sharp(made.bytes).extract({ left: 330, top: 440,
    width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
  assert.ok(data[0] < 80, 'what covers the screen stays on top');
});

const { pinScreens } = await import('./lib/social-pin-screen.mjs');

test('a lit face in front of a screen is never painted over', async () => {
  const photo = await room(`${lit(100, 300)}<circle cx="335" cy="440"
    r="45" fill="#d9a98a"/>`);
  const screen = await room('<rect width="1000" height="800" fill="#0a0"/>');
  const out = await pinScreens(photo, [{ screen,
    corners: [[100, 300], [339, 300], [339, 449], [100, 449]] }]);
  const at = async (left, top) => (await sharp(out).extract({ left, top,
    width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true })).data;
  assert.deepEqual([...await at(320, 430)].slice(0, 3), [217, 169, 138]);
  assert.ok((await at(150, 330))[0] < 40, 'the blank screen is filled');
});

test('a carried carousel stands on one ground', () => {
  const k = { w: { design: { thread: 'walk' } } };
  const doc = { frames: [{ ground: 'dark' }, { ground: 'panel' }] };
  assert.deepEqual(carried(doc, k).frames.map((f) => f.ground),
    ['dark', 'dark']);
  assert.deepEqual(carried(doc, { w: { design: {} } }).frames[1],
    { ground: 'panel' });
});

const { toneStep } = await import('./lib/social-seam.mjs');
const { reworded } = await import('./lib/social-direct.mjs');
const { ownCharacter, ownScenes } = await import('./lib/social-own-scene.mjs');

test('a picture that stops short of the frame is found', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const draw = async (name, body) => {
    fs.writeFileSync(path.join(tmp, name), await room(body));
    return toneStep(path.join(tmp, name));
  };
  assert.equal(await draw('a.png', '<rect y="90" width="1000" '
    + 'height="710" fill="#30384a"/>'), 90);
  assert.equal(await draw('b.png', lit(100, 300)), 0);
});

test('a photograph runs to every edge, laid out as the others', () => {
  const photo = { ground: 'dark', picture: { source: 'photo',
    box: { x: 0, y: 90, w: 1080, h: 1350 } }, text: { stack: [
    { slot: 'kicker', size: 28 }] } };
  const card = { ground: 'panel', picture: { source: 'screen:x' },
    text: { stack: [] } };
  const k = { scenes: { 0: {}, 1: {} }, w: { design: { thread: 'walk' } } };
  const [a, b, c] = carried({ frames: [photo, card, photo] }, k).frames;
  assert.equal(a.picture.box.y, 0);
  assert.equal(a.text.stack[0].size, 40);
  assert.equal(b.picture.source, 'photo');
  assert.deepEqual(b.text, c.text);
});

test('words are set exactly, and nothing else moves', () => {
  const w = reworded(written, { cover: { body: 'One line.' },
    slides: { 3: { body: 'Short.' } } });
  assert.equal(w.design.copy.en.body, 'One line.');
  assert.equal(w.design.copy.en.headline, 'Kept');
  assert.equal(w.design.slides[1].en.body, 'Short.');
  assert.equal(w.picture, written.picture);
  assert.throws(() => reworded(written, { cover: { x: 'y' } }), /words/);
});

test('a screen card becomes a photograph only with our screen', () => {
  const desk = [{ id: 'desktop-a', shows: 'a' }];
  const w = { design: { slides: [{ screen: 'home', en: {} }] } };
  const ask = (m) => directionFaults({ slides: { 2: { picture: SCENE,
    monitors: m } } }, w, desk);
  assert.match(ask([PLAN[0]]).join(), /no photograph/);
  assert.deepEqual(ask([{ screen: 'desktop-a' }]), []);
  const next = directed({ picture: 'old', ...w }, { slides: { 2: {
    picture: SCENE, client: true, monitors: [{ screen: 'desktop-a' }] } } });
  assert.equal(next.picture, 'old');
  assert.equal(next.design.slides[0].own, SCENE);
  assert.equal('screen' in next.design.slides[0], false);
});

test('a client in a frame is cast and seen as their own person', async () => {
  const s = { own: 'A woman aged 38 at home holds a phone.' };
  const who = { business: 'B', order: 'o' };
  const c = ownCharacter(s, who, 3);
  assert.equal(c.age, undefined, 'cast by the seat, not read off words');
  assert.notEqual(c.id, personOf({ design: { people: {
    dress: 'smart-modest' } } }, who).id);
  const said = [];
  const out = await ownScenes({ w: { design: { slides: [{}, s] } }, who,
    keep: (name, what, mk) => mk(), pin: null, doorFor: (x) => ({
      person: async (p) => (said.push(`cast ${p.id}`), { id: p.id }),
      edit: async () => ({ bytes: said.push('scene') }) }) });
  assert.equal(said.length, 2);
  assert.match(said[0], /^cast char-/);
  assert.equal(out[1].standIn, false);
});

const { closeIn } = await import('./lib/social-own-scene.mjs');

test('a small phone is closed in on until it can be read', async () => {
  const far = await room('<rect x="450" y="380" width="100" height="200" '
    + 'fill="#eeeeee"/>');
  const box = { x: 0.45, y: 0.475, w: 0.1, h: 0.25 };
  const [q] = await findMonitors(await closeIn(far, box), 1);
  assert.ok(q[1][0] - q[0][0] > 240, `${q}`);
  assert.ok(q[0][1] > 220, 'room for the headline above it');
});

test('nothing is locked while the maker has no confirmed direction',
  async (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    await takeOn(tmp);
    const ask = async () => ({ text: JSON.stringify({
      head: { x: 0.4, y: 0.3, w: 0.2, h: 0.2 },
      person: { x: 0.35, y: 0.3, w: 0.3, h: 0.6 }, face: 'long face',
      skin: 'olive', signature: 'a mole' }) });
    // never content, and the ruling is not yet had by either side
    const say = async (_role, step) => (step === 'rule'
      ? ruled('Use it.')
      : step === 'have' ? null
        : '{"settled":false,"words":"The signature is unclear."}');
    const who = { id: 'char-1', dress: 'smart-modest', sheet: SHEET,
      age: 50, sex: 'man' };
    await assert.rejects(lockStep({ w: { picture: 'A man aged 50 walks.',
      design: {} }, dir: tmp, take: '0123456789ab', character: who, ask,
    say, talks: jobTalks() }), /nothing is locked/);
    assert.equal(fs.existsSync(path.join(tmp, 'cast', 'char-1',
      'person.json')), false);
  });
