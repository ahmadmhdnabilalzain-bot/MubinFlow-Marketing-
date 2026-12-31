// The manager of a ruled talk who says nothing (LEDGER 5dp): asked again
// by the engine's clock, one asking a wake, the whole matter; after four
// silences the manager above has it, up to the Managing Director, who stays
// asked. No count ends the talk, and the tries at the work stay used.
import fs from 'node:fs';
import { tsImport } from 'tsx/esm/api';

// the engine is TypeScript: loaded so that plain node reads it too
const { marketingTalkRulerMute } = await tsImport(
  '../../packages/engine/src/marketing/talk-calls.ts', import.meta.url);

export const RULE_AGAIN = 'No ruling was read: say in the shape asked '
  + 'whether the work stands.';
/** Filed on a talk when a person has its ruling asked for again. */
export const PERSON_ASKS = 'A person had the ruling asked for again.';
const AGAIN = 'The ruling is asked again.';
const HANDED = ' rules it now.';
/** How a hold begins where it is the manager who gave no answer. */
export const NO_ANSWER = 'No answer to ';
export const NO_WORD_ON_WORK = 'No answer on the work of ';

const ORG = new URL('../../org/org.json', import.meta.url);
const above = (id) => JSON.parse(fs.readFileSync(ORG, 'utf8')).agents
  .find((a) => a.id === id)?.reportsTo;

/** The turns on the ruled work as it stands: those since its release. */
export const sinceRelease = (t) => (t.turns ?? []).slice((t.turns ?? [])
  .findLastIndex((x) => x.released) + 1);

/** True where `x` is a wake of what the manager owes. */
export const marked = (x) => x.reasked
  && (x.text === AGAIN || x.text.endsWith(HANDED));
const unanswered = (x) => x.refusal && (x.text.startsWith(NO_ANSWER)
  || x.text.startsWith(NO_WORD_ON_WORK));
const last = (t, is) => sinceRelease(t).findLast((x) => x.kind === 'ruling'
  || is(x));

/** How many askings the manager has had unread: two, and after the clock
 * has woken the talk, one a wake. */
export function rulerAsks(t) {
  const now = sinceRelease(t);
  const from = now.findLastIndex((x) => x.text === PERSON_ASKS || marked(x));
  return now.slice(from + 1).filter((x) => x.text === RULE_AGAIN).length;
}

/** How many times the matter went up past a silent manager. */
export const handUps = (t) => (t.turns ?? [])
  .filter((x) => marked(x) && x.text.endsWith(HANDED)).length;

export const askLimit = (t) => (sinceRelease(t).some(marked) ? 1 : 2);

/** The question on the ruling the manager still owes an answer to. */
export function openQuestion(t) {
  const x = last(t, (y) => y.refusal && y.text.startsWith(NO_ANSWER));
  return x?.refusal ? x.text : undefined;
}

/** True where the talk is held for the manager's silence. */
export function managerOwes(t) {
  if (t.ruler === undefined) return false;
  if (last(t, (x) => unanswered(x) || marked(x))?.refusal) return true;
  return !t.turns.some((x) => x.kind === 'ruling')
    && rulerAsks(t) >= askLimit(t);
}

/** The talk woken for its silent manager; silent as often as the engine
 * allows, it is the manager above who is asked. */
export function askManagerAgain(t, at) {
  const up = marketingTalkRulerMute(t) ? above(t.ruler) : undefined;
  const ruler = up ?? t.ruler;
  const text = up ? `${t.ruler} gave no answer: ${up}${HANDED}` : AGAIN;
  return { ...t, ruler, asks: {}, turns: [...t.turns,
    { by: up ?? t.to, kind: 'event', text, at, reasked: true,
      wakes: ruler }] };
}
