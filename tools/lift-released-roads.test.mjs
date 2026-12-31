// One story on every road: a "stands" that lifted nothing, released for
// real. The maker gets the finding once; the same piece stays held with
// one row and costs nothing; a changed piece is judged fresh and goes out;
// the refused one never does.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { writerGate } from './lib/arabic-talk.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { handOverProblems, runHandOvers } from './lib/hand-over.mjs';
import { openRows } from './lib/held-rows.mjs';
import { confirmArabic } from './lib/site-arabic-confirm.mjs';
import { confirmEdits } from './lib/site-legal-talk.mjs';
import { atHome } from './lib/talk-home.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { copyReviewProblems } from './lib/copy-review-talk.mjs';
import { reviewPages } from './lib/copy-review.mjs';
import { mediaTalk, reviewTalkFault } from './lib/media-talk.mjs';
import { withBasis } from './lib/judge-basis-testkit.mjs';
import { judgeStep } from './lib/picture-judge.mjs';
import { reading } from './talk-probes/plant.mjs';
import { settleWishes, wishFaults } from './lib/wish-checks.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';

const JOB = 'J-1';
const FINDING = 'The claim "UAE number one" is unproven.';
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'released-'));
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** A road: `run()` -> true where the piece goes out; `asked` every call,
 * `made` the maker's; `change()` hands in a new piece. */
function handOverRoad() {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  const made = { artifact: 'website-copy', role: 'copywriter', round: 1,
    files: ['copy.md'] };
  const signed = (round) => directorSignOff({}, { ...made, round,
    role: 'creative-director' }, { version: round, model: 'stand-in' });
  fs.writeFileSync(path.join(dir, 'copy.md'), FINDING);
  fs.writeFileSync(file, JSON.stringify({ jobNumber: JOB, records: [
    { ...made, kind: 'make' },
    { artifact: 'website-design', role: 'graphic-designer', kind: 'make' },
    signed(1)] }));
  const road = { file, asked: [], made: [], clean: false };
  const ask = async (q) => {
    road.asked.push(q.task);
    if (q.task.includes('Answer the open')) road.made.push(q.task);
    const lift = lifting(q.task, 'claim');
    if (lift) return { text: lift };
    if (q.task.includes('Rule on it')) return { text: ruled('Use it.') };
    if (q.task.includes('"confirmed"')) return { text: had('I have it.') };
    if (q.task.includes('Answer the open')) return { text: 'As it is.' };
    return { text: JSON.stringify({ 'website-copy': { usable: road.clean,
      words: road.clean ? 'I use it.' : FINDING } }) };
  };
  road.run = async () => {
    await runHandOvers(file, { 'job-number': JOB }, { ask });
    return handOverProblems(read(file)).length === 0;
  };
  // a new round of the copy with these words, signed
  road.round = (words, n) => {
    const order = read(file);
    fs.writeFileSync(path.join(dir, 'copy.md'), words);
    order.records.push({ ...made, round: n, kind: 'make' }, signed(n));
    fs.writeFileSync(file, JSON.stringify(order));
  };
  road.change = (n = 0) => {
    const order = read(file);
    fs.writeFileSync(path.join(dir, 'copy.md'), `Bread by six.${n || ''}`);
    order.records.push({ ...made, round: 2 + n, kind: 'make' }, signed(2 + n));
    fs.writeFileSync(file, JSON.stringify(order));
    road.clean = true;
  };
  return road;
}

