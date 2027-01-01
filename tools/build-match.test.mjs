// A concept binds the build (LEDGER 4qh): the owner's go keeps the
// preview, the command captures the built page itself and compares, and
// the final approval is refused until that very build matches.
import { LIVE } from './lib/website-order.mjs';
import './lib/open-hold-for-tests.mjs';
import { barPassed } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  approvedPictures, buildMatchProblems, fileSha, keptFrom, releaseProblems,
} from './lib/build-match.mjs';
import { buildRecordOf } from './lib/build-folder.mjs';
import { compareBuild } from './lib/build-match-compare.mjs';
import { buildMatchCommand } from './lib/build-match-command.mjs';
import { pictureFingerprint } from './lib/card-pick.mjs';
import { ownerAnswerCommand } from './lib/owner-answer-command.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools', 'visual-flow.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'build-match-'));
const put = (name, text) => {
  const f = path.join(tmp, name);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
  return f;
};
const preview = put('preview.png', 'approved picture');
const PAGE = '<!doctype html><html lang="en"><title>Built</title>'
  + '<body><h1>Built page</h1></body></html>';
put('build/index.html', PAGE);
const orderFile = path.join(tmp, 'order.json');
const built = { artifact: 'website-build', buildDir: 'build' };
const doc = { body: { fingerprint: 'f1', previews: [{ concept: 'c-1',
  image: preview, prompt: 'prompt.txt', outcome: 'awaiting-owner' }] } };
// the approved headline, on file as a real order holds it
const headlines = { artifact: 'concept-preview', files: [put('concepts.json',
  JSON.stringify({ body: { previews: [{ concept: 'c-1',
    headline: 'Built page' }] } }))] };
const owned = () => ({ judgeBy: 'owner', records: [built, headlines],
  keptPreviews: keptFrom(doc, ['c-1']) });
const ok = { version: '2', by: 'Owner', verdict: 'match' };
const shot = (_dir, to) => {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, 'built page picture');
};
const compare = (order, opts, deps) =>
  compareBuild(order, orderFile, opts, { capture: shot, ...deps });
// the sector comparison (5af) is on file: these tests are of the match
const passed = (order, v = 2) => barPassed(order, v, orderFile);
const problems = (order, v = 2) => buildMatchProblems(passed(order, v), v,
  orderFile).join();

const run = (args) => {
  const r = spawnSync(process.execPath, ['--import', 'tsx', tool, ...args],
    { cwd: root, encoding: 'utf8' });
  return r.stdout + r.stderr;
};

const initOwnSite = (order) => run(['init', order, '--job',
  'agency-only', '--stand-in', put('brief.md', '# brief'), '--sector',
  'consultancy', '--client', 'ownsite', '--languages', 'en,ar']);

test('4qh: the go keeps the picked preview, file and fingerprint', () => {
  const [kept] = keptFrom(doc, ['c-1']);
  assert.equal(kept.sha256, fileSha(preview));
  assert.equal(kept.prompt, 'prompt.txt');
  assert.deepEqual(keptFrom(doc, ['c-2']), []);
});

test('4qh: the owner-answer pick writes the kept preview on the order',
  async () => {
    const dir = fs.mkdtempSync(path.join(tmp, 'o-'));
    const docFile = path.join(dir, 'concept-preview.json');
    fs.writeFileSync(docFile, JSON.stringify(doc));
    const file = path.join(dir, 'order.json');
    initOwnSite(file);
    const order = { ...JSON.parse(fs.readFileSync(file, 'utf8')),
      judgeBy: 'owner',
      records: [{ artifact: 'concept-preview', files: [docFile] }] };
    const answers = put('answers.json', JSON.stringify({ answers: [
      { concept: 'c-1', decision: 'pick' }] }));
    let written = null;
    await ownerAnswerCommand(file,
      { by: 'Owner', answers }, { read: () => order,
        write: (_f, o) => { written = o; } });
    assert.equal(written.keptPreviews[0].sha256, fileSha(preview));
  });

test('4qh: an uncompared or differing build version is refused', async () => {
  const order = owned();
  assert.match(problems(order), /was not compared/);
  order.buildMatch = [await compare(order,
    { ...ok, verdict: 'differs', note: 'other hero' })];
  assert.match(problems(order), /differs.*other hero/);
  order.buildMatch.push(await compare(order, ok));
  assert.equal(problems(order), '');
  assert.match(problems(order, 3), /was not compared/);
});

test('4qh: a build changed after the comparison is refused', async () => {
  const order = owned();
  order.buildMatch = [await compare(order, ok)];
  put('build/extra.css', 'body{}');
  assert.match(problems(order), /changed or is gone since/);
  fs.rmSync(path.join(tmp, 'build', 'extra.css'));
  assert.equal(problems(order), '');
});

