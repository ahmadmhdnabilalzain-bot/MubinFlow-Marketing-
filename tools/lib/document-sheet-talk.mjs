// The document-sheet channel (org/talk-channels.json): the second reader
// holds the sheet against the document, the writer mends what it lost,
// and the reader reads the mended sheet again. The sheet is not filed
// until the reader says nothing is lost, or the manager above both has
// ruled and both have it.
import { Unreadable } from './strict-answer.mjs';
import { askUntil } from './talk-ask.mjs';
import { silentHeld } from './talk-ruling.mjs';
import { dataOf, seatSay, seatTalk } from './talk-say.mjs';
import { alike, ruledWork } from './talk-baseline.mjs';
import { LATER, talkProblems } from './talks.mjs';

export const SEATS = { writer: 'client-onboarding',
  checker: 'account-manager' };

const MEND = 'The second reader held your sheet against the document and '
  + 'found the points below. Answer with the whole mended sheet, JSON '
  + 'only: {"facts":[..],"leftOut":[".."]}, each fact shaped as before.';
const RULING = 'Rule on this talk: the writer and the second reader of a '
  + 'fact sheet did not agree. Answer JSON only: {"stands": true (the sheet '
  + 'is used as it is) or false, "words": "your decision; where it does not '
  + 'stand, what the writer must now put into the sheet"}.';

const pointsOf = (c) => ({ lost: c.lost ?? [], wrong: c.wrong ?? [] });
const clean = (p) => p.lost.length === 0 && p.wrong.length === 0;

/** `io`: { check(sheet) -> the reader's answer and its own `said`,
 * mend(sheet, asked) ->
 * the writer's lines, keep(raw) -> the facts code keeps, ask }. `held`:
 * { talks, sheet, save }. Returns the sheet the talk ended on. */
export async function sheetTalk(held, id, name, io) {
  let points;
  // an answer that cannot be read is unanswered: filed, never a yes
  const answer = async () => {
    try { return await io.check(held.sheet); } catch (e) {
      if (e instanceof Unreadable) return '';
      throw e;
    }
  };
  const read = async (t) => {
    if (silentHeld(t)) return LATER;
    const got = await askUntil(t, t.asker, answer, (g) => g || undefined,
      held.save);
    if (got === LATER) return LATER;
    if (got === undefined) {
      t.turns.push({ by: t.asker, kind: 'event',
        text: `${t.asker} gave no confirmation.`,
        at: new Date().toISOString(), refusal: true, silent: true });
      await held.save?.();
      return LATER;
    }
    points = pointsOf(got);
    return { settled: clean(points), words: got.said };
  };
  const say = seatSay(io.ask, 'document-sheet');
  // the ruling says what the sheet must still gain
  const rule = (t) => say(t.ruler, RULING,
    dataOf({ turns: t.turns.map((x) => x.text), sheet: held.sheet }));
  const mend = async (asked) => {
    const got = await io.mend(held.sheet, `${MEND}\n${dataOf(asked)}`);
    held.sheet = io.keep(got);
    await held.save?.();
  };
  await seatTalk(held.talks, { id, channel: 'document-sheet',
    opener: SEATS.checker, answerer: SEATS.writer, event: 'opener',
    about: `What did the fact sheet of ${name} lose or get wrong?`,
    handed: `The sheet, ${held.sheet.length} lines.`, read,
    say, rule, save: held.save, material: () => held.sheet.join('\n'),
    // held.ruledOn: the sheet each ruling was made on, kept with the talk
    act: ruledWork({ before: () => held.ruledOn?.[id] ?? held.sheet,
      now: () => held.sheet, make: async (order) => {
        (held.ruledOn ??= {})[id] ??= held.sheet;
        await held.save?.();
        if (alike(held.sheet, held.ruledOn[id])) {
          await mend({ ruling: order, points });
        }
      } }),
    again: async (words) => {
      await mend(points ?? words);
      return { event: `The mended sheet, ${held.sheet.length} lines.` };
    } });
  const open = talkProblems(held.talks);
  if (open.length) throw new Error(open.join('; '));
  return held.sheet;
}