function gateRoad() {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, `{"orderId":"o1","jobNumber":"${JOB}"}\n`);
  const road = { file, asked: [], made: [], clean: false,
    line: { id: 'h1', en: 'Offer', ar: 'عرض' } };
  const say = async (_role, move, task) => {
    road.asked.push(move);
    if (move === 'mend') road.made.push(task);
    const lift = lifting(task, 'text-arabic');
    if (lift) return lift;
    if (move === 'rule') return ruled('Let it stand.');
    if (move === 'have') return had('I have it.');
    if (move === 'mend') {
      return JSON.stringify({ lines: [{ id: 'h1', ar: 'نص' }] });
    }
    return JSON.stringify(road.clean
      ? { settled: true, words: 'It says it.', open: [] }
      : { settled: false, words: FINDING,
        open: [{ id: 'h1', why: FINDING }] });
  };
  const gate = async (lines) => ({ approved: true,
    lines: lines.map((l) => ({ ...l, ar: `${l.ar} .` })) });
  const through = writerGate(gate, () => ({ writer: 'copywriter', dir, say,
    job: JOB, piece: 'p', order: file }));
  road.run = () => through([road.line]).then(() => true, () => false);
  road.change = (n = '') => {
    road.line = { id: 'h1', en: `New offer ${n}`, ar: `عرض جديد ${n}` };
    road.clean = true;
  };
  return road;
}

function siteRoad() {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, `{"orderId":"o1","jobNumber":"${JOB}"}\n`);
  const road = { file, asked: [], made: [], clean: false, ar: 'عرض' };
  const id = 'pages.0.text.ar.body';
  const seat = async ({ step, task }) => {
    road.asked.push(step);
    if (step.startsWith('arabic-talk-mend')) road.made.push(task);
    const lift = lifting(task, 'text-arabic');
    if (lift) return lift;
    if (step.startsWith('arabic-talk-confirm')) {
      return JSON.stringify(road.clean
        ? { settled: true, words: 'Meant.', open: [] }
        : { settled: false, words: FINDING, open: [{ id, why: FINDING }] });
    }
    if (step.startsWith('arabic-talk-rule')) return ruled('Let it stand.');
    if (step.startsWith('arabic-talk-have')) return had('I have it.');
    if (step.startsWith('arabic-talk-mend')) {
      return JSON.stringify({ lines: [{ id, ar: 'نص' }] });
    }
    return step.startsWith('gloss') ? JSON.stringify(
      { glosses: [{ key: 'home', gloss: 'Offer' }] }) : '{}';
  };
  const ctx = { order: {}, seat, file, jobNumber: JOB,
    pageGate: async (lines) => ({ approved: true, lines }),
    cacheDir: path.join(dir, 'cache') };
  road.run = () => confirmArabic(ctx, { languages: ['en', 'ar'] },
    { pages: [{ path: '/', heading: 'Home',
      text: { en: { body: 'Offer' }, ar: { body: road.ar } } }] })
    .then(() => true, () => false);
  road.change = (n = '') => { road.ar = `عرض جديد ${n}`; road.clean = true; };
  return road;
}

function legalRoad() {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, `{"orderId":"o1","jobNumber":"${JOB}"}\n`);
  const road = { file, asked: [], made: [], clean: false,
    to: 'يحفظ بياناتكم' };
  const seat = async ({ step, task }) => {
    road.asked.push(step);
    const lift = lifting(task, 'law-platform');
    if (lift) return lift;
    if (step === 'talk-legal-read') {
      return JSON.stringify({ verdicts: JSON.parse(task).map(({ id }) => ({
        id, settled: road.clean, words: road.clean ? 'Taken.' : FINDING })) });
    }
    if (step === 'talk-rule') return ruled('Let it stand.');
    if (step.startsWith('talk-have')) return had('I have it.');
    road.made.push(task);
    return JSON.stringify({ to: road.to });
  };
  const ctx = { seat, file, jobNumber: JOB, cacheDir: dir };
  // the order as the step keeps it: read, used and written back
  road.run = async () => {
    ctx.order = read(file);
    const out = await confirmEdits(ctx, {}, [{ page: 'terms', language: 'ar',
      from: 'نص', to: road.to }], () => true).then(() => true, () => false);
    fs.writeFileSync(file, JSON.stringify({ ...read(file), ...ctx.order }));
    return out;
  };
  road.change = (n = '') => {
    road.to = `يحفظ بياناتكم دائما ${n}`;
    road.clean = true;
  };
  return road;
}