test('4qh: the approved picture cannot stand in for the page', async () => {
  const copy = (_dir, to) => fs.copyFileSync(preview, to);
  await assert.rejects(compare(owned(), ok, { capture: copy }),
    /is the approved picture itself/);
});

test('4qh: no built page, no comparison', async () => {
  await assert.rejects(compare({ ...owned(), records: [] }, ok),
    /no built page/);
});

test('4qh: a picture changed after the go shuts the approval', async () => {
  const order = owned();
  order.buildMatch = [await compare(order, ok)];
  const file = put('moved.png', 'approved picture');
  order.keptPreviews[0].image = file;
  assert.equal(problems(order), '');
  fs.writeFileSync(file, 'another picture');
  assert.match(problems(order), /gone or changed/);
});

test('4qh: a lost picture record is refused; no pictures passes', () => {
  for (const trace of [{ conceptPath: 'cards' }, { ownerPick: {} },
    { records: [{ artifact: 'website-concept' }] }]) {
    assert.match(problems(trace), /holds no approved one/);
  }
  assert.match(buildMatchProblems({}, 1, orderFile, { pictured: true })
    .join(), /holds no approved one/);
  assert.equal(problems({ records: [built] }), '');
});

test('4qh: an owner order takes only the owner\'s verdict', async () => {
  await assert.rejects(compare(owned(), { version: '1' }),
    /judged by its owner.*Compare .*preview\.png with .*v1\.png/);
});

test('4qh: else the seat compares the two pictures', async () => {
  const order = { ...owned(), judgeBy: undefined };
  let sent = null;
  const ask = async (a) => { sent = a; return { model: a.model,
    text: '{"verdict":"differs","note":"no headline"}' }; };
  const e = await compare(order, { version: '1' }, { ask, model: 'seat' });
  assert.equal(e.verdict, 'differs');
  assert.deepEqual(sent.files.map((f) => f.name),
    ['approved.png', 'page.png']);
});

test('4qh: the card pick of a real order is the same fingerprint', () => {
  const real = JSON.parse(fs.readFileSync(path.join(root, LIVE,
    'order.json'), 'utf8'));
  const [p] = approvedPictures(real);
  assert.equal(pictureFingerprint(path.join(root, p.image)), p.sha256);
  assert.equal(fileSha(path.join(root, p.image)), p.sha256);
  assert.match(problems(real, 1), /version 1 was not compared/);
});

test('4qh: approve is shut until build-match captured the build', () => {
  const dir = fs.mkdtempSync(path.join(tmp, 'cli-'));
  const order = path.join(dir, 'order.json');
  initOwnSite(order);
  const o = JSON.parse(fs.readFileSync(order, 'utf8'));
  fs.mkdirSync(path.join(dir, 'build'));
  fs.writeFileSync(path.join(dir, 'build', 'index.html'), PAGE);
  fs.writeFileSync(order, JSON.stringify({ ...o, ...owned() }));
  assert.match(run(['approve', order, '--version', '1']),
    /REFUSED build match: version 1 was not compared/);
  assert.match(run(['build-match', order, '--version', '1',
    '--by', 'Owner', '--verdict', 'match']), /BUILD-MATCH .*match/);
  assert.ok(fs.existsSync(path.join(dir, 'docs', 'build-match', 'v1.png')));
  assert.doesNotMatch(run(['approve', order, '--version', '1']),
    /build match/);
});

// review: the app delivers its own copy (MARKETING_BUILDS_DIR/<job>)
test('4qh: a delivered copy that differs from the compared build is '
  + 'refused', async () => {
  const order = owned();
  order.buildMatch = [await compare(order, ok)];
  const copy = fs.mkdtempSync(path.join(tmp, 'copy-'));
  fs.copyFileSync(path.join(tmp, 'build', 'index.html'),
    path.join(copy, 'index.html'));
  const held = () => buildMatchProblems(passed(order), 2, orderFile,
    { copy }).join();
  assert.equal(held(), '');
  fs.writeFileSync(path.join(copy, 'index.html'), '<h1>Other page</h1>');
  assert.match(held(), /delivered copy .* differs/);
});

// review: the pictures path records the client's pick as `picks`
test('4qh: once a concept is picked, no other preview can stand in',
  async () => {
    const other = put('other.png', 'a passed preview nobody picked');
    const order = { ...owned(), picks: [{ pick: 'c-1' }],
      keptPreviews: keptFrom({ body: { fingerprint: 'f1', previews: [
        doc.body.previews[0], { concept: 'c-2', image: other }] } },
      ['c-1', 'c-2']) };
    const entry = await compare(order, { ...ok, concept: 'c-2' });
    assert.equal(entry.concept, 'c-1');
  });

