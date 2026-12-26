// LEDGER 4te, 4sm: the brief has an Arabic version made by a named
// step (the Arabic editor's seat), queued for the held Arabic gate and
// shown as awaiting the check; the Arabic card never shows English as
// final. Copy of the real order in a temp folder; a stub translator.
import { atHome } from './lib/talk-home.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ownerView } from './lib/owner-sign.mjs';
import {
  BRIEF_ARABIC_SEAT, BRIEF_ARABIC_STATUS, arabicDraftProblems,
  briefArabic, currentArabic, linesOfBody,
} from './lib/brief-arabic.mjs';
import { briefTalkProblems, briefWriter, confirmBrief }
  from './lib/brief-arabic-talk.mjs';
import { clientCommand } from './lib/client-flow-commands.mjs';
import { had, ruled, toTalk } from './lib/had-testkit.mjs';
import { atHome } from './lib/talk-home.mjs';

const REAL = new URL('../jobs/fixtures/site-order-awaiting-brief/',
  import.meta.url)
  .pathname;
const NAMES = JSON.parse(fs.readFileSync(new URL(
  '../org/product-names.json', import.meta.url), 'utf8'));

function copyOrder() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'barab-'));
  fs.cpSync(REAL, d, { recursive: true });
  const f = path.join(d, 'order.json');
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  o.awaiting = (o.awaiting ?? []).map((a) => ({ ...a, doc: a.doc
    .replace(/^jobs\/mubinflow-ae-site\//, `${d}/`) }));
  fs.writeFileSync(f, JSON.stringify(o, null, 2));
  return f;
}
const MARK = '\u0645\u0644\u062e\u0635 ';
// a stub seat: Arabic word first, the English line kept for names
const SETTLED = JSON.stringify({ settled: true,
  words: 'Each line says what was meant.', open: [] });
const ask = (seats) => async ({ seat, task }) => {
  seats.push(seat);
  if (seat !== BRIEF_ARABIC_SEAT) return { text: SETTLED };
  return { text: JSON.stringify(JSON.parse(task).map((l) =>
    `${MARK}${l}`)) };
};

test('the Arabic card has no Arabic until the step has run', () => {
  const v = ownerView(copyOrder());
  assert.equal(v.next, 'sign-brief');
  assert.equal(v.brief.ar, null);
});

test('the step drafts through the Arabic seat and queues it', async () => {
  const f = copyOrder();
  const order = JSON.parse(fs.readFileSync(f, 'utf8'));
  const wait = order.awaiting.find((a) => a.artifact === 'client-brief');
  const lines = linesOfBody(JSON.parse(fs.readFileSync(wait.doc,
    'utf8')).body);
  const seats = [];
  const r = await briefArabic(order, lines, wait.version,
    { ask: ask(seats), names: NAMES });
  assert.equal(r.problems, undefined, String(r.problems));
  // the Arabic seat drafts, then the brief's writer reads it once
  assert.deepEqual([...new Set(seats)], [BRIEF_ARABIC_SEAT, briefWriter()]);
  assert.equal(seats.at(-1), briefWriter());
  assert.equal(r.briefArabic.status, BRIEF_ARABIC_STATUS);
  assert.equal(r.order.arabicQueue.at(-1).kind, 'brief-arabic');
  assert.equal(r.order.arabicQueue.at(-1).status, 'queued');
  assert.ok(currentArabic(r.order, lines));
  fs.writeFileSync(f, JSON.stringify(r.order, null, 2));
  // ungated Arabic is not shown (4me): nothing in Arabic, no stand-in
  assert.equal(ownerView(f).brief.ar, null);
  // only after the Arabic gate has passed it
  const passed = { ...r.order, briefArabic: { ...r.order.briefArabic,
    gate: 'passed' } };
  fs.writeFileSync(f, JSON.stringify(passed, null, 2));
  const v = ownerView(f);
  assert.ok(/[\u0600-\u06FF]/.test(v.brief.ar.text));
});

test('an Arabic draft for an older English brief is not shown', async () => {
  const f = copyOrder();
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  o.briefArabic = { status: BRIEF_ARABIC_STATUS, sha: 'old', ar: 'x',
    version: 1, gate: 'passed' };
  fs.writeFileSync(f, JSON.stringify(o, null, 2));
  assert.equal(ownerView(f).brief.ar, null);
});

test('planted: a short, English, renamed or AI draft is refused', () => {
  const en = ['Scope: MubinFlow - Marketing is live', 'Next step'];
  const ok = ['\u0627\u0644\u0646\u0637\u0627\u0642: MubinFlow - Marketing'
    + ' \u0645\u0641\u0639\u0651\u0644', '\u0627\u0644\u062e\u0637\u0648'
    + '\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629'];
  assert.deepEqual(arabicDraftProblems(en, ok), []);
  assert.equal(arabicDraftProblems(en, ok.slice(1)).length, 1);
  assert.ok(arabicDraftProblems(en, ['Scope', ok[1]]).length > 0);
  assert.ok(arabicDraftProblems(en, [ok[1], ok[1]]).some((p) =>
    p.includes('changes the name')));
  assert.ok(arabicDraftProblems(en, [ok[0] + ' AI', ok[1]]).some((p) =>
    p.includes('AI')));
});

test('the command is in the flow and files the draft', async () => {
  const f = copyOrder();
  const writes = [];
  const seats = [];
  await clientCommand('brief-arabic', f, {}, {
    ask: ask(seats), log: async () => {},
    read: (p) => JSON.parse(fs.readFileSync(p, 'utf8')),
    write: (p, o) => writes.push(o) });
  // saved while they talk; the draft is filed only at the end
  assert.equal(writes[0].briefArabic, undefined);
  assert.equal(writes.at(-1).briefArabic.status, BRIEF_ARABIC_STATUS);
});

test('4ta talks: a lost reading keeps the draft; a writer never content'
  + ' goes to the seat above', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const f = copyOrder();
  let order = JSON.parse(fs.readFileSync(f, 'utf8'));
  const lines = ['Scope: MubinFlow - Marketing is live', 'Next step'];
  const calls = [];
  let down = true;
  let takes = 0;
  const seat = async ({ seat: who, system, task }) => {
    calls.push(who);
    if (who === BRIEF_ARABIC_SEAT && task.startsWith('[')) {
      const got = await ask([])({ seat: who, task });
      // only on the ruling is a new text written
      takes += 1;
      // each round brings a new text: the same one twice would hold
      return { text: got.text.replaceAll(MARK,
        system.includes('The ruling, which you follow') ? `${MARK}${MARK}`
          : `${MARK}${'ا'.repeat(takes)} `) };
    }
    if (task.includes(`${MARK}${MARK}`)) {
      return { text:
        '{"settled":true,"putRight":true,"words":"I take it."}' };
    }
    if (who === briefWriter() && task.startsWith('[')) {
      if (down) throw new Error('the writer run failed');
      return { text: JSON.stringify({ settled: false,
        words: 'The next step reads as an order.',
        open: [{ id: 'line-2', why: 'say it as an offer' }] }) };
    }
    assert.match(system, /Rule on this talk|have this ruling/);
    return { text: toTalk(`${system}${task}`,
      'Say the next step as an offer.') };
  };
  const deps = { ask: seat, keep: (o) => { order = o; } };
  // a reading that throws is no answer: asked again, then held
  await assert.rejects(briefArabic(order, lines, 1, deps),
    /gave no answer/);
  assert.equal(calls.filter((c) => c === briefWriter()).length, 3);
  assert.match(briefTalkProblems(order)[0], /not confirmed/);
  assert.equal(currentArabic(order, lines), null);
  down = false;
  calls.length = 0;
  // the clock asks again at 10 minutes
  t.mock.timers.tick(11 * 60_000);
  const r = await briefArabic(order, lines, 1, deps);
  assert.equal(calls[0], briefWriter(), 'the draft is not bought again');
  const [talk] = r.order.talks;
  assert.equal(talk.state, 'confirmed');
  assert.equal(talk.turns.filter((t) => t.kind === 'again').length, 3);
  assert.ok(talk.turns.some((t) => t.kind === 'ruling'));
  assert.equal(r.order.briefArabicDraft, undefined);
  assert.ok(currentArabic(r.order, lines));
});

test('after a no: the maker gets the refused text; writer checks', async () => {
  const bad = `${MARK}refused line`;
  const fresh = `${MARK}changed line`;
  const notes = [];
  const checks = [];
  const run = (takes) => {
    // filed in a job, as the order's road does: a held talk tells there
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-job-'));
    const kept = { talks: atHome([], { dir, job: 'INT-brief' }), open: [] };
    const ar = [bad];
    let last = bad;
    const ask = async ({ system = '', task }) => {
      const t = `${system}${task}`;
      if (/"confirmed"|--- the ruling ---/.test(t)) return { text: had('OK.') };
      if (/"stands"/.test(t)) {
        return { text: ruled('Say the offer only.', false) };
      }
      if (t.includes(fresh)) {
        checks.push(task);
        return { text: JSON.stringify({ settled: takes, putRight: takes,
          words: 'Read it.' }) };
      }
      return { text: JSON.stringify({ settled: false, words: 'Not meant.',
        open: [{ id: 'line-1', why: 'says another thing' }] }) };
    };
    const translate = async (some, note) => {
      notes.push(note);
      // a new text each round; the last is what the ruling is on
      last = `${bad} ${'ا'.repeat(notes.length)}`;
      return { ar: [note.includes('Say the offer only.') ? fresh : last] };
    };
    // the home its real caller gives (brief-arabic.mjs)
    atHome(kept.talks, { on: { jobNumber: 'J1' } });
    return { kept, ar, done: confirmBrief({ id: 'x', lines: ['Offer'], ar,
      kept, ask, translate, save: () => {}, seat: BRIEF_ARABIC_SEAT }) };
  };
  const yes = run(true);
  assert.deepEqual(await yes.done, [fresh]);
  const told = notes.at(-1);
  assert.ok(told.includes('Say the offer only.'), 'the ruling, whole');
  assert.ok(told.includes(`The refused text: ["${bad}`), 'refused text');
  assert.equal(checks.length, 1, 'the writer checks the changed text');
  const no = run(false);
  await assert.rejects(no.done, /brief-arabic:/);
});
