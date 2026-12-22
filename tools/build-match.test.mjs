// A concept binds the build (LEDGER 4qh): the owner's go keeps the
// preview, the built page's capture is compared with it, and the final
// approval is refused until the comparison says it matches.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  approvedPictures, buildMatchProblems, compareBuild, fileSha, keptFrom,
} from './lib/build-match.mjs';
import { ownerAnswerCommand } from './lib/owner-answer-command.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools', 'visual-flow.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'build-match-'));
const put = (name, text) => {
  const f = path.join(tmp, name);
  fs.writeFileSync(f, text);
  return f;
};
const preview = put('preview.png', 'approved picture');
const page = put('page.png', 'built page');
const doc = { body: { fingerprint: 'f1', previews: [{ concept: 'c-1',
  image: preview, prompt: 'prompt.txt', outcome: 'awaiting-owner' }] } };
const owned = () => ({ judgeBy: 'owner',
  keptPreviews: keptFrom(doc, ['c-1']) });
const ok = { version: '2', by: 'Owner', verdict: 'match' };

const run = (args) => {
  const r = spawnSync(process.execPath, ['--import', 'tsx', tool, ...args],
    { cwd: root, encoding: 'utf8' });
  return r.stdout + r.stderr;
};

const initOwnSite = (order) => run(['init', order, '--job',
  'agency-only', '--stand-in', put('brief.md', '# brief'), '--sector',
  'consultancy', '--client', 'ownsite']);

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
  assert.match(buildMatchProblems(order, 2).join(), /was not compared/);
  order.buildMatch = [await compareBuild(order, page,
    { ...ok, verdict: 'differs', note: 'other hero' })];
  assert.match(buildMatchProblems(order, 2).join(), /differs.*other hero/);
  order.buildMatch.push(await compareBuild(order, page, ok));
  assert.deepEqual(buildMatchProblems(order, 2), []);
  assert.match(buildMatchProblems(order, 3).join(), /was not compared/);
});

test('4qh: a picture changed after the go shuts the approval', async () => {
  const order = owned();
  order.buildMatch = [await compareBuild(order, page, ok)];
  const file = put('moved.png', 'approved picture');
  order.keptPreviews[0].image = file;
  assert.deepEqual(buildMatchProblems(order, 2), []);
  fs.writeFileSync(file, 'another picture');
  assert.match(buildMatchProblems(order, 2).join(), /gone or changed/);
});

test('4qh: an owner order takes only the owner\'s verdict', async () => {
  await assert.rejects(compareBuild(owned(), page, { version: '1' }),
    /judged by its owner/);
});

test('4qh: else the seat compares the two pictures', async () => {
  const order = { keptPreviews: owned().keptPreviews };
  let sent = null;
  const ask = async (a) => { sent = a; return { model: a.model,
    text: '{"verdict":"differs","note":"no headline"}' }; };
  const e = await compareBuild(order, page, { version: '1' },
    { ask, model: 'seat' });
  assert.equal(e.verdict, 'differs');
  assert.deepEqual(sent.files.map((f) => f.name),
    ['approved.png', 'page.png']);
});

test('4qh: a picked card is the approved picture', () => {
  const card = { id: 'card-1', pictureFile: preview,
    picture: fileSha(preview) };
  assert.equal(approvedPictures({ ownerPick: { card } })[0].sha256,
    fileSha(preview));
});

test('4qh: the approve command is shut until build-match passes', () => {
  const order = path.join(tmp, 'order.json');
  initOwnSite(order);
  const o = JSON.parse(fs.readFileSync(order, 'utf8'));
  fs.writeFileSync(order, JSON.stringify({ ...o, ...owned() }));
  assert.match(run(['approve', order, '--version', '1']),
    /REFUSED build match: version 1 was not compared/);
  assert.match(run(['build-match', order, page, '--version', '1',
    '--by', 'Owner', '--verdict', 'match']), /BUILD-MATCH .*match/);
  assert.doesNotMatch(run(['approve', order, '--version', '1']),
    /build match/);
});
