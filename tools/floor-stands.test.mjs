// The floor's "stands" asks the two seats like every road: a hard finding
// stays refused with one row, a matter of taste passes with none.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { floorVerdict } from './floor-gate.mjs';
import { askedIfStands, holdRuled, piecePrint }
  from './lib/floor-hold.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { pointedText } from './lib/points-testkit.mjs';
import { passes } from './lib/talk-state.mjs';

const { marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/index.ts');

// words the lists know nothing of: the two seats decide what they are
const TIGHT = 'The space under the headline feels tight.';

async function judged(kind, said = TIGHT, print = 'A') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fl-'));
  process.env.MF_JOBS_ROOT = root;
  const out = path.join(root, 'internal', 'INT-x', 'verdicts',
    'verdict.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  let asked = 0;
  const ask = async (_role, task) => {
    const mark = lifting(task, kind);
    if (mark) {
      asked += 1;
      return mark;
    }
    if (task.includes('"takes"')) return '{"takes":false,"words":"Fine."}';
    return pointedText(task.includes('"confirmed"') ? had('I have it.')
      : ruled('It stands as made.', true));
  };
  const seats = judgeSeats({ job: 'INT-x', ask });
  const a = { out, root, job: 'INT-x', kind: 'logo', subject: 'mark' };
  let talk;
  for (let n = 1; n <= 5 && talk?.state !== 'confirmed'; n += 1) {
    talk = await marketingTalkJudged(talkShelf(path.dirname(out)), {
      id: 'floor:logo', client: 'demo-co', channel: 'floor-judge',
      opener: 'creative-director', answerer: 'web-developer',
      at: new Date(Date.now() + n).toISOString(), open: said, words: said,
      ...(n > 1 ? { mended: 'I looked.' } : {}) }, seats);
    talk = (await askedIfStands({ outcome: 'fail', talk },
      { talks: talkShelf(path.dirname(out)), seats }, print)).talk;
    await holdRuled(a, talk);
  }
  const file = path.join(root, 'internal', 'INT-x', 'people', 'held.json');
  const rows = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  talk = talkShelf(path.dirname(out)).get('floor:logo');
  const shelf = talkShelf(path.dirname(out));
  /** The verdict a later judging of the piece `print` comes to. */
  const again = async (print, outcome = 'pass') => {
    const v = await askedIfStands({ outcome,
      talk: shelf.get('floor:logo') }, { talks: shelf, seats }, print);
    await holdRuled(a, v.talk);
    return { passes: passes(v), rows: fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, 'utf8')) : [] };
  };
  return { talk, rows, asked, again };
}

test('a hard finding let stand: the seats are asked, one row', async () => {
  const { talk, rows, asked } = await judged('defect');
  assert.ok(asked > 0, 'no seat was asked');
  assert.equal(talk.lifted, false);
  assert.equal(passes({ outcome: 'pass', talk }), false);
  assert.equal(rows.length, 1, JSON.stringify(rows));
  assert.match(rows[0].why, /stands/);
});

test('a matter of taste let stand: lifted, no row', async () => {
  const { talk, rows, asked } = await judged('mood');
  assert.ok(asked > 0, 'no seat was asked');
  assert.equal(talk.lifted, true);
  assert.equal(passes({ outcome: 'pass', talk }), true);
  assert.deepEqual(rows, []);
});

test('a finding the lists call hard: refused with one row', async () => {
  const { talk, rows } = await judged('mood', 'The mark is misspelt.');
  assert.equal(talk.lifted, false);
  assert.equal(passes({ outcome: 'pass', talk }), false);
  assert.equal(rows.length, 1, JSON.stringify(rows));
});

test('a new piece that passes ends it; the refused one back stays out',
  async () => {
    const { again } = await judged('defect');
    const same = await again('A');
    assert.equal(same.passes, false);
    assert.equal(same.rows.length, 1);
    const next = await again('B');
    assert.equal(next.passes, true);
    assert.deepEqual(next.rows, []);
    for (let n = 0; n < 2; n += 1) {
      const back = await again('A');
      assert.equal(back.passes, false);
      assert.equal(back.rows.length, 1, JSON.stringify(back.rows));
    }
    assert.equal((await again('C')).passes, true);
  });

const PIC = new URL('../docs/references/owner-heroes/owner-r1.jpg',
  import.meta.url).pathname;
const CRITERIA = ['type', 'colour', 'layout', 'navigation', 'imagery',
  'motion', 'interaction', 'clarity', 'phone', 'originality'];
const SEAT = JSON.parse(fs.readFileSync(new URL('../org/runtime.json',
  import.meta.url), 'utf8')).models['creative-director'];
const capturePage = async (url, out) => {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'd.png'), url);
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({
    video: null, measures: { lcpMs: 1000, loadMs: 900 },
    views: [{ size: 'desktop', pictures: { full: 'd.png' } }] }));
};
/** The floor judge: ours, known by its bytes, scores `ours`. */
const judge = (bytes, ours) => async ({ task, files }) => {
  const out = { reskin: {}, words: 'Ours is weaker.', guidelines: {} };
  // every guideline named is met: the points alone decide
  for (const id of task.match(/[a-z]+(-[a-z0-9]+)+/g) ?? []) {
    out.guidelines[id] = { met: true };
  }
  const mine = files.find((f) => Buffer.from(f.bytes).equals(bytes));
  for (const f of new Set(files.map((x) => x.name[0]))) {
    const n = f === mine?.name[0] ? ours : 6;
    out[f] = Object.fromEntries(CRITERIA.map((c) => [c, n]));
    out.reskin[f] = { yes: false };
  }
  return { text: JSON.stringify(out), costUsd: 0, model: SEAT };
};

/** The real floor verdict on `pic`, beside a talk already weighed. */
async function real(talk, pic, score) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fv-'));
  process.env.MF_JOBS_ROOT = dir;
  process.env.MF_CAPTURE_CACHE = path.join(dir, 'cache');
  const out = path.join(dir, 'v.json');
  talkShelf(dir).put(structuredClone(talk));
  return floorVerdict({ kind: 'pictures', job: 'INT-c', subject: 'c0',
    sector: 'software', round: 1, seed: 3, ours: [pic], out },
  { ensure: async () => {}, capturePage,
    judge: judge(fs.readFileSync(pic), score) });
}

test('the real floor verdict reads every weighed talk, on any bytes',
  async () => {
    const other = path.join(os.tmpdir(), `floor-other-${process.pid}.jpg`);
    fs.writeFileSync(other, Buffer.concat([fs.readFileSync(PIC),
      Buffer.from('x')]));
    for (const kind of ['mood', 'defect']) {
      const { talk } = await judged(kind);
      const id = 'floor:INT-c:pictures:c0';
      const weighed = { ...talk, id, refused: talk.lifted === false
        ? [piecePrint([PIC])] : undefined };
      for (const [pic, score] of [[PIC, 3], [PIC, 9], [other, 9]]) {
        const v = await real(weighed, pic, score);
        const holds = talk.lifted === false && pic === PIC;
        assert.equal(passes(v), score === 9 && !holds,
          `${kind} ${score} ${pic === PIC ? 'same' : 'other'}`);
      }
    }
    fs.rmSync(other);
  });
