// Runs three real roads with one side of the talk never confirming the
// ruling, which lets the work stand. The seats are stand-ins.
import { FOUND } from './refused-testkit.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runWire } from './concept-wire.mjs';
import { EDIT_SYSTEM } from './edit-pass.mjs';
import { comparedWithBar, readBar } from './film-bar.mjs';
import { judgeStep } from './picture-judge.mjs';
import { withBasis } from './judge-basis-testkit.mjs';
import { doneProblems } from './step-loop.mjs';
import { agentSeat } from './talk-seats.mjs';
import { had, ruled } from './had-testkit.mjs';
import { withBasis } from './judge-basis-testkit.mjs';

const REFUSES = JSON.stringify({ confirmed: false, words: 'Which line?' });
const temp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), name));
const answer = (text, model) => ({ text, model, costUsd: 0,
  units: { tokensIn: 0, tokensOut: 0 } });

/** `q`'s seat's word on a ruling, or null where it is asked something
 * else; the seat is told by its own system prompt. */
async function seatsSaying(silent) {
  const ids = ['creative-director', 'copywriter', 'generation-specialist'];
  const seats = new Map();
  for (const id of ids) seats.set((await agentSeat(id)).system, id);
  return (q) => (!q.task.includes('"confirmed"') ? null
    : seats.get(q.system) === silent ? REFUSES : had('I have it.'));
}

/** A stop after far more calls than any of these roads needs. */
function capped(fn) {
  let calls = 0;
  return (...args) => {
    calls += 1;
    if (calls > 60) throw new Error('the calls never end');
    return fn(...args);
  };
}

const five = (lead) => [1, 2, 3, 4, 5].map((n) => ({
  headline: `Bread number ${n} of the morning`, lead,
  buttons: ['Order'], proof: 'Baked here', heroVisual: 'A warm loaf',
  layout: ['hero', 'menu'] }));

function conceptSeats(have) {
  let edits = 0;
  return capped(async (q) => {
    const { system, task, model } = q;
    if (system === EDIT_SYSTEM) {
      edits += 1;
      return answer(JSON.stringify({ concepts: five(`Fresh, ${edits}`)
        .map((d) => ({ ...d, narrow: true, narrowWhy: 'a list' })) }), model);
    }
    let text = have(q) ?? had('I have it.');
    if (task.startsWith('Confirm or not.')) {
      text = JSON.stringify({ settled: false, words: 'give my lead back' });
    } else if (task.startsWith('Rule on this talk')) {
      text = ruled('the edit stands.', true);
    } else if (task.includes('THE COUNCIL')) {
      text = JSON.stringify({ concepts: five('Baked before the city') });
    }
    return answer(text, model);
  });
}

/** The create and edit passes of the concept wire: { error } or { wire }. */
export async function conceptRun(silent) {
  const root = temp('silent-edit-');
  const ctx = { job: 'INT-silent', ownerJudged: true, vision: 'bread',
    leaders: '', study: '', brief: 'a bakery', council: '[]', rules: [],
    facts: {} };
  try {
    const ask = conceptSeats(await seatsSaying(silent));
    return { wire: await runWire({ ask, jobsRoot: root }, ctx,
      { directorLed: false, barRetries: 0 }, { talks: [] }) };
  } catch (error) { return { error };
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

const aspects = (pass) => Object.fromEntries(readBar().aspects.map((a) =>
  [a.id, { pass, seen: pass ? `${a.id} is met` : `${a.id} is missing` }]));

function filmSeats(silent) {
  let captions = false;
  return capped(async (role, step) => {
    if (step === 'have') {
      return role === silent ? REFUSES : had('I have the ruling.');
    }
    if (step === 'rule') return ruled('The film stands.', true);
    captions = !captions;
    return JSON.stringify({ words: 'I change the captions.', captions });
  });
}

/** Five compares that miss the bar, then four that meet it: `went` holds
 * each passing compare that let the film go on. */
export async function filmRun(silent) {
  const dir = temp('silent-film-');
  const out = path.join(dir, 'film.mp4');
  const barSay = filmSeats(silent);
  const went = [];
  for (let n = 1; n <= 9; n += 1) {
    fs.writeFileSync(out, `take ${n}`);
    const d = { compareBar: async () => ({ aspects: aspects(n > 5) }),
      barSay };
    try {
      await comparedWithBar({ out, id: 'p1', dir, d });
      if (n > 5) went.push(n);
    } catch (e) {
      if (!/held/i.test(e.message)) throw e;
    }
  }
  const { talks } = JSON.parse(fs.readFileSync(path.join(dir,
    'p1-bar.json'), 'utf8'));
  fs.rmSync(dir, { recursive: true, force: true });
  return { went, talk: talks.at(-1) };
}

const STEP = 'website-visuals';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

// a small flow with the real step gate
const flow = { main: async ([, file, recFile]) => {
  const order = read(file);
  const rec = read(recFile);
  const bad = doneProblems(rec);
  if (bad.length) return void console.log(`REFUSED ${bad.join('; ')}`);
  if (rec.kind === 'make') order.records.push(rec);
  else order.signed.push(rec.artifact);
  fs.writeFileSync(file, JSON.stringify(order));
} };

function order() {
  const dir = temp('silent-picture-');
  const png = (n) => {
    const f = path.join(dir, `p${n}.png`);
    fs.writeFileSync(f, `picture ${n}`);
    return f;
  };
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', round: 1, files: [png(1)], findings: 0, points: [],
    returns: 0, decidedBy: null, done: true, talks: [],
    orderFileVersion: 1 };
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'docs'));
  fs.writeFileSync(file, JSON.stringify(withBasis(dir, { client: 'c',
    orderVersion: 1, records: [made], signed: ['website-concept'] })));
  return { dir, file, png, made };
}

function pictureSeats(have, seen) {
  return capped(async (q) => {
    const { task, model } = q;
    let text = have(q) ?? had('I have it.');
    if (task.startsWith('Judge the ')) {
      const version = /^Version: (\w+)$/m.exec(task)[1];
      text = `VERDICT: changes-asked\nVersion: ${version}\n- flat light\n${
        FOUND}`;
    } else if (task.startsWith('Rule on this talk')) {
      seen.ruled = true;
      text = ruled('the picture is used.', true);
    }
    return answer(text, model);
  });
}

/** Judges the step six times over: what was signed, and how many pictures
 * were made once the ruling was given. */
export async function pictureRun(silent) {
  const t = order();
  const seen = { ruled: false, after: 0, n: 1 };
  const make = async () => {
    seen.n += 1;
    if (seen.ruled) seen.after += 1;
    return { ok: true, records: [{ ...t.made, files: [t.png(seen.n)] }] };
  };
  const deps = { ask: pictureSeats(await seatsSaying(silent), seen), make,
    jobsRoot: t.dir, loopCfg: { reviewHold: { held: false } } };
  const was = process.env.MF_JUDGING_HOLD_FILE;
  const hold = path.join(t.dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env.MF_JUDGING_HOLD_FILE = hold;
  try {
    for (let n = 0; n < 6; n += 1) {
      await judgeStep({ file: t.file, step: STEP, flow, jobNumber: 'J-1',
        deps }).catch((e) => { if (e.name !== 'TalkHeld') throw e; });
    }
    return { signed: read(t.file).signed, ruled: seen.ruled,
      afterRuling: seen.after };
  } finally {
    if (was === undefined) delete process.env.MF_JUDGING_HOLD_FILE;
    else process.env.MF_JUDGING_HOLD_FILE = was;
    fs.rmSync(t.dir, { recursive: true, force: true });
  }
}