// Review follow-on: the version names a build record, a release is
// re-checked against the approved fingerprint, and the judge is also
// shown the phone and the Arabic first screen.
const recorded = (over = {}) => ({ judgeBy: 'owner',
  keptPreviews: keptFrom(doc, ['c-1']),
  records: [{ ...built, finished: 't1', ...over }, headlines] });

test('4qh: --version is tied to the build record', async () => {
  await assert.rejects(compare(recorded({ version: 3 }), ok),
    /version 2 is not the build record's version 3/);
  const two = recorded();
  two.records.push({ ...built, finished: 't2' });
  await assert.rejects(compare(two, { ...ok, version: '1' }),
    /version 1 is older than the build record/);
  const m = await compare(recorded(), ok);
  const rebuilt = { ...recorded({ finished: 't9' }), buildMatch: [m] };
  assert.match(problems(rebuilt), /another build record/);
  assert.equal(problems({ ...recorded(), buildMatch: [m] }), '');
});

test('4qh: a release is refused once the folder is not the approved one',
  async () => {
    const order = recorded();
    order.buildMatch = [await compare(order, ok)];
    // an approval names the build it was given for
    order.approved = { version: 2, stamp: buildRecordOf(order).stamp };
    assert.deepEqual(releaseProblems(passed(order), orderFile), []);
    put('build/extra.css', 'x');
    assert.match(releaseProblems(passed(order), orderFile).join(),
      /changed/);
    fs.rmSync(path.join(tmp, 'build', 'extra.css'));
    assert.match(releaseProblems({ ...order, approved: undefined },
      orderFile).join(), /no approved version/);
    assert.deepEqual(releaseProblems({}, orderFile), []);
  });

test('4qh: the judge sees phone and Arabic beside the approved picture',
  async () => {
    const order = { ...recorded(), judgeBy: undefined };
    let sent;
    const capture = (_d, to) => {
      shot(_d, to);
      const phone = to.replace('.png', '-phone.png');
      fs.writeFileSync(phone, 'phone');
      return { phone, arabic: null };
    };
    const ask = async (a) => { sent = a; return { model: 'm',
      text: '{"verdict":"match","note":"ok"}' }; };
    const m = await compare(order, ok, { capture, ask, model: 'm' });
    assert.deepEqual(sent.files.map((f) => f.name),
      ['approved.png', 'page.png', 'page-phone.png']);
    assert.match(sent.task, /desktop English only/);
    assert.match(m.seen.phone, /^sha256:/);
    assert.equal(m.seen.arabic, null);
  });

test('the build-match command compares one build once', async () => {
  const file = put('again.json', JSON.stringify({ ...owned(),
    judgeBy: undefined, client: 'ownsite', jobNumber: 'J-1',
    languages: ['en'],
    intake: { kind: 'stand-in', file: put('brief.md', '# brief') } }));
  let compared = 0;
  const deps = { capture: shot,
    read: () => JSON.parse(fs.readFileSync(file, 'utf8')),
    write: (_f, o) => fs.writeFileSync(file, JSON.stringify(o)),
    ask: async (a) => {
      if (a.files?.some((f) => f.name === 'approved.png')) compared += 1;
      return { model: 'm', costUsd: 0,
        text: '{"verdict":"match","note":"ok"}' };
    } };
  const run = () => buildMatchCommand(file,
    { version: '1', 'job-number': 'J-1' }, deps);
  await run();
  await run();
  assert.equal(compared, 1, `one build was compared ${compared} times`);
  assert.equal(deps.read().buildMatch.length, 1);
  // the owner keeps another picture: the same build is compared with it
  const next = put('preview-2.png', 'another approved picture');
  const now = deps.read();
  Object.assign(now.keptPreviews[0], { image: next, sha256: fileSha(next) });
  deps.write(file, now);
  await run();
  assert.equal(compared, 2, 'the new picture was never compared');
});

test('a shot rewritten during the ask is filed as the bytes shown',
  async () => {
    const phone = path.join(tmp, 'phone.png');
    const capture = (dir, to) => {
      shot(dir, to);
      fs.writeFileSync(phone, 'phone as shown');
      return { phone };
    };
    const ask = async () => {
      fs.writeFileSync(phone, 'phone rewritten');
      return { model: 'm', text: '{"verdict":"match","note":"n"}' };
    };
    const order = { ...owned(), judgeBy: undefined };
    const got = await compare(order, { version: '2' }, { capture, ask });
    assert.equal(got.seen.phone, `sha256:${crypto.createHash('sha256')
      .update('phone as shown').digest('hex')}`);
  });
