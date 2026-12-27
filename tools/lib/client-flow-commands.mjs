// The commands that carry the order's talk with the client after the
// intake is signed: an agent's question, the client's answer, the one
// reminder, the business read's open fields as questions, and the
// read-back with its confirmation. Each change is logged in the job's
// history through the store, as `amend` does, and then written to the
// order file; nothing is written by hand. Model calls (the Arabic of a
// question, the read-back seat) go through `deps.ask`, stubbed in tests.
import { waitFile } from './wait-file.mjs';
import fs from 'node:fs';
import {
  answerQuestion, fileQuestion, openQuestions, questionsOf, remindDue,
} from './client-questions.mjs';
import { questionsFromRead } from './client-questions-read.mjs';
import { confirmReadBack, readBack } from './read-back.mjs';
import { logEvent, openMakeHost, refuse } from './make-util.mjs';
import { modelOfAgent }
  from './seat-model.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['client-message', 'client-question', 'arabic-wording'];

const hostLog = async (file, order, actor, what, id, text) => {
  const w = await openMakeHost(file, order);
  try { await logEvent(w, actor, what, undefined, id, text); } finally {
    await w.close();
  }
};

/** The live model call: one metered Sonnet call under the job number. */
export function liveAsk(job, service, send) {
  return async ({ seat, system, task, model, channel, work }) => {
    const { withUsage } = await import('./usage.mjs');
    const { claudeAsk } = await import('./claude-ask.mjs');
    const { chatAsk } = await import('./gen-loop-chat.mjs');
    // a talk to the client is a generation (4ty) that must not stop:
    // the loop, not held; the Opus review waits for the owner's hold
    // the call names its service, or the door refuses it (4tz)
    const talk = chatAsk((a) => withUsage({ actions: ACTIONS,
      job, step: `client-talk-${
      a.step ?? 'ask'}`, role: seat, service }, () => (send ?? claudeAsk)(a)),
    { services: [].concat(service ?? []),
      usage: { job, role: seat, service } });
    // a manager who rules on a talk is asked at its own model, and
    // the caller's own name of the call goes with it
    return talk({ ...(channel ? { channel } : {}),
      ...(work ? { work } : {}),
      model: model ?? modelOfAgent(seat), system, task });
  };
}

/** Arabic for a list of English texts, through `ask`. */
export const translatorOf = (ask) => async (texts) => {
  const r = await ask({ work: 'client-brief', seat: 'account-manager',
    system: 'Translate each '
    + 'English text into Modern Standard Arabic for a UAE business owner. '
    + 'Answer with a JSON array of strings, same order, nothing else.',
  task: JSON.stringify(texts) });
  const m = /\[[\s\S]*\]/.exec(r.text);
  try { return m ? JSON.parse(m[0]) : []; } catch { return []; }
};

const jsonOf = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** Files each question in `qs` on the order and logs it; returns the
 * order and the ids filed (a repeat of an open question is not new). */
export async function fileAll(file, order, qs, deps) {
  let cur = order;
  const filed = [];
  for (const q of qs) {
    const r = await fileQuestion(cur, q, deps);
    if (r.problems) return { problems: r.problems };
    if (r.duplicate) continue;
    cur = r.order;
    filed.push(r.entry.id);
    await (deps.log ?? hostLog)(file, cur, { kind: 'agent', id: q.by },
      'client-question', `${r.entry.id}-filed`, `${q.by} filed ${r.entry.id}`
      + `${q.blocking ? ' (blocking ' + r.entry.needs.join(', ') + ')' : ''}`
      + ' for the client, queued in both languages');
  }
  return { order: cur, filed };
}

/** The business read's open fields as questions: for `make` after the
 * read is signed, and for the `read-questions` command. */
export async function questionsFromOrderRead(file, deps) {
  const order = deps.read(file);
  if (!order.businessRead?.file || !fs.existsSync(order.businessRead.file)) {
    return { problems: ['the order has no business read file'] };
  }
  const qs = questionsFromRead(fs.readFileSync(order.businessRead.file,
    'utf8'));
  const r = await fileAll(file, order, qs, deps);
  if (r.problems) return r;
  if (r.filed.length > 0) deps.write(file, r.order);
  return { filed: r.filed, asked: qs.length };
}

const say = (r) => console.log(r);
const withAsk = (opts, deps) => ({ ...deps, ask: deps.ask
  ?? liveAsk(opts['job-number']) });
const needJob = (opts, deps) => (deps.ask || opts['job-number']
  ? [] : ['this call needs --job-number: a model call is metered']);

async function readQuestionsCmd(file, opts, deps) {
  const bad = needJob(opts, deps);
  if (bad.length > 0) return refuse(bad);
  const d = withAsk(opts, deps);
  const r = await questionsFromOrderRead(file, { ...d,
    translate: d.translate ?? translatorOf(d.ask) });
  if (r.problems) return refuse(r.problems);
  say(`QUESTIONS from the business read: ${r.filed.length} filed of `
    + `${r.asked} open fields (${r.filed.join(', ') || 'none new'})`);
}

async function remindCmd(file, order, opts, deps) {
  const r = remindDue(order, opts.now ? new Date(opts.now) : new Date());
  if (r.reminded.length > 0) {
    await (deps.log ?? hostLog)(file, r.order, { kind: 'agent',
      id: 'account-manager' }, 'client-reminder', `reminder-${Date.now()}`,
    `one reminder queued for ${r.reminded.join(', ')}`);
    deps.write(file, r.order);
  }
  say(`REMINDED ${r.reminded.join(', ') || 'none'}`);
}