const orderAt = (more = {}) => {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: JOB, ...more }));
  return { dir, file };
};
const returned = `The review.\nFindings: ${JSON.stringify({ findings: [
  { finding: FINDING, kind: 'claim' }] })}\nVERDICT: returned`;

function mediaRoad() {
  const { dir, file } = orderAt();
  const take = path.join(dir, 'a.png');
  fs.writeFileSync(take, 'take one');
  const a = { out: path.join(dir, 'r.md'), job: JOB, step: 's', piece: 'p1',
    role: 'creative-director', maker: 'film-editor', media: [take],
    order: file };
  const road = { file, asked: [], made: [], clean: false };
  const say = async (agent, { task }) => {
    road.asked.push(task);
    if (task.includes('Write, in full')) road.made.push(task);
    const lift = lifting(task, 'claim');
    if (lift) return lift;
    if (task.includes('"stands"')) return ruled('It stands.', true);
    if (task.includes('"settled"')) {
      return JSON.stringify({ settled: false, words: FINDING });
    }
    return agent === 'film-editor' && task.includes('Write, in full')
      ? 'A new take.' : had('I have it.');
  };
  road.run = async () => {
    let got;
    for (let i = 0; i < 6; i += 1) {
      got = await mediaTalk({ a, returned: !road.clean, say,
        text: road.clean ? 'Fine now.' : returned });
      if (got.talk?.state === 'confirmed') break;
    }
    return reviewTalkFault(`${road.clean ? 'Fine.' : returned}\n${got.line}`)
      === '';
  };
  road.change = (n = '') => {
    fs.writeFileSync(take, `take two ${n}`);
    road.clean = true;
  };
  return road;
}

