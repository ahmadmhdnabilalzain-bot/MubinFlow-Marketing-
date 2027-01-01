// What a hand-over does about a seat that gives no answer, and the row its
// talk has (LEDGER 4rd). A silent, throwing or unreadable answer is one
// unanswered ask, filed on the talk: nothing more is asked until the
// clock's time for it (talk-due). One row a talk that is held, gone once
// the talk is over.
import fs from 'node:fs';
import { rowOn, rowsOff } from './held-file.mjs';
import { askUntil } from './talk-ask.mjs';
import { keptRefused, refusedWhy } from './lift-gate.mjs';
import { afterTalk } from './held-join.mjs';
import { dueAfter } from './talk-due.mjs';
import { filed } from './talk-rework.mjs';
import { failedTries, held, reasked, silentHeld }
  from './talk-ruling.mjs';
import { wasRuled } from './talk-seats.mjs';
import { sentBack, unlifted, unsettled, waits } from './talk-state.mjs';
import { LATER } from './talks.mjs';
import { noteTalk } from './talk-unfinished.mjs';

/** A call that threw: the run goes on for the others and ends with it. */
const broke = (c, who, e) => {
  console.log(`HAND-OVERS ${who}: ${e.message}`);
  c.broke ??= e;
};

/** `who`'s answer to `call()` as `read` takes it, the call on the talk
 * before it is made; LATER where `who` is not to be asked now, or gave
 * none that can be read, which is filed as silence on `t`. */
export async function heard(c, t, who, call, read = (x) => x) {
  if (silentHeld(t)) return LATER;
  const taken = (reply) => {
    try {
      const got = read(reply);
      return got !== undefined && String(got) !== '' ? got : undefined;
    } catch (e) {
      broke(c, who, e);
      return undefined;
    }
  };
  let got;
  let failed = false;
  try {
    got = await askUntil(t, who, call, taken, () => c.save());
  } catch (e) {
    failed = true;
    broke(c, who, e);
  }
  if (got !== undefined) return got;
  t.turns.push({ by: who, kind: 'event', text: `${who} gave no answer.`,
    at: new Date().toISOString(), refusal: true, silent: true });
  await c.save();
  return LATER;
}

const ON_WORK = 'gave no answer on the new text.';
const onWork = (x) => x.silent && x.text.endsWith(ON_WORK);

/** No answer on the new text from `who`: filed on `t` as silence, which
 * is no try. `text`: what the maker had written, kept for the next asking. */
export async function unanswered(c, t, { who, text }) {
  if (text) filed(t, t.to, text.record, text.made);
  t.turns.push({ by: who, kind: 'event', text: `${who} ${ON_WORK}`,
    at: new Date().toISOString(), refusal: true, silent: true,
    ...(text && { unchecked: true }) });
  await c.save();
}

/** `t` to be asked for its new text again where the time for that has come
 * (the one rhythm, without end), else undefined. */
export function rewriteDue(t, at) {
  const from = t.turns.findLastIndex((x) => x.released) + 1;
  const turns = t.turns.slice(from);
  const first = turns.find(onWork);
  const last = turns.findLast(onWork);
  if (!first || turns.slice(turns.indexOf(last)).some((x) => x.reasked)
    || t.acted) return undefined;
  // missed times are not made up: counted from the last waking
  const since = (x) => (Date.parse(x) - Date.parse(first.at)) / 60_000;
  const woken = turns.findLast((x) => x.reasked);
  let n = 0;
  while (woken && dueAfter(n) <= since(woken.at)) n += 1;
  return since(at) >= dueAfter(n) ? reasked(t, at) : undefined;
}

/** A call whose own count is kept by the talk (ruling, confirmation): one
 * that throws is one that said nothing. */
export const quietly = (c, who, call) => call().catch((e) => {
  broke(c, who, e);
  return '';
});

const whyOf = (t) => `hand-over: ${t.to} has not met the ruling on talk `
  + `${t.id}: ${failedTries(t)}`;

/** Files the row of each held hand-over of `order` and takes away that of
 * each one over. True where the rows changed. `now`: the hand-overs the
 * order still has; a refusal of any other version keeps no row. */
export function followRows(order, job, now) {
  const has = (t) => now?.has(t.id) ?? true;
  const before = JSON.stringify(order.approvals ?? []);
  const mine = (order.talks ?? [])
    .filter((t) => t.id.startsWith('hand-over/'));
  // returned work whose version is gone was replaced by the new one
  const gone = (t) => sentBack(t) && !has(t);
  // a finding handed back at a release is owed until new work meets it
  const owed = (t) => t.back && waits(t);
  const stays = (t) => !gone(t) && (held(t) || owed(t)
    || (has(t) && (unlifted(t) || keptRefused(t))));
  // a ruling filed before lifting was asked holds, and its row says so
  for (const t of mine.filter((x) => stays(x) && !held(x) && !owed(x)
    && !unlifted(x))) {
    rowOn(order, { order: job, matter: t.id, seat: t.to,
      why: refusedWhy(t) });
  }
  for (const t of mine.filter((x) => !gone(x) && (held(x) || owed(x)
    || (stays(x) && unlifted(x))))) {
    const own = () => order.approvals?.find((r) => r.matter === t.id
      && r.talk === t.id);
    const spoken = wasRuled(t) && waits(t);
    // a row already in the clock's words is not filed again: one alarm
    if (!(spoken && own()?.why === whyOf(t))) {
      noteTalk(t, { on: order, order: job }, t.id);
    }
    const row = own();
    // the talk's own words for it: they die with the talk
    if (spoken && row && !row.reasons) {
      Object.assign(row, { why: whyOf(t), owner: 'door' });
    }
  }
  const closed = mine.filter((t) => !stays(t) && (!unsettled(t)
    || unlifted(t) || gone(t))).map((t) => t.id);
  if (order.approvals?.some((r) => closed.includes(r.talk))) {
    order.approvals = order.approvals.flatMap((r) =>
      (closed.includes(r.talk) ? afterTalk(r) ?? [] : [r]));
  }
  rowsOff(order, closed);
  return JSON.stringify(order.approvals ?? []) !== before;
}

/** What a run that finds another at work ends with: no row, nothing asked. */
export function heldBy(lock) {
  let who = 'another process';
  let since = 'now';
  try {
    // the lock names its holder by process id (file-lock.mjs)
    const mark = fs.readFileSync(lock, 'utf8').trim();
    who = /"pid":(\d+)/.exec(mark)?.[1] ?? mark;
    since = fs.statSync(lock).mtime.toISOString();
  } catch { /* given back meanwhile */ }
  return `hand-over: held by run ${who} since ${since}; nothing was asked `
    + 'here';
}