const listCmd = (order) => say(questionsOf(order).map((q) =>
  `${q.id} [${q.status}${q.blocking ? ', blocking' : ''}] ${q.question.en}`)
  .join('\n') || 'no questions');

/** The dispatch of the client-talk commands from the flow tool. */
export function clientCommand(cmd, file, opts, deps) {
  const order = deps.read(file);
  const table = {
    ask: () => askCmd(file, opts, deps),
    'read-questions': () => readQuestionsCmd(file, opts, deps),
    answer: () => answerCmd(file, order, opts, deps),
    remind: () => remindCmd(file, order, opts, deps),
    readback: () => readBackCmd(file, order, opts, deps),
    'readback-confirm': () => confirmCmd(file, order, opts, deps),
    'brief-arabic': () => briefArabicCmd(file, order, opts, deps),
    questions: () => listCmd(order) };
  return table[cmd]();
}

async function askCmd(file, opts, deps) {
  if (!opts.question || opts.question === true) {
    return refuse(['ask needs --question <question.json>']);
  }
  const bad = needJob(opts, deps);
  const d = withAsk(opts, deps);
  const q = jsonOf(opts.question);
  if ((!q.questionAr || !q.whyAr) && bad.length > 0) return refuse(bad);
  const r = await fileAll(file, deps.read(file), [q], { ...d,
    translate: d.translate ?? translatorOf(d.ask) });
  if (r.problems) return refuse(r.problems);
  deps.write(file, r.order);
  say(`QUESTION ${r.filed.join(', ') || 'already open'} queued for the `
    + 'client in English and Arabic');
}

async function answerCmd(file, order, opts, deps) {
  const r = answerQuestion(order, opts.id, opts.by, { said: opts.said,
    option: opts.option });
  if (r.problems) return refuse(r.problems);
  await (deps.log ?? hostLog)(file, r.order, { kind: 'client', id:
    r.answer.by }, 'client-answer', `${opts.id}-answered`, `${r.answer.by}`
  + ` answered ${opts.id}: recorded verbatim`);
  deps.write(file, r.order);
  say(`ANSWERED ${opts.id}; ${openQuestions(r.order).length} open`);
}

async function readBackCmd(file, order, opts, deps) {
  const bad = needJob(opts, deps);
  if (bad.length > 0) return refuse(bad);
  // the talk is on the order file as it goes: a failed run takes it up
  let r;
  try {
    // the talk's held rows are on the file: a later write keeps them
    const now = () => ({ ...order, approvals: deps.read(file).approvals });
    r = await readBack(order, { ...withAsk(opts, deps), file,
      hold: (readBackTalk) => deps.write(file, { ...now(), readBackTalk }) });
  } catch (e) {
    if (!e.held) throw e;
    return refuse([e.message]);
  }
  if (r.problems) return refuse(r.problems);
  await (deps.log ?? hostLog)(file, r.order, { kind: 'agent',
    id: r.readBack.seat }, 'read-back', `read-back-${r.readBack.status}`,
  `${r.readBack.seat} restated the signed brief: ${r.readBack.status}`
  + ` (${r.readBack.diff.length} fact(s) differ)`);
  deps.write(file, { ...r.order,
    approvals: deps.read(file).approvals });
  say(`READ-BACK ${r.readBack.status}: ${r.readBack.diff.length} fact(s) `
    + `differ, ${r.readBack.faults.length} fault(s)`);
  if (r.readBack.status === 'held') process.exitCode = 1;
}

async function briefArabicCmd(file, order, opts, deps) {
  const bad = needJob(opts, deps);
  if (bad.length > 0) return refuse(bad);
  const wait = (order.awaiting ?? []).find((a) => a.artifact
    === 'client-brief');
  if (!wait) return refuse(['no client brief is waiting for the word']);
  const { readFileSync } = await import('node:fs');
  const { linesOfBody, briefArabic } = await import('./brief-arabic.mjs');
  const doc = JSON.parse(readFileSync(waitFile(file, order, wait.doc),
    'utf8'));
  const names = JSON.parse(readFileSync(new URL(
    '../../org/product-names.json', import.meta.url), 'utf8'));
  // held rows are filed on the order meanwhile: a save keeps them
  const keep = (o) => deps.write(file,
    { ...o, approvals: deps.read(file).approvals });
  const r = await briefArabic(order, linesOfBody(doc.body),
    wait.version ?? 1, { ...withAsk(opts, deps), names, file, keep });
  if (r.problems) return refuse(r.problems);
  if (r.already) return say('BRIEF-ARABIC already drafted and confirmed');
  await (deps.log ?? hostLog)(file, r.order, { kind: 'agent',
    id: r.briefArabic.seat }, 'brief-arabic', 'brief-arabic-drafted',
  'the Arabic draft of the brief is filed, awaiting the Arabic check');
  keep(r.order);
  say('BRIEF-ARABIC drafted: awaiting-arabic-check (the gate is held)');
}

async function confirmCmd(file, order, opts, deps) {
  const { confirmWordOf } = await import('./make-util.mjs');
  const isWord = deps.isWord ?? await confirmWordOf(order);
  const r = confirmReadBack(order, opts.typed, opts.by, isWord);
  if (r.problems) return refuse(r.problems);
  await (deps.log ?? hostLog)(file, r.order, { kind: 'client',
    id: r.order.readBack.confirmedBy }, 'read-back-confirmed',
  'read-back-confirmed', 'the client confirmed the read-back page in '
  + r.order.readBack.confirmedIn);
  deps.write(file, r.order);
  say(`CONFIRMED read-back in ${r.order.readBack.confirmedIn}`);
}