function pictureRoad() {
  const STEP = 'website-visuals';
  const { dir, file } = orderAt();
  const png = (n) => {
    const f = path.join(dir, `p${n}.png`);
    fs.writeFileSync(f, `picture ${n}`);
    return f;
  };
  const made = { artifact: STEP, role: 'generation-specialist', kind: 'make',
    round: 1, files: [png(1)], findings: 0, points: [], returns: 0,
    decidedBy: null, done: true, talks: [], orderFileVersion: 1 };
  fs.mkdirSync(path.join(dir, 'docs'));
  fs.writeFileSync(file, JSON.stringify(withBasis(dir, { jobNumber: JOB,
    client: 'c', orderVersion: 1, records: [made],
    signed: ['website-concept'] })));
  const hold = path.join(dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  const road = { file, asked: [], made: [], clean: false };
  let pictures = 1;
  const ask = async ({ task, model }) => {
    road.asked.push(task);
    let text = lifting(task, 'claim') ?? had('I have it.');
    if (task.startsWith('Judge the ')) {
      const v = /^Version: (\w+)$/m.exec(task)[1];
      text = road.clean ? `VERDICT: approved\nVersion: ${v}`
        : `${road.unlisted ? '' : `Findings: ${JSON.stringify({ findings: [{
          finding: FINDING, kind: 'claim' }] })}\n`}VERDICT: changes-asked\n`
          + `Version: ${v}\n- ${FINDING}`;
    } else if (task.startsWith('Rule on this talk')) {
      text = ruled('It stands.', true);
    }
    return { text, model, costUsd: 0, units: { tokensIn: 0, tokensOut: 0 } };
  };
  const make = async (...args) => {
    road.made.push(JSON.stringify(args));
    pictures += 1;
    return { ok: true, records: [{ ...made, files: [png(pictures)] }] };
  };
  const flow = { main: async ([, f, recFile]) => {
    const order = read(f);
    const rec = read(recFile);
    if (rec.kind === 'make') order.records.push(rec);
    else order.signed.push(rec.artifact);
    fs.writeFileSync(f, JSON.stringify(order));
  } };
  road.run = async () => {
    process.env.MF_JUDGING_HOLD_FILE = hold;
    for (let n = 0; n < 6 && !read(file).signed.includes(STEP); n += 1) {
      await judgeStep({ file, step: STEP, flow, jobNumber: JOB, deps: {
        ask: reading(ask), make, jobsRoot: dir,
        loopCfg: { reviewHold: { held: false } } } }).catch(() => {});
    }
    return read(file).signed.includes(STEP);
  };
  road.change = (n = 0) => {
    const order = read(file);
    order.records.push({ ...made, round: 2 + n, files: [png(99 + n)] });
    fs.writeFileSync(file, JSON.stringify(order));
    road.clean = true;
  };
  return road;
}

function wishRoad() {
  const { dir, file } = orderAt();
  const kept = path.join(dir, 'wish-talks.json');
  const SEE = { say: 'Never use see.', ban: ['see'] };
  const road = { file, asked: [], made: [], clean: false,
    caption: 'Come and see it' };
  const say = async (_seat, system, task = '') => {
    road.asked.push(system);
    const lift = lifting(task, 'client-no');
    if (lift) return lift;
    if (system.includes('did not agree')) return ruled('Drop the word.');
    if (system.includes('you have this ruling')) return had('I have it.');
    return JSON.stringify({ settled: true, words: 'I take this piece.' });
  };
  const mend = async (_piece, why) => {
    road.made.push(why.join(' '));
    return { caption: road.caption };
  };
  road.run = async () => {
    const talks = fs.existsSync(kept) ? read(kept).talks : [];
    const save = () => fs.writeFileSync(kept, JSON.stringify({ talks }));
    atHome(talks, { rows: file, job: JOB });
    const held = { talks, save };
    const out = await settleWishes({ caption: road.caption }, { id: 'o1/wish',
      held, say, mend, check: (w) => wishFaults([SEE], w) })
      .then(() => true, () => false);
    save();
    return out;
  };
  road.change = (n = '') => {
    road.caption = `Come and try it ${n}`;
    road.clean = true;
  };
  // this road's finding is the wish it breaks, in the client's own words
  road.says = 'Never use see.';
  return road;
}

function copyReviewRoad() {
  const { dir, file } = orderAt();
  fs.mkdirSync(path.join(dir, 'docs'));
  const kept = path.join(dir, 'docs', 'website-copy-pages-review.json');
  const road = { file, asked: [], made: [], clean: false, text: 'b' };
  const page = () => ({ name: 'B', en: { english: road.text, heading: 'H' } });
  const io = { home: { rows: file, job: JOB },
    ask: async () => (road.clean ? '## B\nSCORE: 95/100\n1. A small thing.'
      : `## B\nSCORE: 71/100\n1. ${FINDING}`),
    rewrite: async (_name, why) => {
      road.made.push(why);
      return page();
    },
    confirm: async (pages, open) => pages.map((p) => `## ${p.name}\n${
      open[p.name].faults.map((_, i) => `${i + 1}: ${road.clean ? 'mended'
        : 'not, the claim is still there'}`).join('\n')}`)
      .join('\n'),
    rule: async (_who, task) => {
      road.asked.push(task);
      return lifting(task, 'claim') ?? ruled('Keep it plain.');
    },
    have: async () => had('I have the ruling.'),
    save: (record) => fs.writeFileSync(kept, JSON.stringify(record)) };
  road.run = async () => {
    for (let i = 0; i < 3; i += 1) {
      const had0 = fs.existsSync(kept) ? read(kept) : {};
      const got = await reviewPages([page()], had0, io).catch(() => null);
      if (got) io.save(got.record);
    }
    return copyReviewProblems(file).length === 0;
  };
  road.change = (n = '') => {
    road.text = `new words ${n}`;
    road.clean = true;
  };
  return road;
}

for (const [name, build] of [['the media review', mediaRoad],
  ['the picture judge', pictureRoad], ['the client wish', wishRoad],
  ['the copy review', copyReviewRoad],
  ['hand-over of the copy', handOverRoad],
  ['the Arabic gate', gateRoad], ['the site copy', siteRoad],
  ['the legal edit', legalRoad]]) {
  test(`released for real: ${name}`, async () => {
    const road = build();
    assert.equal(await road.run(), false, 'held at first');
    const rows = () => openRows(road.file, JOB);
    assert.equal(rows().length, 1, 'one row');
    const { matter } = rows()[0];
    const before = road.made.length;
    await releaseRow(road.file, JOB, { matter, words: 'Write it again.',
      by: 'account-manager' });
    assert.equal(await road.run(), false, 'the refused piece never goes out');
    assert.equal(road.made.length - before, 1,
      'the maker gets the finding once');
    assert.ok(road.made.at(-1)?.includes(road.says ?? 'UAE number one'));
    const paid = road.asked.length;
    assert.equal(await road.run(), false);
    assert.equal(road.asked.length, paid, 'the same piece costs nothing');
    assert.equal(rows().length, 1, 'held with one row');
    road.change();
    assert.equal(await road.run(), true, 'the changed piece goes out');
    assert.equal(rows().length, 0, 'no row is left');
    const after = road.asked.length;
    await road.run();
    assert.equal(road.asked.length, after, 'a third run asks nothing');
  });
}

const ROADS = [['the media review', mediaRoad],
  ['the picture judge', pictureRoad], ['the client wish', wishRoad],
  ['the copy review', copyReviewRoad],
  ['hand-over of the copy', handOverRoad], ['the Arabic gate', gateRoad],
  ['the site copy', siteRoad], ['the legal edit', legalRoad]];

/** `road` held and released once; its open rows. */
async function releasedOnce(road) {
  assert.equal(await road.run(), false, 'held at first');
  const rows = () => openRows(road.file, JOB);
  await releaseRow(road.file, JOB, { matter: rows()[0].matter,
    words: 'Write it again.', by: 'account-manager' });
  return rows;
}

for (const [name, build] of ROADS) {
  test(`released, changed before any run: ${name}`, async () => {
    const road = build();
    const rows = await releasedOnce(road);
    road.change();
    assert.equal(await road.run(), true, 'the changed piece goes out');
    assert.deepEqual(rows().map((r) => r.matter), [], 'no row is left');
  });
  test(`released twice on the same piece: ${name}`, async () => {
    const road = build();
    const rows = await releasedOnce(road);
    assert.equal(await road.run(), false, 'not out after one release');
    const [row] = rows();
    assert.ok(row, 'the row is filed again');
    await releaseRow(road.file, JOB, { matter: row.matter,
      words: 'Try once more.', by: 'account-manager' });
    const made = road.made.length;
    assert.equal(await road.run(), false, 'not out after the second');
    assert.equal(road.made.length - made, 1, 'the maker is asked once more');
    assert.equal(await road.run(), false, 'nor on the run after');
    assert.equal(rows().length, 1, 'held with one row');
    await releaseRow(road.file, JOB, { matter: rows()[0].matter,
      words: 'A third time.', by: 'account-manager' });
    const before = road.made.length;
    assert.equal(await road.run(), false, 'not out after the third');
    assert.equal(road.made.length - before, 1, 'asked once on the third');
    assert.equal(rows().length, 1, 'still one row');
  });
}

/** A new piece that is as bad as the refused one. */
const changeBad = (road) => {
  road.change();
  road.clean = false;
  if (road.says) road.caption = 'Come and see more';
};

for (const [name, build] of ROADS) {
  for (const first of [true, false]) {
    const when = first ? 'after a run' : 'at once';
    test(`changed ${when}, still bad: ${name}`, async () => {
      const road = build();
      const rows = await releasedOnce(road);
      if (first) await road.run();
      changeBad(road);
      assert.equal(await road.run(), false, 'a bad piece never goes out');
      assert.equal(await road.run(), false);
      assert.equal(rows().length, 1,
        JSON.stringify(rows().map((r) => `${r.matter} @ ${r.talk} :
          ${r.why.slice(0, 70)}`)));
    });
  }
}

test('the refused words still on a changed page: held, one row', async () => {
  const road = copyReviewRoad();
  const rows = await releasedOnce(road);
  road.text = 'Still UAE number one, said again';
  road.clean = true;
  assert.equal(await road.run(), false, 'never out');
  assert.equal(await road.run(), false);
  assert.equal(rows().length, 1, JSON.stringify(rows().map((r) => r.matter)));
});

test('a refused page back with other spacing and case: held', async () => {
  const road = copyReviewRoad();
  const rows = await releasedOnce(road);
  road.text = 'B .';
  road.clean = true;
  assert.equal(await road.run(), false, 'never out');
  assert.equal(rows().length, 1, 'one row');
});

for (const [name, build] of ROADS) {
  test(`still bad twice, then clean: ${name}`, async () => {
    const road = build();
    const rows = await releasedOnce(road);
    await road.run();
    for (const n of [1, 2]) {
      road.change(n);
      road.clean = false;
      if (road.says) road.caption = `Come and see more ${n}`;
      assert.equal(await road.run(), false, 'a bad piece never goes out');
    }
    road.change(3);
    assert.equal(await road.run(), true, 'the clean piece goes out');
    assert.deepEqual(rows().map((r) => r.matter), [], 'no row is left');
  });
}

for (const [name, build] of [['the site copy', siteRoad],
  ['the legal edit', legalRoad], ['the Arabic gate', gateRoad]]) {
  test(`the refused piece handed in again stays held: ${name}`, async () => {
    const road = build();
    const first = road.ar ?? road.to ?? road.line;
    const rows = await releasedOnce(road);
    await road.run();
    road.change(1);
    road.clean = false;
    await road.run();
    if (road.ar) road.ar = first;
    else if (road.to) road.to = first;
    else road.line = first;
    assert.equal(await road.run(), false, 'never out unjudged');
    assert.ok(rows().length >= 1, 'and it has a row');
  });
}

test('the refused wish piece back after a clean one: one row, no more buys',
  async () => {
    const road = wishRoad();
    const rows = await releasedOnce(road);
    await road.run();
    road.change();
    assert.equal(await road.run(), true);
    road.caption = 'Come and see it';
    road.clean = false;
    assert.equal(await road.run(), false, 'never out');
    const made = road.made.length;
    for (let i = 0; i < 3; i += 1) assert.equal(await road.run(), false);
    assert.equal(rows().length, 1, 'held with one row');
    assert.equal(road.made.length, made, 'nothing more is bought');
  });

/** The refused words again, one space and a full stop more. */
const RESPACED = [['hand-over of the copy', handOverRoad, (road) => {
  fs.writeFileSync(path.join(path.dirname(road.file), 'copy.md'),
    `${FINDING} .`);
}], ['the Arabic gate', gateRoad, (road) => {
  road.line = { ...road.line, ar: `${road.line.ar} .` };
}], ['the site copy', siteRoad, (road) => { road.ar = `${road.ar} .`; }],
['the legal edit', legalRoad, (road) => { road.to = `${road.to} .`; }]];

for (const [name, build, respace] of RESPACED) {
  test(`the refused words respaced stay held: ${name}`, async () => {
    const road = build();
    const rows = await releasedOnce(road);
    await road.run();
    respace(road);
    road.clean = true;
    const paid = road.asked.length;
    assert.equal(await road.run(), false, 'never out');
    assert.equal(road.asked.length, paid, 'nobody is asked');
    assert.equal(rows().length, 1,
      JSON.stringify(rows().map((r) => r.matter)));
  });
}

/** A corrected figure, handed in after the release: judged, and out. */
const FIGURE = [['hand-over of the copy', handOverRoad, (road, n) => {
  road.change(n);
  fs.writeFileSync(path.join(path.dirname(road.file), 'copy.md'), n);
}], ['the Arabic gate', gateRoad, (road, n) => {
  road.line = { ...road.line, ar: `خصم ${n}` };
}], ['the site copy', siteRoad, (road, n) => { road.ar = `خصم ${n}`; }],
['the legal edit', legalRoad, (road, n) => { road.to = `خصم ${n}`; }]];

for (const [name, build, put] of FIGURE) {
  test(`a corrected figure is judged, not held unasked: ${name}`, async () => {
    const road = build();
    put(road, '1.5');
    road.clean = false;
    const rows = await releasedOnce(road);
    await road.run();
    put(road, '15');
    road.clean = true;
    assert.equal(await road.run(), true, 'judged and out');
    assert.equal(rows().length, 0, 'no row is left');
  });
}

for (const [name, build, respace] of RESPACED.slice(1)) {
  test(`refused again, held, then released: asked, one row: ${name}`,
    async () => {
      const road = build();
      const rows = await releasedOnce(road);
      await road.run();
      respace(road);
      assert.equal(await road.run(), false, 'held, unasked');
      assert.equal(rows().length, 1, 'with one row');
      await releaseRow(road.file, JOB, { matter: rows()[0].matter,
        words: 'Look again.', by: 'account-manager' });
      const made = road.made.length;
      const asked = road.asked.length;
      assert.equal(await road.run(), false, 'never out as refused');
      assert.ok(road.asked.length > asked, 'somebody is asked');
      assert.equal(road.made.length - made, 1, 'the maker, once');
      assert.equal(rows().length, 1, 'still one row');
      road.change(7);
      assert.equal(await road.run(), true, 'a changed piece is judged');
      assert.equal(rows().length, 0, 'and no row is left');
    });
}

for (const [how, words] of [['identical', FINDING],
  ['respaced', `${FINDING} `], ['in capitals', FINDING.toUpperCase()]]) {
  for (const released of [false, true]) {
    test(`hand-over, a new round ${how}${released ? ' after a release'
      : ''}: held, one row, nobody asked`, async () => {
      const road = handOverRoad();
      assert.equal(await road.run(), false);
      const rows = () => openRows(road.file, JOB);
      if (released) {
        await releaseRow(road.file, JOB, { matter: rows()[0].matter,
          words: 'Write it again.', by: 'account-manager' });
        await road.run();
      }
      road.round(words, 2);
      road.clean = true;
      const asked = road.asked.length;
      assert.equal(await road.run(), false, 'never out');
      assert.equal(await road.run(), false);
      assert.equal(road.asked.length, asked, 'nobody is asked');
      assert.equal(rows().length, 1,
        JSON.stringify(rows().map((r) => r.matter)));
      assert.match(rows()[0].why, /same words came back/i);
      road.round('Bread by seven.', 3);
      assert.equal(await road.run(), true, 'new words go out');
      assert.equal(rows().length, 0, 'and no row is left');
    });
  }
}

test('hand-over, the words of a stopped talk again: held, one row, no ask',
  async () => {
    const road = handOverRoad();
    assert.equal(await road.run(), false);
    const order = read(road.file);
    const { lifted, ...talk } = order.talks[0];
    order.talks[0] = { ...talk, stands: false,
      stopped: new Date().toISOString() };
    fs.writeFileSync(road.file, JSON.stringify(order));
    road.round(FINDING, 2);
    road.clean = true;
    const asked = road.asked.length;
    assert.equal(await road.run(), false, 'a stop ends it');
    assert.equal(road.asked.length, asked, 'nobody is asked');
    assert.equal(openRows(road.file, JOB).length, 1, 'one row');
  });

test('a refusal with no listed finding, released: held, one row', async () => {
  const road = pictureRoad();
  road.unlisted = true;
  const rows = await releasedOnce(road);
  assert.equal(await road.run(), false, 'never out');
  assert.equal(await road.run(), false);
  assert.equal(rows().length, 1, JSON.stringify(rows().map((r) => r.matter)));
});
