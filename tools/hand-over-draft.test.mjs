// A seat that works from a draft takes work over like any other: its
// hand-over waits until it says so itself (4sm). Every lifecycle row
// that needs a draft, and the final version when it differs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { draftSay } from './lib/draft-say.mjs';
import { handOverProblems, handOvers } from './lib/hand-over.mjs';
import { loadLifecycle } from './lib/split.mjs';

const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const life = loadLifecycle(process.cwd(), json('org/org.json')).data
  .artifacts;
const producer = Object.fromEntries(json('org/artifacts.json').artifacts
  .map((a) => [a.id, a.producer]));
const rows = Object.entries(life).flatMap(([artifact, r]) => (r.needs ?? [])
  .filter((n) => n.status === 'draft')
  .map((n) => ({ artifact, need: n.artifact })));

const made = (artifact, role, version = 1) => ({ artifact, role,
  kind: 'make', version, files: ['draft.json'] });
const listed = (records) => handOvers({ services: ['website'], records })
  .map((h) => `${h.artifact}@${h.version}>${h.reader}`);

// The floor was 26. Nine draft rows left and one arrived, so it is 18.
// Left with its own removed document:
//  experiment-plan<-optimisation-plan  conversion is not sold
//  ops-review<-status-report           the agency's own review is gone
//  ops-review<-task-log                the agency's own review is gone
//  account-plan<-agency-scorecard      both were the agency's own work
// Kept document, its removed input left:
//  project-plan<-resource-confirmation the agency's own work, gone
//  request-routing<-proposal-draft     the agency's own work, gone
//  work-request<-proposal-draft        the agency's own work, gone
// Kept document, its seat rewired:
//  cro-audit<-performance-report       one job: built pages lead to
//                                      contact or buy; takes no report
//  qa-report<-landing-page-build       no landing page is built apart
// Arrived: qa-report<-website-build    maker is the build's own seat, no
//  hand-over; no road makes it yet, task 4
test('every draft row hands the draft to the seat that uses it', () => {
  assert.ok(rows.length >= 18);
  const missed = rows.filter(({ artifact, need }) => {
    const [from, to] = [producer[need], producer[artifact]];
    return from !== to && !listed([made(need, from), made(artifact, to)])
      .includes(`${need}@1>${to}`);
  }).map((r) => `${r.artifact}<-${r.need}`);
  assert.deepEqual(missed, []);
});

test('a final version that differs from the draft is a new hand-over',
  () => {
    const got = listed([made('concept-cards', 'creative-director'),
      made('card-preview', 'generation-specialist'),
      made('concept-cards', 'creative-director', 2),
      { artifact: 'concept-cards', kind: 'sign-off', verdict: 'approved',
        version: 2 }]);
    assert.ok(got.includes('concept-cards@2>generation-specialist'), got);
  });

// an order holding only the drafts a row needs, each in a file
function orderWith(needs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'draft-'));
  const records = needs.map((need) => {
    const f = path.join(dir, `${need}.json`);
    fs.writeFileSync(f, JSON.stringify({ of: need }));
    return { ...made(need, producer[need]), files: [f] };
  });
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J1',
    services: ['website'], records }));
  return file;
}

const words = (task, more) => JSON.stringify(Object.fromEntries(
  [...task.matchAll(/^## (\S+@\d+)$/gm)]
    .map(([, at]) => [at, { words: `Mine on ${at}.`, wrong: false, ...more }])
    .concat([['own', { wrong: false }]])));
const talksOf = (file) => (json(file).talks ?? [])
  .map((t) => `${t.id} ${t.state}`);

const readers = [...new Set(rows.map((r) => r.artifact))].map((artifact) => (
  { artifact, needs: rows.filter((r) => r.artifact === artifact
    && producer[r.need] !== producer[artifact]).map((r) => r.need) }))
  .filter((r) => r.needs.length);

for (const { artifact, needs } of readers) {
  test(`before ${artifact} is built its maker has the draft`, async () => {
    const file = orderWith(needs);
    const asked = [];
    const seat = async ({ role, task }) => {
      asked.push(role);
      return words(task);
    };
    const held = await draftSay({ file, artifact, seat });
    assert.equal(held, undefined);
    assert.deepEqual(asked, [producer[artifact]]);
    assert.deepEqual(talksOf(file), needs.map((n) =>
      `hand-over/${n}@1>${producer[artifact]} confirmed`));
    await draftSay({ file, artifact, seat });
    assert.equal(asked.length, 1);
    // delivery lists the same hand-overs, each already confirmed
    const mine = listed([...json(file).records,
      made(artifact, producer[artifact])])
      .filter((h) => h.endsWith(`>${producer[artifact]}`));
    assert.equal(mine.length, needs.length);
  });
}

test('a draft its maker owns to be wrong stops the build', async () => {
  const file = orderWith(['creative-brief']);
  const seat = async ({ step, task }) => (step === 'used-answer'
    ? JSON.stringify({ wrong: true, words: 'So it is.' })
    : words(task, { wrong: true }));
  const why = await draftSay({ file, artifact: 'copy-deliverable', seat });
  assert.match(why, /agrees it is wrong: So it is/);
});

test('a draft ruled to be corrected is never built on', async () => {
  const file = orderWith(['creative-brief']);
  const seat = async ({ step, task }) => {
    if (step === 'used-answer') {
      return JSON.stringify({ wrong: false, words: 'It is right.' });
    }
    if (step === 'used-read') {
      return JSON.stringify({ settled: false, words: 'Still wrong.' });
    }
    if (step === 'used-rule') {
      return JSON.stringify({ stands: false, words: 'Correct it.' });
    }
    if (step === 'used-have') {
      return JSON.stringify({ confirmed: true, words: 'I have it.' });
    }
    return words(task, { wrong: true });
  };
  const ask = () => draftSay({ file, artifact: 'copy-deliverable', seat });
  assert.match(await ask(), /ruled .*Correct it/);
  assert.match(await ask(), /ruled .*Correct it/);
  const order = { services: ['website'], records: [...json(file).records,
    made('copy-deliverable', 'copywriter')], talks: json(file).talks };
  assert.ok(handOverProblems(order).some((p) => /copywriter/.test(p)));
});

// a user that confirmed before the doubt is held by it all the same
test('a source refused holds users who had already confirmed', () => {
  const records = [made('creative-brief', 'creative-director'),
    made('copy-deliverable', 'copywriter'),
    made('design-deliverable', 'graphic-designer')];
  const had = (id) => ({ id, state: 'confirmed', turns: [] });
  const doubt = { id: 'hand-over/creative-brief@1>copywriter',
    state: 'answered', turns: [],
    answer: 'creative-director agrees it is wrong: It is.' };
  const talks = [had('hand-over/creative-brief@1>graphic-designer'), doubt];
  const got = handOverProblems({ services: ['website'], records, talks });
  assert.ok(got.some((p) => /graphic-designer .*creative-brief/.test(p)), got);
});
