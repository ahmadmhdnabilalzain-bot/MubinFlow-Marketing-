// The commands that carry the order's read-back with the client after the
// intake is signed, and the Arabic draft of the brief. Each change is
// logged in the job's history through the store, as `amend` does, and then
// written to the order file; nothing is written by hand. No command asks
// the client a fact (5dq). Model calls go through `deps.ask`.
import { waitFile } from './wait-file.mjs';
import { readBack } from './read-back.mjs';
import { logEvent, openMakeHost, refuse } from './make-util.mjs';
import { modelOfAgent }
  from './seat-model.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['client-message', 'arabic-wording'];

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

const say = (r) => console.log(r);
const withAsk = (opts, deps) => ({ ...deps, ask: deps.ask
  ?? liveAsk(opts['job-number']) });
const needJob = (opts, deps) => (deps.ask || opts['job-number']
  ? [] : ['this call needs --job-number: a model call is metered']);

/** The dispatch of the client-talk commands from the flow tool. */
export function clientCommand(cmd, file, opts, deps) {
  const order = deps.read(file);
  const table = {
    readback: () => readBackCmd(file, order, opts, deps),
    'brief-arabic': () => briefArabicCmd(file, order, opts, deps) };
  return table[cmd]();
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
